// StoryGraph ローカル MCP ツール群（13ツール）
// 外部 AI API は一切呼び出さず、ユーザー手元の MCP クライアント自身のモデル枠で執筆・監査・往復を行う。

import {
  createStarterProject,
  createBlankProject,
} from '../shared/presets.mjs';
import {
  NODE_TYPES,
  createNodeInstance,
} from '../shared/node-registry.mjs';
import {
  connectEdge,
  disconnectEdge,
  markDownstreamStale,
  topologicalOrder,
  compileNodeExecution,
} from '../shared/graph-engine.mjs';
import {
  createEdition,
  sendScenarioToSpecialists,
  returnSpecialistToScenario,
  getRoundTripStatus,
  applyDiagnosisRevision,
} from '../shared/roundtrip.mjs';
import {
  auditStorySpine,
  auditSynergyChain,
  auditBlueprintStructure,
  auditWorldClarity,
  auditProseCraft,
  auditProseSemantics,
  parseVoiceLedger,
  parseDiagnosisVerdicts,
} from '../shared/patterns/audit.mjs';

export const MCP_INSTRUCTIONS = [
  'StoryGraph は、シナリオ・キャラクター・世界観の3ボードをノードでつないで物語を設計するローカル創作スタジオです。',
  'この MCP サーバーは外部 AI API を呼び出しません。執筆・推敲はあなた自身（ユーザー手元のモデル）が行い、結果をツールで保存してください。',
  '',
  '推奨ワークフロー:',
  '1. get_studio_url でローカル画面の URL をユーザーへ案内する。',
  '2. list_projects または create_project で作品を選ぶ／作る。',
  '3. compile_next_prompt で次に埋めるべきノードの設計済みプロンプトを取得する。',
  '4. 取得した指示に沿ってあなた自身が高品質な日本語で執筆し、save_node_output で保存する（開いているブラウザ画面へ即時反映される）。',
  '5. audit_board で因果の背骨・仕掛け結束・構成・表現・人称ロックを検査し、課題があれば apply_revision で該当段階だけ差し戻して再執筆する。',
  '6. save_edition → roundtrip_sync（to-specialists → キャラ・世界観更新 → to-scenario）で3ボードを往復させ仕上げる。',
].join('\n');

const BOARD_ENUM = ['scenario', 'character', 'world'];

