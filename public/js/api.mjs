// StoryGraph フロントエンド API クライアント（ローカルサーバー / 静的ブラウザ完結の自動切替）

import { BrowserProjectStore } from './browser-store.mjs';
import { createBrowserApi } from './browser-runner.mjs';

let modePromise = null;
let browserApi = null;
let cachedStatus = null;

function isStaticMetaDeclared() {
  if (typeof document === 'undefined') return false;
  return document.querySelector('meta[name="storygraph-mode"]')?.content === 'static';
}

function getBrowserApi() {
  if (!browserApi) {
    browserApi = createBrowserApi(new BrowserProjectStore());
  }
  return browserApi;
}

async function resolveMode() {
  if (isStaticMetaDeclared()) {
    return 'static';
  }
  try {
    const res = await fetch('/api/status', { headers: { Accept: 'application/json' } });
    const ct = res.headers.get('content-type') || '';
    if (res.ok && ct.includes('application/json')) {
      cachedStatus = await res.json();
      return 'server';
    }
  } catch {}
  return 'static';
}

async function ensureMode() {
  if (!modePromise) modePromise = resolveMode();
  return modePromise;
}

async function req(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `通信エラー (HTTP ${res.status})`);
  return data;
}

export const api = {
  async status() {
    const mode = await ensureMode();
    if (mode === 'static') return getBrowserApi().status();
    if (cachedStatus) {
      const s = cachedStatus;
      cachedStatus = null;
      return s;
    }
    return req('/api/status');
  },
  async listProjects() {
    return (await ensureMode()) === 'static' ? getBrowserApi().listProjects() : req('/api/projects');
  },
  async getProject(id) {
    return (await ensureMode()) === 'static'
      ? getBrowserApi().getProject(id)
      : req(`/api/projects/${encodeURIComponent(id)}`);
  },
  async createProject(payload) {
    return (await ensureMode()) === 'static'
      ? getBrowserApi().createProject(payload)
      : req('/api/projects', { method: 'POST', body: JSON.stringify(payload) });
  },
  async saveProject(project) {
    return (await ensureMode()) === 'static'
      ? getBrowserApi().saveProject(project)
      : req(`/api/projects/${encodeURIComponent(project.id)}`, { method: 'PUT', body: JSON.stringify({ project }) });
  },
  async deleteProject(id) {
    return (await ensureMode()) === 'static'
      ? getBrowserApi().deleteProject(id)
      : req(`/api/projects/${encodeURIComponent(id)}`, { method: 'DELETE' });
  },
  async runNode(project, boardKind, nodeId, provider) {
    return (await ensureMode()) === 'static'
      ? getBrowserApi().runNode(project, boardKind, nodeId, provider)
      : req(`/api/projects/${encodeURIComponent(project.id)}/run-node`, {
          method: 'POST',
          body: JSON.stringify({ boardKind, nodeId, provider, draftProject: project }),
        });
  },
  async runBoard(project, boardKind, provider, opts = {}) {
    return (await ensureMode()) === 'static'
      ? getBrowserApi().runBoard(project, boardKind, provider, opts)
      : req(`/api/projects/${encodeURIComponent(project.id)}/run-board`, {
          method: 'POST',
          body: JSON.stringify({ boardKind, provider, draftProject: project, ...opts }),
        });
  },
  async saveEdition(project, boardKind, nodeIds, title) {
    return (await ensureMode()) === 'static'
      ? getBrowserApi().saveEdition(project, boardKind, nodeIds, title)
      : req(`/api/projects/${encodeURIComponent(project.id)}/editions`, {
          method: 'POST',
          body: JSON.stringify({ boardKind, nodeIds, title, draftProject: project }),
        });
  },
  async sendToSpecialists(project, editionId, targets) {
    return (await ensureMode()) === 'static'
      ? getBrowserApi().sendToSpecialists(project, editionId, targets)
      : req(`/api/projects/${encodeURIComponent(project.id)}/roundtrip/to-specialists`, {
          method: 'POST',
          body: JSON.stringify({ editionId, targets, draftProject: project }),
        });
  },
  async returnToScenario(project, editionId) {
    return (await ensureMode()) === 'static'
      ? getBrowserApi().returnToScenario(project, editionId)
      : req(`/api/projects/${encodeURIComponent(project.id)}/roundtrip/to-scenario`, {
          method: 'POST',
          body: JSON.stringify({ editionId, draftProject: project }),
        });
  },
  async applyRevision(project, sourceNodeId, targetKind = 'auto', provider = 'demo', autoRun = true) {
    return (await ensureMode()) === 'static'
      ? getBrowserApi().applyRevision(project, sourceNodeId, targetKind, provider, autoRun)
      : req(`/api/projects/${encodeURIComponent(project.id)}/apply-revision`, {
          method: 'POST',
          body: JSON.stringify({ sourceNodeId, targetKind, provider, autoRun, draftProject: project }),
        });
  },
};

export function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
    else if (v === true) node.setAttribute(k, '');
    else node.setAttribute(k, String(v));
  }
  for (const ch of [].concat(children)) {
    if (ch === null || ch === undefined || ch === false) continue;
    node.append(ch instanceof Node ? ch : document.createTextNode(String(ch)));
  }
  return node;
}

export function renderMarkdownSimple(text = '') {
  const frag = document.createDocumentFragment();
  const lines = String(text).split('\n');
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (/^###\s+/.test(line)) {
      frag.append(el('h4', { text: line.replace(/^###\s+/, ''), style: 'margin:10px 0 4px;font-size:13.5px;font-weight:900;' }));
    } else if (/^##\s+/.test(line)) {
      frag.append(el('h3', { text: line.replace(/^##\s+/, ''), style: 'margin:12px 0 6px;font-size:15px;font-weight:900;' }));
    } else if (/^#\s+/.test(line)) {
      frag.append(el('h3', { text: line.replace(/^#\s+/, ''), style: 'margin:12px 0 6px;font-size:16px;font-weight:900;' }));
    } else if (/^---+$/.test(line.trim())) {
      frag.append(el('hr', { style: 'border:0;border-top:2px dashed var(--sg-line);margin:10px 0;' }));
    } else if (/^[-*]\s+/.test(line)) {
      const p = el('div', { style: 'padding-inline-start:12px;text-indent:-10px;margin-block:2px;' });
      appendInlineBold(p, '• ' + line.replace(/^[-*]\s+/, ''));
      frag.append(p);
    } else if (line.trim()) {
      const p = el('p', { style: 'margin:0 0 8px;' });
      appendInlineBold(p, line);
      frag.append(p);
    }
    i++;
  }
  return frag;
}

function appendInlineBold(target, text) {
  const parts = String(text).split(/(\*\*[^*]+\*\*)/g);
  for (const part of parts) {
    if (part.startsWith('**') && part.endsWith('**')) {
      target.append(el('strong', { text: part.slice(2, -2) }));
    } else {
      target.append(document.createTextNode(part));
    }
  }
}
