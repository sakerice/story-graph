// プロジェクト永続化ストア（JSONファイルベース、起動時に完成見本3作品を自動投入）
import { mkdir, readFile, readdir, writeFile, unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { createShowcaseProjects } from '../shared/presets.mjs';

const SAFE_ID = /^[a-zA-Z0-9_-]{1,80}$/;

export class ProjectStore {
  constructor(dataDir) {
    this.dataDir = dataDir;
    this.cache = new Map();
    this.listeners = new Set();
    this.initialized = false;
  }

  subscribe(fn) {
    if (typeof fn !== 'function') return () => {};
    this.listeners.add(fn);
    return () => { this.listeners.delete(fn); };
  }

  emit(event) {
    for (const fn of [...this.listeners]) {
      try { fn(event); } catch {}
    }
  }

  async init() {
    if (this.initialized) return;
    await mkdir(this.dataDir, { recursive: true });
    const files = (await readdir(this.dataDir).catch(() => [])).filter((f) => f.endsWith('.json'));
    for (const file of files) {
      try {
        const raw = await readFile(join(this.dataDir, file), 'utf8');
        const proj = JSON.parse(raw);
        if (proj?.id && SAFE_ID.test(proj.id)) this.cache.set(proj.id, proj);
      } catch {}
    }
    // 初回起動時、または未編集の公式見本が旧版の場合に最新版へ自動同期し、退役した未編集見本は整理
    const currentShowcases = createShowcaseProjects();
    const currentShowcaseIds = new Set(currentShowcases.map((s) => s.id));
    for (const [id, existing] of [...this.cache.entries()]) {
      if (existing?.showcase && !existing.userModified && !currentShowcaseIds.has(id)) {
        this.cache.delete(id);
        await unlink(join(this.dataDir, `${id}.json`)).catch(() => {});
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
        await this.persist(showcase);
      }
    }
    this.initialized = true;
  }

  async persist(project) {
    if (!project?.id || !SAFE_ID.test(project.id)) throw new Error('不正なプロジェクトIDです。');
    await writeFile(join(this.dataDir, `${project.id}.json`), JSON.stringify(project, null, 2), 'utf8');
  }

  async listSummaries() {
    await this.init();
    return [...this.cache.values()]
      .sort((a, b) => Number(Boolean(b.showcase)) - Number(Boolean(a.showcase)) || String(b.updatedAt).localeCompare(String(a.updatedAt)))
      .map((p) => {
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
      });
  }

  async get(id) {
    await this.init();
    if (!SAFE_ID.test(id)) return null;
    const p = this.cache.get(id);
    return p ? structuredClone(p) : null;
  }

  async save(project, meta = {}) {
    await this.init();
    if (!project?.id || !SAFE_ID.test(project.id)) throw new Error('不正なプロジェクトIDです。');
    project.updatedAt = new Date().toISOString();
    if (project.showcase) project.userModified = true;
    this.cache.set(project.id, structuredClone(project));
    await this.persist(project);
    this.emit({
      type: 'project_saved',
      projectId: project.id,
      updatedAt: project.updatedAt,
      ...meta,
    });
    return structuredClone(project);
  }

  async remove(id, meta = {}) {
    await this.init();
    if (!SAFE_ID.test(id)) return false;
    const existed = this.cache.delete(id);
    await unlink(join(this.dataDir, `${id}.json`)).catch(() => {});
    if (existed) {
      this.emit({ type: 'project_removed', projectId: id, ...meta });
    }
    return existed;
  }
}