export const TOOL_DEFS = [
  {
    name: 'get_studio_url',
    description: '手元で起動している StoryGraph ローカル画面の URL と保存先パスを返します。',
    inputSchema: {
      type: 'object',
      properties: {
        projectId: { type: 'string', description: '直接開きたい作品 ID（任意）' },
        view: { type: 'string', enum: ['playground', 'studio', 'roundtrip'], description: '開きたい画面タブ（任意）' },
      },
    },
  },
  {
    name: 'list_projects',
    description: 'ローカルに保存されている作品と公式見本6作品の一覧を返します。',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'create_project',
    description: '新しい作品を作成し、ローカル画面へ即時フォーカスします。',
    inputSchema: {
      type: 'object',
      properties: {
        mode: { type: 'string', enum: ['starter', 'blank', 'remix'], description: 'starter=すぐ組める初期構成 / blank=まっさら / remix=既存作品の複製' },
        title: { type: 'string', description: '作品タイトル' },
        presetIndex: { type: 'number', description: 'starter 時のプリセット番号（0〜2）' },
        sourceId: { type: 'string', description: 'remix 元の作品 ID' },
      },
    },
  },
  {
    name: 'get_board',
    description: '指定作品のボード（ノード一覧・接続・往復進捗）を取得します。',
    inputSchema: {
      type: 'object',
      required: ['projectId', 'boardKind'],
      properties: {
        projectId: { type: 'string' },
        boardKind: { type: 'string', enum: BOARD_ENUM },
        includeFullOutput: { type: 'boolean', description: 'true にすると各ノードの全文出力を返します' },
      },
    },
  },
  {
    name: 'update_node_params',
    description: '指定ノードの設定パラメータ・メモ・ラベルを更新し、下流ノードを要更新（stale）にします。',
    inputSchema: {
      type: 'object',
      required: ['projectId', 'boardKind', 'nodeId'],
      properties: {
        projectId: { type: 'string' },
        boardKind: { type: 'string', enum: BOARD_ENUM },
        nodeId: { type: 'string' },
        params: { type: 'object', description: '更新するパラメータ（既存値にマージ）' },
        note: { type: 'string', description: '個別メモ' },
        label: { type: 'string', description: '表示ラベル' },
        image: { type: 'string', description: '添付参考画像のデータ URI（空文字で解除）' },
      },
    },
  },
  {
    name: 'add_node',
    description: '指定ボードへ新しいノードを追加します。',
    inputSchema: {
      type: 'object',
      required: ['projectId', 'boardKind', 'nodeType'],
      properties: {
        projectId: { type: 'string' },
        boardKind: { type: 'string', enum: BOARD_ENUM },
        nodeType: { type: 'string', description: 'NODE_TYPES に定義されたノード種別' },
        x: { type: 'number' },
        y: { type: 'number' },
        params: { type: 'object' },
      },
    },
  },
  {
    name: 'connect_nodes',
    description: 'ノード同士を型・循環チェック付きで接続（action=connect）または切断（action=disconnect）します。',
    inputSchema: {
      type: 'object',
      required: ['projectId', 'boardKind'],
      properties: {
        projectId: { type: 'string' },
        boardKind: { type: 'string', enum: BOARD_ENUM },
        action: { type: 'string', enum: ['connect', 'disconnect'] },
        fromNodeId: { type: 'string' },
        fromPort: { type: 'string' },
        toNodeId: { type: 'string' },
        toPort: { type: 'string' },
        edgeId: { type: 'string', description: 'disconnect 時に指定' },
      },
    },
  },
  {
    name: 'compile_next_prompt',
    description: '次に作成・更新すべきノードのコンパイル済みプロンプトを返します。あなた自身で執筆して save_node_output へ渡してください。',
    inputSchema: {
      type: 'object',
      required: ['projectId', 'boardKind'],
      properties: {
        projectId: { type: 'string' },
        boardKind: { type: 'string', enum: BOARD_ENUM },
        nodeId: { type: 'string', description: '省略時はトポロジカル順で最初の未生成/要更新ノードを自動選択' },
      },
    },
  },
  {
    name: 'save_node_output',
    description: 'あなた自身が生成したテキスト出力（または画像データ URI）をノードへ保存し、ローカル画面へ即時反映します。',
    inputSchema: {
      type: 'object',
      required: ['projectId', 'boardKind', 'nodeId'],
      properties: {
        projectId: { type: 'string' },
        boardKind: { type: 'string', enum: BOARD_ENUM },
        nodeId: { type: 'string' },
        output: { type: 'string', description: 'テキスト成果物' },
        image: { type: 'string', description: '画像データ URI（任意）' },
        origin: { type: 'string', description: '出力元ラベル（任意）' },
      },
    },
  },
  {
    name: 'audit_board',
    description: '因果の背骨・仕掛け結束・構成・本文表現・意味論・人称ロックを構造監査し、3段階（因果骨格・構成・表現）の所見を返します。',
    inputSchema: {
      type: 'object',
      required: ['projectId'],
      properties: {
        projectId: { type: 'string' },
        boardKind: { type: 'string', enum: BOARD_ENUM },
      },
    },
  },
  {
    name: 'apply_revision',
    description: '診断結果に基づき、指定段階（spine / blueprint / draft / auto）のノード群だけを差し戻して要更新（stale）にします。',
    inputSchema: {
      type: 'object',
      required: ['projectId', 'sourceNodeId'],
      properties: {
        projectId: { type: 'string' },
        sourceNodeId: { type: 'string', description: 's-bp-critic または s-critic 等' },
        targetKind: { type: 'string', enum: ['auto', 'spine', 'blueprint', 'draft'] },
      },
    },
  },
  {
    name: 'save_edition',
    description: '現在のボード出力を版（Edition）スナップショットとして保存します。',
    inputSchema: {
      type: 'object',
      required: ['projectId', 'boardKind'],
      properties: {
        projectId: { type: 'string' },
        boardKind: { type: 'string', enum: BOARD_ENUM },
        title: { type: 'string' },
        nodeIds: { type: 'array', items: { type: 'string' } },
      },
    },
  },
  {
    name: 'roundtrip_sync',
    description: '3ボード往復連携を実行します（to-specialists: シナリオ版をキャラ・世界観へ送信 / to-scenario: 専門ボード版をシナリオへ返却）。',
    inputSchema: {
      type: 'object',
      required: ['projectId', 'direction'],
      properties: {
        projectId: { type: 'string' },
        direction: { type: 'string', enum: ['to-specialists', 'to-scenario'] },
        editionId: { type: 'string', description: '省略時は最新の該当版を自動選択' },
        targets: { type: 'array', items: { type: 'string', enum: ['character', 'world'] } },
      },
    },
  },
];

