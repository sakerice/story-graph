// ブラウザ永続化ストア（IndexedDB 優先・localStorage / インメモリ自動フォールバック）
// server/store.mjs と同一インターフェース（init / listSummaries / get / save / remove / resetShowcases）

import { createShowcaseProjects } from '../../shared/presets.mjs';

const DB_NAME = 'storygraph-db';
const DB_VERSION = 1;
const STORE_NAME = 'projects';
const FALLBACK_KEY = 'storygraph_projects_v1';
const SAFE_ID = /^[a-zA-Z0-9_-]{1,80}$/;

function buildSummary(p) {
  const draftNode = p.boards?.scenario?.nodes?.find((n) => n.type === 'scenario-draft');
  const charImgs = (p.boards?.character?.nodes || []).filter((n) => n.image).length;
  const worldImgs = (p.boards?.world?.nodes || []).filter((n) => n.image).length;
  return {
    id: p.id,
    title: p.title,
    tagline: p.tagline || '',
    genre: p.genre || '',
    medium: p.medium || '',
    accent: p.accent || '#FF3355',
    badge: p.badge || (p.showcase ? '完成見本' : 'マイ作品'),
    coverImage: p.coverImage || p.boards?.world?.nodes?.find((n) => n.image)?.image || '',
    showcase: Boolean(p.showcase),
    hasDraft: Boolean(draftNode?.output?.trim()),
    editionCount: (p.editions || []).length,
    imageCount: charImgs + worldImgs,
    xrayCount: (p.xray || []).length,
    updatedAt: p.updatedAt,
  };
}

function openIndexedDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('IndexedDB open error'));
  });
}

function idbGetAll(db) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
}

function idbPut(db, record) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

function idbDelete(db, id) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export class BrowserProjectStore {
  constructor(options = {}) {
    this.backend = options.forceMemory ? 'memory' : 'auto';
    this.db = null;
    this.cache = new Map();
    this.initialized = false;
  }

  async init() {
    if (this.initialized) return;

    if (this.backend === 'auto') {
      try {
        this.db = await openIndexedDb();
        this.backend = 'indexeddb';
        const rows = await idbGetAll(this.db);
        for (const row of rows) {
          if (row?.id && SAFE_ID.test(row.id)) this.cache.set(row.id, row);
        }
      } catch {
        this.db = null;
        if (typeof localStorage !== 'undefined') {
          this.backend = 'localstorage';
          try {
            const raw = localStorage.getItem(FALLBACK_KEY);
            const rows = raw ? JSON.parse(raw) : [];
            if (Array.isArray(rows)) {
              for (const row of rows) {
                if (row?.id && SAFE_ID.test(row.id)) this.cache.set(row.id, row);
              }
            }
          } catch {}
        } else {
          this.backend = 'memory';
        }
      }
    }

    // 初回起動時、または未編集の公式見本が旧版の場合に最新版へ自動同期し、退役した未編集見本は整理
    const currentShowcases = createShowcaseProjects();
    const currentShowcaseIds = new Set(currentShowcases.map((s) => s.id));
    for (const [id, existing] of [...this.cache.entries()]) {
      if (existing?.showcase && !existing.userModified && !currentShowcaseIds.has(id)) {
        this.cache.delete(id);
        await this._deletePersisted(id);
      }
    }
    for (const showcase of currentShowcases) {
      const existing = this.cache.get(showcase.id);
      const needsSync =
        !existing ||
        (existing.showcase &&
          !existing.userModified &&
          existing.showcaseVersion !== showcase.showcaseVersion);
      if (needsSync) {
        this.cache.set(showcase.id, structuredClone(showcase));
        await this._persist(showcase);
      }
    }

    this.initialized = true;
  }

  async _persist(project) {
    if (this.backend === 'indexeddb' && this.db) {
      await idbPut(this.db, structuredClone(project));
      return;
    }
    if (this.backend === 'localstorage' && typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(FALLBACK_KEY, JSON.stringify([...this.cache.values()]));
      } catch {}
    }
  }

  async _deletePersisted(id) {
    if (this.backend === 'indexeddb' && this.db) {
      await idbDelete(this.db, id);
      return;
    }
    if (this.backend === 'localstorage' && typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(FALLBACK_KEY, JSON.stringify([...this.cache.values()]));
      } catch {}
    }
  }

  async listSummaries() {
    await this.init();
    return [...this.cache.values()]
      .sort((a, b) => Number(Boolean(b.showcase)) - Number(Boolean(a.showcase)) || String(b.updatedAt).localeCompare(String(a.updatedAt)))
      .map(buildSummary);
  }

  async get(id) {
    await this.init();
    if (!SAFE_ID.test(id)) return null;
    const p = this.cache.get(id);
    return p ? structuredClone(p) : null;
  }

  async save(project) {
    await this.init();
    if (!project?.id || !SAFE_ID.test(project.id)) {
      throw new Error('不正なプロジェクトIDです。');
    }
    project.updatedAt = new Date().toISOString();
    if (project.showcase) project.userModified = true;
    const copy = structuredClone(project);
    this.cache.set(copy.id, copy);
    await this._persist(copy);
    return structuredClone(copy);
  }

  async remove(id) {
    await this.init();
    if (!SAFE_ID.test(id)) return false;
    const existed = this.cache.delete(id);
    await this._deletePersisted(id);
    return existed;
  }

  async resetShowcases() {
    await this.init();
    const fresh = createShowcaseProjects();
    for (const showcase of fresh) {
      this.cache.set(showcase.id, structuredClone(showcase));
      await this._persist(showcase);
    }
    return fresh.length;
  }
}
