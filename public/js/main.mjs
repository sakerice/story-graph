// StoryGraph アプリケーション統括コントローラー
import { api, el } from './api.mjs';
import { initDialogs, openProviderModal, openAiConsentModal, openNewProjectModal, openAddNodeModal } from './dialogs.mjs';
import { openRichOutputModal } from './rich-viewer.mjs';
import { setByokKey, clearByokKeys, hasAiConsent, setAiConsent } from './browser-runner.mjs';
import { renderPlayground } from './showcase.mjs';
import { renderStudio } from './canvas.mjs';
import { renderRoundtripHub } from './roundtrip-ui.mjs';
import { createNodeInstance } from '/shared/node-registry.mjs';
import { initNativeShell, hapticImpact, hapticSelection, shareStory } from './native-bridge.mjs';
import { startAds, syncBannerVisibility } from './ads.mjs';

const state = {
  view: 'playground',
  readingOpen: false,
  providerStatus: null,
  provider: 'storygraph-ai',
  summaries: [],
  activeProject: null,
  activeBoard: 'scenario',
  selectedNodeId: 's-draft',
  studioMode: 'view',
  studioGuideDismissed: false,
  mobileInspectorOpen: false,
  autoFitPending: true,
  xrayOn: false,
  compareMode: false,
  readerTab: 'story',
  selectedXrayId: 'xr-1',
  busy: false,
  runningNodeId: null,
  canvasView: {
    scenario: { x: 18, y: 36, scale: 0.56 },
    character: { x: 20, y: 36, scale: 0.66 },
    world: { x: 20, y: 36, scale: 0.66 },
  },
};

let saveTimer = null;
let toastTimer = null;
let liveSyncTimer = null;
let liveEventSource = null;

async function applyLiveSyncEvent(payload) {
  if (!payload || typeof payload !== 'object') return;
  if (saveTimer) return;
  try {
    const list = await api.listProjects();
    state.summaries = list.projects;

    if (payload.type === 'project_removed' && payload.projectId === state.activeProject?.id) {
      const nextId = list.projects[0]?.id;
      if (nextId) {
        const res = await api.getProject(nextId);
        state.activeProject = res.project;
      } else {
        state.activeProject = null;
      }
      rerender();
      return;
    }

    const shouldFocus = payload.focus === true && payload.projectId;
    const isActive = payload.projectId && payload.projectId === state.activeProject?.id;
    if (shouldFocus || isActive) {
      const res = await api.getProject(payload.projectId);
      state.activeProject = res.project;
      if (payload.boardKind && state.activeProject.boards?.[payload.boardKind]) {
        state.activeBoard = payload.boardKind;
      }
      if (payload.nodeId) {
        state.selectedNodeId = payload.nodeId;
      }
      if (shouldFocus) {
        state.view = payload.view || 'studio';
        state.studioMode = 'edit';
        state.autoFitPending = true;
      }
      if (payload.source === 'mcp') {
        toast(payload.label ? `AI が「${payload.label}」を更新しました` : 'AI が作品を更新しました');
      }
      rerender();
    } else if (payload.source === 'mcp') {
      rerender();
    }
  } catch {}
}

function startLiveSync() {
  if (liveEventSource || typeof EventSource === 'undefined') return;
  liveEventSource = new EventSource('/api/events');
  liveEventSource.addEventListener('change', (ev) => {
    let payload = null;
    try { payload = JSON.parse(ev.data || '{}'); } catch { return; }
    clearTimeout(liveSyncTimer);
    liveSyncTimer = setTimeout(() => { void applyLiveSyncEvent(payload); }, 120);
  });
}