export const RESOURCE_DEFS = [
  {
    uri: 'storygraph://studio-url',
    name: 'StoryGraph ローカル画面 URL',
    description: '現在起動中のローカルスタジオ URL と保存先ディレクトリ',
    mimeType: 'application/json',
  },
  {
    uri: 'storygraph://projects',
    name: 'StoryGraph 作品一覧',
    description: '保存済み作品および公式見本の一覧',
    mimeType: 'application/json',
  },
];

export const PROMPT_DEFS = [
  {
    name: 'create_story_with_storygraph',
    description: 'StoryGraph の3ボード設計と構成チェックを使って物語をゼロから作り上げる進行プロンプト',
    arguments: [
      { name: 'theme', description: '書きたい物語のテーマやジャンル', required: false },
    ],
  },
  {
    name: 'roundtrip_polish_story',
    description: '既存作品のシナリオ・キャラ・世界観を往復させて磨き上げる進行プロンプト',
    arguments: [
      { name: 'projectId', description: '対象作品 ID', required: true },
    ],
  },
];

function summarizeBoard(project, boardKind, includeFullOutput = false) {
  const board = project.boards?.[boardKind];
  if (!board) throw new Error(`ボードが見つかりません: ${boardKind}`);
  const nodes = (board.nodes || []).map((n) => {
    const def = NODE_TYPES[n.type];
    const outText = n.output || '';
    return {
      id: n.id,
      type: n.type,
      label: n.label,
      category: def?.category || '',
      medium: def?.medium || '',
      stale: Boolean(n.stale),
      hasOutput: Boolean(outText.trim() || n.image),
      hasImage: Boolean(n.image),
      params: n.params || {},
      note: n.note || '',
      inputs: (def?.inputs || []).map((p) => p.name),
      outputs: (def?.outputs || []).map((p) => p.name),
      outputPreview: includeFullOutput ? outText : outText.slice(0, 280),
      ...(includeFullOutput ? { output: outText } : {}),
    };
  });
  return {
    projectId: project.id,
    title: project.title,
    boardKind,
    nodes,
    edges: board.edges || [],
    editions: (project.editions || []).map((e) => ({
      id: e.id,
      kind: e.kind,
      number: e.number,
      title: e.title,
    })),
    roundtrip: getRoundTripStatus(project),
  };
}

function runAudit(project, boardKind = 'scenario') {
  const sc = project.boards?.scenario?.nodes || [];
  const seed = sc.find((n) => n.type === 'scenario-seed')?.params || {};
  const synergy = sc.find((n) => n.type === 'pattern-synergy')?.params || null;
  const subplot = sc.find((n) => n.type === 'pattern-subplot')?.params || null;
  const hasConflict = sc.some((n) => n.type === 'pattern-conflict');
  const hasSubplot = Boolean(subplot);
  const spineText = sc.find((n) => n.id === 's-spine' || n.type === 'story-spine')?.output || '';
  const blueprintText = sc.find((n) => n.id === 's-blueprint' || n.type === 'story-blueprint')?.output || '';
  const draftText = sc.find((n) => n.id === 's-draft' || n.type === 'scenario-draft')?.output || '';
  const bpCriticText = sc.find((n) => n.id === 's-bp-critic' || n.type === 'blueprint-critic')?.output || '';
  const criticText = sc.find((n) => n.id === 's-critic' || n.type === 'story-critic-feedback')?.output || '';

  const voiceLedger = parseVoiceLedger(spineText);
  const spine = auditStorySpine(spineText, { length: seed.length, synergyMode: synergy?.synergyMode });
  const synergyCheck = auditSynergyChain({
    spineText,
    blueprintText,
    draftText,
    synergyParams: synergy,
    subplotParams: subplot,
    synergyMode: synergy?.synergyMode,
    anchorMotif: synergy?.anchorMotif || '',
    length: seed.length,
    hasSubplot,
  });
  const blueprint = auditBlueprintStructure(blueprintText, {
    length: seed.length,
    hasConflict,
    hasSubplot,
  });
  const worldClarityWarnings = draftText ? auditWorldClarity(draftText) : [];
  const proseCraft = draftText ? auditProseCraft(draftText, { length: seed.length, medium: seed.medium }) : [];
  const proseSemantics = draftText ? auditProseSemantics(draftText, { length: seed.length, medium: seed.medium }) : [];

  return {
    projectId: project.id,
    boardKind,
    ok: spine.ok && synergyCheck.ok && blueprint.ok && !worldClarityWarnings.length && !proseCraft.length && !proseSemantics.length,
    stages: {
      spine: {
        ok: spine.ok && synergyCheck.ok,
        warnings: [...spine.warnings, ...synergyCheck.warnings],
        voiceLedgerCount: voiceLedger.length,
      },
      blueprint: {
        ok: blueprint.ok,
        warnings: blueprint.warnings,
      },
      prose: {
        ok: !worldClarityWarnings.length && !proseCraft.length && !proseSemantics.length,
        warnings: [...worldClarityWarnings, ...proseCraft, ...proseSemantics],
      },
    },
    verdicts: {
      blueprintCritic: bpCriticText ? parseDiagnosisVerdicts('blueprint-critic', bpCriticText) : null,
      storyCritic: criticText ? parseDiagnosisVerdicts('story-critic-feedback', criticText) : null,
    },
  };
}