function toast(message, isError = false) {
  const t = document.getElementById('toast');
  t.textContent = message;
  t.className = `toast is-open${isError ? ' is-error' : ''}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.className = 'toast'; }, isError ? 5200 : 2800);
}

function updateProviderButton() {
  const btn = document.getElementById('btn-provider');
  const p = state.providerStatus?.providers?.find((x) => x.id === state.provider);
  const label = state.provider === 'storygraph-ai' ? 'AI接続' : (p ? p.label.split('（')[0] : 'AI接続');
  btn.textContent = label;
}

function ensureAiConsentThen(onAllowed) {
  if (state.provider !== 'storygraph-ai' || hasAiConsent()) {
    onAllowed();
    return;
  }
  openAiConsentModal({
    onAccept: () => {
      setAiConsent(true);
      onAllowed();
    },
    onDecline: () => {
      toast('AI への送信をキャンセルしました');
    },
  });
}

function syncHeader() {
  for (const tab of document.querySelectorAll('.nav-tab')) {
    tab.setAttribute('aria-pressed', String(tab.dataset.view === state.view));
  }
  document.getElementById('view-playground').hidden = state.view !== 'playground';
  document.getElementById('view-studio').hidden = state.view !== 'studio';
  document.getElementById('view-roundtrip').hidden = state.view !== 'roundtrip';
}

function rerender() {
  syncHeader();
  if (state.view === 'playground') {
    renderPlayground(document.getElementById('view-playground'), state, actions);
  } else if (state.view === 'studio') {
    renderStudio(document.getElementById('view-studio'), state, actions);
  } else {
    renderRoundtripHub(document.getElementById('view-roundtrip'), state, actions);
  }
  void syncBannerVisibility({ view: state.view, sheetOpen: state.mobileInspectorOpen });
}

function markDirty() {
  if (!state.activeProject) return;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    saveTimer = null;
    try {
      await api.saveProject(state.activeProject);
      const list = await api.listProjects();
      state.summaries = list.projects;
    } catch {}
  }, 500);
}

async function refreshListAndSelect(id) {
  const list = await api.listProjects();
  state.summaries = list.projects;
  if (id) {
    const res = await api.getProject(id);
    state.activeProject = res.project;
    state.selectedXrayId = res.project.xray?.[0]?.id || null;
  }
  rerender();
}

const actions = {
  toast,
  rerender,
  markDirty,

  setView(view) {
    hapticSelection();
    state.view = view;
    if (view !== 'studio') state.mobileInspectorOpen = false;
    rerender();
  },

  setMobileInspectorOpen(open) {
    state.mobileInspectorOpen = Boolean(open);
    rerender();
  },

  async shareCurrentStory() {
    if (!state.activeProject) return;
    const draft = state.activeProject.boards?.scenario?.nodes?.find((n) => n.id === 's-draft')?.output || '';
    if (!draft.trim()) {
      toast('共有する本文がまだありません', true);
      return;
    }
    try {
      hapticImpact('LIGHT');
      const res = await shareStory({
        title: state.activeProject.title,
        text: draft,
        dialogTitle: `${state.activeProject.title} を共有・書き出し`,
      });
      if (res.method === 'clipboard') toast('本文をクリップボードへコピーしました');
    } catch (err) {
      if (err?.name !== 'AbortError') toast(err.message || '共有できませんでした', true);
    }
  },

  async openReader(id) {
    try {
      const res = await api.getProject(id);
      state.activeProject = res.project;
      state.readerTab = 'story';
      state.selectedXrayId = res.project.xray?.[0]?.id || null;
      state.compareMode = false;
      state.xrayOn = false;
      state.readingOpen = true;
      state.view = 'playground';
      rerender();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      toast(err.message, true);
    }
  },

  closeReader() {
    state.readingOpen = false;
    state.xrayOn = false;
    state.compareMode = false;
    rerender();
  },

  async openStudio(id) {
    if (id && state.activeProject?.id !== id) {
      const res = await api.getProject(id);
      state.activeProject = res.project;
    }
    const isShowcase = Boolean(state.activeProject?.showcase);
    state.activeBoard = 'scenario';
    state.studioMode = isShowcase ? 'view' : 'edit';
    const nodes = state.activeProject?.boards?.scenario?.nodes || [];
    state.selectedNodeId = isShowcase
      ? (nodes.find((n) => n.id === 's-draft')?.id || nodes[0]?.id || null)
      : (nodes.find((n) => n.id === 's-seed')?.id || nodes[0]?.id || null);
    state.autoFitPending = true;
    state.view = 'studio';
    rerender();
  },

  async openNodeInStudio(projectId, boardKind, nodeId) {
    if (projectId && state.activeProject?.id !== projectId) {
      const res = await api.getProject(projectId);
      state.activeProject = res.project;
    }
    state.activeBoard = boardKind || 'scenario';
    state.studioMode = state.activeProject?.showcase ? 'view' : 'edit';
    state.selectedNodeId = nodeId || state.activeProject?.boards?.[state.activeBoard]?.nodes?.[0]?.id || null;
    state.autoFitPending = true;
    state.view = 'studio';
    rerender();
  },

  switchBoard(boardKind) {
    state.activeBoard = boardKind;
    const nodes = state.activeProject?.boards?.[boardKind]?.nodes || [];
    if (state.studioMode === 'view') {
      const heroId = boardKind === 'scenario' ? 's-draft' : boardKind === 'character' ? 'c-turn' : 'w-scene';
      state.selectedNodeId = nodes.find((n) => n.id === heroId)?.id || nodes[nodes.length - 1]?.id || nodes[0]?.id || null;
    } else {
      state.selectedNodeId = nodes[0]?.id || null;
    }
    state.autoFitPending = true;
    rerender();
  },

  setStudioMode(mode) {
    state.studioMode = mode === 'edit' ? 'edit' : 'view';
    state.autoFitPending = true;
    rerender();
  },

  dismissStudioGuide() {
    state.studioGuideDismissed = true;
    rerender();
  },

  selectNode(nodeId) {
    hapticSelection();
    state.selectedNodeId = nodeId;
    if (typeof window !== 'undefined' && window.innerWidth <= 900) {
      state.mobileInspectorOpen = true;
    }
    rerender();
  },

  toggleXray() {
    state.xrayOn = !state.xrayOn;
    state.compareMode = false;
    rerender();
  },

  toggleCompare() {
    state.compareMode = !state.compareMode;
    rerender();
  },

  setReaderTab(tab) {
    state.readerTab = tab;
    rerender();
  },

  selectXray(id) {
    state.selectedXrayId = id;
    rerender();
  },

  async createQuickStart(presetIndex = 0) {
    try {
      const res = await api.createProject({ mode: 'starter', presetIndex });
      await refreshListAndSelect(res.project.id);
      state.activeBoard = 'scenario';
      state.studioMode = 'edit';
      state.selectedNodeId = 's-seed';
      state.autoFitPending = true;
      state.view = 'studio';
      rerender();
      toast(`「${res.project.title}」を作成しました`);
    } catch (err) {
      toast(err.message, true);
    }
  },

  async remixProject(sourceId) {
    try {
      const res = await api.createProject({ mode: 'remix', sourceId });
      await refreshListAndSelect(res.project.id);
      state.activeBoard = 'scenario';
      state.studioMode = 'edit';
      state.selectedNodeId = 's-beyond';
      state.autoFitPending = true;
      state.view = 'studio';
      rerender();
      toast('リミックス版を作成しました');
    } catch (err) {
      toast(err.message, true);
    }
  },

  async deleteProject(id) {
    try {
      await api.deleteProject(id);
      const list = await api.listProjects();
      state.summaries = list.projects;
      state.readingOpen = false;
      const nextId = list.projects[0]?.id;
      if (nextId) state.activeProject = (await api.getProject(nextId)).project;
      toast('作品を削除しました');
      rerender();
    } catch (err) {
      toast(err.message, true);
    }
  },

  openNewProject() {
    openNewProjectModal({
      onCreateStarter: (idx) => actions.createQuickStart(idx),
      onCreateBlank: async (title) => {
        try {
          const res = await api.createProject({ mode: 'blank', title });
          await refreshListAndSelect(res.project.id);
          state.activeBoard = 'scenario';
          state.studioMode = 'edit';
          state.selectedNodeId = res.project.boards.scenario.nodes[0]?.id || null;
          state.autoFitPending = true;
          state.view = 'studio';
          rerender();
          toast('新規プロジェクトを作成しました');
        } catch (err) {
          toast(err.message, true);
        }
      },
      onImportJson: async (jsonObj) => {
        try {
          const res = await api.createProject({ mode: 'import', project: jsonObj });
          await refreshListAndSelect(res.project.id);
          state.view = 'studio';
          rerender();
          toast('作品JSONを読み込みました');
        } catch (err) {
          toast(err.message, true);
        }
      },
    });
  },

  openAddNode() {
    const board = state.activeProject.boards[state.activeBoard];
    openAddNodeModal(state.activeBoard, (type) => {
      const count = board.nodes.length;
      const node = createNodeInstance(
        type,
        `n-${crypto.randomUUID().slice(0, 6)}`,
        140 + (count % 4) * 90,
        90 + (count % 3) * 110,
      );
      board.nodes.push(node);
      state.selectedNodeId = node.id;
      markDirty();
      toast(`「${node.label}」を追加しました`);
      rerender();
    }, board.nodes.map((n) => n.type));
  },

  openRichOutput(node) {
    openRichOutputModal(node, state.activeProject, actions);
  },

  openAiSettings() {
    document.getElementById('btn-provider')?.click();
  },

  deleteNode(boardKind, nodeId) {
    const board = state.activeProject.boards[boardKind];
    board.nodes = board.nodes.filter((n) => n.id !== nodeId);
    board.edges = board.edges.filter((e) => e.fromNode !== nodeId && e.toNode !== nodeId);
    state.selectedNodeId = board.nodes[0]?.id || null;
    markDirty();
    toast('ノードを削除しました');
    rerender();
  },

  async runNode(boardKind, nodeId) {
    if (state.busy) return;
    ensureAiConsentThen(async () => {
      state.busy = true;
      state.runningNodeId = nodeId;
      rerender();
      try {
        const res = await api.runNode(state.activeProject, boardKind, nodeId, state.provider);
        state.activeProject = res.project;
        toast(`「${res.node.label}」を生成しました（${res.origin}）`);
      } catch (err) {
        toast(err.message, true);
      } finally {
        state.busy = false;
        state.runningNodeId = null;
        rerender();
      }
    });
  },

  async runBoard(boardKind, onlyStaleOrEmpty = true) {
    if (state.busy) return;
    ensureAiConsentThen(async () => {
      state.busy = true;
      rerender();
      try {
        const res = await api.runBoard(state.activeProject, boardKind, state.provider, { onlyStaleOrEmpty });
        state.activeProject = res.project;
        toast(res.executed.length ? `${res.executed.length}件のノードを生成しました` : 'すべて最新です');
      } catch (err) {
        toast(err.message, true);
      } finally {
        state.busy = false;
        rerender();
      }
    });
  },

  async applyRevision(sourceNodeId, targetKind = 'auto') {
    if (state.busy) return;
    ensureAiConsentThen(async () => {
      state.busy = true;
      state.runningNodeId = sourceNodeId;
      rerender();
      try {
        const res = await api.applyRevision(state.activeProject, sourceNodeId, targetKind, state.provider, true);
        state.activeProject = res.project;
        state.selectedNodeId = sourceNodeId;
        const label = res.revision?.targetKind === 'spine'
          ? '因果設計・仕掛け結束から根本再構築して再評価しました'
          : res.revision?.targetKind === 'blueprint'
            ? 'プロットから改修して再評価しました'
            : '本文の表現だけ改修して再評価しました';
        toast(`${label}（${res.executed?.length || 0}件更新）`);
      } catch (err) {
        toast(err.message, true);
      } finally {
        state.busy = false;
        state.runningNodeId = null;
        rerender();
      }
    });
  },

  async saveEdition(boardKind) {
    try {
      const res = await api.saveEdition(state.activeProject, boardKind, null, state.activeProject.title);
      state.activeProject = res.project;
      toast(`v${res.edition.number} を保存しました`);
      rerender();
    } catch (err) {
      toast(err.message, true);
    }
  },

  async sendToSpecialists(editionId) {
    try {
      const res = await api.sendToSpecialists(state.activeProject, editionId, ['character', 'world']);
      state.activeProject = res.project;
      toast('キャラ・世界観ボードへ送信しました');
      rerender();
    } catch (err) {
      toast(err.message, true);
    }
  },

  async returnToScenario(editionId) {
    try {
      const res = await api.returnToScenario(state.activeProject, editionId);
      state.activeProject = res.project;
      state.activeBoard = 'scenario';
      state.selectedNodeId = state.activeProject.boards.scenario.nodes.find((n) => n.type === 'scenario-draft')?.id || null;
      toast('シナリオボードへ返却しました');
      rerender();
    } catch (err) {
      toast(err.message, true);
    }
  },

  exportJson() {
    if (!state.activeProject) return;
    const blob = new Blob([JSON.stringify(state.activeProject, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${state.activeProject.title || 'storygraph'}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    toast('作品JSONを書き出しました');
  },
};

async function boot() {
  initDialogs();
  void initNativeShell();

  document.getElementById('btn-home').onclick = () => {
    state.readingOpen = false;
    state.view = 'playground';
    rerender();
  };
  document.getElementById('btn-provider').onclick = () => {
    const reopen = async () => {
      state.providerStatus = await api.status();
      if (!state.providerStatus.providers?.find((p) => p.id === state.provider && p.available)) {
        state.provider = state.providerStatus.defaultProvider || 'storygraph-ai';
      }
      updateProviderButton();
      openProviderModal(state.providerStatus, state.provider, (id) => {
        state.provider = id;
        updateProviderButton();
        const label = ({ 'storygraph-ai': 'StoryGraph AI', gemini: 'Gemini API', openai: 'OpenAI API', anthropic: 'Claude API' })[id] || id;
        toast(`接続先を「${label}」に切り替えました`);
      }, {
        onSaveByokKey: async (providerId, key) => {
          setByokKey(providerId, key);
          const label = ({ gemini: 'Gemini', openai: 'OpenAI', anthropic: 'Claude' })[providerId] || providerId;
          toast(`${label} の API キーをこの端末に保存しました`);
          await reopen();
        },
        onClearByokKeys: async () => {
          clearByokKeys();
          toast('保存していたAPIキーを削除しました');
          await reopen();
        },
      });
    };
    reopen();
  };

  for (const tab of document.querySelectorAll('.nav-tab')) {
    tab.onclick = () => {
      if (tab.dataset.view === 'playground') state.readingOpen = false;
      actions.setView(tab.dataset.view);
    };
  }

  try {
    const [status, list] = await Promise.all([api.status(), api.listProjects()]);
    state.providerStatus = status;
    state.provider = status.defaultProvider || 'storygraph-ai';
    updateProviderButton();
    state.summaries = list.projects;
    if (list.projects.length) {
      const params = new URLSearchParams(window.location.search);
      const requestedWork = params.get('work');
      const requestedView = params.get('view');
      const requestedXray = params.get('xray');
      const matchedSummary = requestedWork
        ? list.projects.find((p) => p.id === requestedWork)
        : null;
      const targetId = matchedSummary ? matchedSummary.id : list.projects[0].id;
      const first = await api.getProject(targetId);
      state.activeProject = first.project;
      state.studioMode = first.project.showcase ? 'view' : 'edit';
      state.selectedXrayId = first.project.xray?.[0]?.id || null;
      state.selectedNodeId = first.project.boards.scenario.nodes.find((n) => n.id === 's-draft')?.id
        || first.project.boards.scenario.nodes[0]?.id || null;
      if (matchedSummary) {
        state.readingOpen = true;
      }
      if (requestedXray === '1') {
        state.xrayOn = true;
      }
      if (requestedView === 'studio' || requestedView === 'roundtrip') {
        state.view = requestedView;
      }
      state.autoFitPending = true;
    }
    rerender();
    if ((await api.getMode()) === 'server') {
      startLiveSync();
    }
    void startAds();
  } catch (err) {
    toast('初期化に失敗しました: ' + err.message, true);
  }
}

boot();