export function createMcpHandlers({ store, getStudioUrl, dataDir }) {
  async function requireProject(projectId) {
    const p = await store.get(projectId);
    if (!p) throw new Error(`作品が見つかりません: ${projectId}`);
    return p;
  }

  async function callTool(name, args = {}) {
    if (name === 'get_studio_url') {
      const base = getStudioUrl();
      const params = new URLSearchParams();
      if (args.projectId) params.set('work', args.projectId);
      if (args.view) params.set('view', args.view);
      const url = base ? `${base}${params.toString() ? `/?${params}` : '/'}` : null;
      return { url, baseUrl: base, dataDir, uiEnabled: Boolean(base) };
    }

    if (name === 'list_projects') {
      return { projects: await store.listSummaries(), studioUrl: getStudioUrl() };
    }

    if (name === 'create_project') {
      let project;
      if (args.mode === 'blank') {
        project = createBlankProject(args.title);
      } else if (args.mode === 'remix' && args.sourceId) {
        const src = await requireProject(args.sourceId);
        project = structuredClone(src);
        project.id = `proj-${crypto.randomUUID().slice(0, 8)}`;
        project.title = args.title || `${src.title}（リミックス）`;
        project.showcase = false;
        project.badge = 'リミックス';
      } else {
        project = createStarterProject(Number(args.presetIndex || 0));
        if (args.title?.trim()) project.title = args.title.trim();
      }
      const saved = await store.save(project, {
        source: 'mcp',
        focus: true,
        view: 'studio',
        boardKind: 'scenario',
        label: project.title,
      });
      return {
        projectId: saved.id,
        title: saved.title,
        studioUrl: getStudioUrl() ? `${getStudioUrl()}/?work=${encodeURIComponent(saved.id)}&view=studio` : null,
        board: summarizeBoard(saved, 'scenario', false),
      };
    }

    if (name === 'get_board') {
      const project = await requireProject(args.projectId);
      return summarizeBoard(project, args.boardKind, Boolean(args.includeFullOutput));
    }

    if (name === 'update_node_params') {
      const project = await requireProject(args.projectId);
      const board = project.boards?.[args.boardKind];
      if (!board) throw new Error(`ボードが見つかりません: ${args.boardKind}`);
      const node = board.nodes.find((n) => n.id === args.nodeId);
      if (!node) throw new Error(`ノードが見つかりません: ${args.nodeId}`);
      if (args.params && typeof args.params === 'object') {
        node.params = { ...(node.params || {}), ...args.params };
      }
      if (args.note !== undefined) node.note = String(args.note);
      if (args.label !== undefined && String(args.label).trim()) node.label = String(args.label).trim();
      if (args.image !== undefined) {
        if (String(args.image).trim()) node.image = String(args.image).trim();
        else delete node.image;
      }
      const staleCount = markDownstreamStale(board, node.id, false);
      const saved = await store.save(project, {
        source: 'mcp',
        focus: true,
        view: 'studio',
        boardKind: args.boardKind,
        nodeId: node.id,
        label: node.label,
      });
      return { ok: true, projectId: saved.id, boardKind: args.boardKind, nodeId: node.id, staleCount };
    }

    if (name === 'add_node') {
      const project = await requireProject(args.projectId);
      const board = project.boards?.[args.boardKind];
      if (!board) throw new Error(`ボードが見つかりません: ${args.boardKind}`);
      if (!NODE_TYPES[args.nodeType]) throw new Error(`未知のノード種別です: ${args.nodeType}`);
      const x = Number.isFinite(Number(args.x)) ? Number(args.x) : 40 + (board.nodes.length % 5) * 280;
      const y = Number.isFinite(Number(args.y)) ? Number(args.y) : 80 + Math.floor(board.nodes.length / 5) * 180;
      const node = createNodeInstance(args.nodeType, x, y, args.params || {});
      board.nodes.push(node);
      const saved = await store.save(project, {
        source: 'mcp',
        focus: true,
        view: 'studio',
        boardKind: args.boardKind,
        nodeId: node.id,
        label: node.label,
      });
      return { ok: true, projectId: saved.id, boardKind: args.boardKind, node };
    }

    if (name === 'connect_nodes') {
      const project = await requireProject(args.projectId);
      const board = project.boards?.[args.boardKind];
      if (!board) throw new Error(`ボードが見つかりません: ${args.boardKind}`);
      const action = args.action || 'connect';
      if (action === 'disconnect') {
        const removed = disconnectEdge(board, args.edgeId);
        if (!removed) throw new Error(`接続が見つかりません: ${args.edgeId}`);
        await store.save(project, {
          source: 'mcp',
          focus: true,
          view: 'studio',
          boardKind: args.boardKind,
          label: '接続を解除',
        });
        return { ok: true, disconnected: args.edgeId };
      }
      const edge = connectEdge(board, args.fromNodeId, args.fromPort, args.toNodeId, args.toPort);
      await store.save(project, {
        source: 'mcp',
        focus: true,
        view: 'studio',
        boardKind: args.boardKind,
        nodeId: args.toNodeId,
        label: 'ノード接続',
      });
      return { ok: true, edge };
    }

    if (name === 'compile_next_prompt') {
      const project = await requireProject(args.projectId);
      const board = project.boards?.[args.boardKind];
      if (!board) throw new Error(`ボードが見つかりません: ${args.boardKind}`);
      let targetId = args.nodeId || '';
      if (!targetId) {
        const ordered = topologicalOrder(board);
        const candidate = ordered.find((n) => {
          const def = NODE_TYPES[n.type];
          if (!def || (def.medium !== 'text' && def.medium !== 'image')) return false;
          const empty = def.medium === 'image' ? !n.image : !String(n.output || '').trim();
          return empty || Boolean(n.stale);
        });
        if (!candidate) {
          return { done: true, message: 'このボードに未生成または要更新のノードはありません。' };
        }
        targetId = candidate.id;
      }
      const compiled = compileNodeExecution(project, args.boardKind, targetId);
      return {
        done: false,
        projectId: project.id,
        boardKind: args.boardKind,
        nodeId: compiled.nodeId,
        nodeLabel: compiled.nodeLabel,
        nodeType: compiled.nodeType,
        medium: compiled.medium,
        imageSlot: compiled.imageSlot,
        referenceImageCount: compiled.images.length,
        referenceImages: compiled.images.map((img) => ({
          label: img.label || '',
          slot: img.slot || '',
          hasDataUri: String(img.image || '').startsWith('data:image/'),
        })),
        prompt: compiled.prompt,
      };
    }

    if (name === 'save_node_output') {
      const project = await requireProject(args.projectId);
      const board = project.boards?.[args.boardKind];
      if (!board) throw new Error(`ボードが見つかりません: ${args.boardKind}`);
      const node = board.nodes.find((n) => n.id === args.nodeId);
      if (!node) throw new Error(`ノードが見つかりません: ${args.nodeId}`);
      if (args.output !== undefined) node.output = String(args.output);
      if (args.image !== undefined) node.image = String(args.image);
      node.stale = false;
      node.generatedBy = args.origin || 'MCP（手元AI）';
      const staleCount = markDownstreamStale(board, node.id, false);
      await store.save(project, {
        source: 'mcp',
        focus: true,
        view: 'studio',
        boardKind: args.boardKind,
        nodeId: node.id,
        label: node.label,
      });
      return {
        ok: true,
        projectId: project.id,
        boardKind: args.boardKind,
        nodeId: node.id,
        nodeLabel: node.label,
        staleCount,
      };
    }

    if (name === 'audit_board') {
      const project = await requireProject(args.projectId);
      return runAudit(project, args.boardKind || 'scenario');
    }

    if (name === 'apply_revision') {
      const project = await requireProject(args.projectId);
      const revision = applyDiagnosisRevision(project, args.sourceNodeId, args.targetKind || 'auto');
      await store.save(project, {
        source: 'mcp',
        focus: true,
        view: 'studio',
        boardKind: 'scenario',
        nodeId: revision.targetNodeId || args.sourceNodeId,
        label: `差し戻し（${revision.targetKind}）`,
      });
      return { ok: true, revision, roundtrip: getRoundTripStatus(project) };
    }

    if (name === 'save_edition') {
      const project = await requireProject(args.projectId);
      const edition = createEdition(project, args.boardKind, args.nodeIds || null, args.title || '');
      await store.save(project, {
        source: 'mcp',
        focus: true,
        view: 'roundtrip',
        boardKind: args.boardKind,
        label: `版保存 v${edition.number}`,
      });
      return { ok: true, edition: { id: edition.id, kind: edition.kind, number: edition.number, title: edition.title }, roundtrip: getRoundTripStatus(project) };
    }

    if (name === 'roundtrip_sync') {
      const project = await requireProject(args.projectId);
      if (args.direction === 'to-specialists') {
        const editionId = args.editionId
          || [...(project.editions || [])].filter((e) => e.kind === 'scenario').sort((a, b) => b.number - a.number)[0]?.id;
        if (!editionId) throw new Error('送信できるシナリオ版がまだありません。先に save_edition を実行してください。');
        const updated = sendScenarioToSpecialists(project, editionId, args.targets || ['character', 'world']);
        await store.save(project, {
          source: 'mcp',
          focus: true,
          view: 'roundtrip',
          label: 'キャラ・世界観ボードへ送信',
        });
        return { ok: true, direction: args.direction, editionId, updated, roundtrip: getRoundTripStatus(project) };
      }
      if (args.direction === 'to-scenario') {
        const editionId = args.editionId
          || [...(project.editions || [])].filter((e) => e.kind === 'character' || e.kind === 'world').sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))[0]?.id;
        if (!editionId) throw new Error('返却できるキャラクター／世界観版がまだありません。先に save_edition を実行してください。');
        const out = returnSpecialistToScenario(project, editionId, { attachPriorScenario: true });
        await store.save(project, {
          source: 'mcp',
          focus: true,
          view: 'studio',
          boardKind: 'scenario',
          label: 'シナリオボードへ反映',
        });
        return { ok: true, direction: args.direction, editionId, ...out, roundtrip: getRoundTripStatus(project) };
      }
      throw new Error(`未知の direction です: ${args.direction}`);
    }

    throw new Error(`未知のツールです: ${name}`);
  }

  async function readResource(uri) {
    if (uri === 'storygraph://studio-url') {
      return [{
        uri,
        mimeType: 'application/json',
        text: JSON.stringify({ url: getStudioUrl(), dataDir }, null, 2),
      }];
    }
    if (uri === 'storygraph://projects') {
      return [{
        uri,
        mimeType: 'application/json',
        text: JSON.stringify({ projects: await store.listSummaries() }, null, 2),
      }];
    }
    throw new Error(`Resource not found: ${uri}`);
  }

  async function getPrompt(name, args = {}) {
    if (name === 'create_story_with_storygraph') {
      const theme = args.theme ? `テーマ: ${args.theme}` : 'テーマはユーザーにヒアリングしてください。';
      return {
        description: 'StoryGraph の設計・執筆・監査サイクルで物語を作成する',
        messages: [{
          role: 'user',
          content: {
            type: 'text',
            text: `StoryGraph MCP を使って新しい物語を設計・執筆してください。\n${theme}\n1. get_studio_url でローカル画面 URL を伝える。\n2. create_project で新規作成し、update_node_params で企画を入力する。\n3. compile_next_prompt → 自分で執筆 → save_node_output を繰り返す。\n4. audit_board で構成・因果・表現をチェックし、必要なら apply_revision で差し戻して仕上げる。`,
          },
        }],
      };
    }
    if (name === 'roundtrip_polish_story') {
      return {
        description: '既存作品を3ボード往復で磨き上げる',
        messages: [{
          role: 'user',
          content: {
            type: 'text',
            text: `作品 ${args.projectId || ''} を StoryGraph の3ボード往復（シナリオ → キャラ・世界観 → シナリオ第2稿）で磨き上げてください。各ステップで save_edition と roundtrip_sync を使い、最後は audit_board で合格を確認してください。`,
          },
        }],
      };
    }
    throw new Error(`Prompt not found: ${name}`);
  }

  return { callTool, readResource, getPrompt };
}
