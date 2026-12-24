// 単体ノード・上流一括・ボード全体の実行ランナー
import { NODE_TYPES } from '../shared/node-registry.mjs';
import { compileNodeExecution, topologicalOrder, markDownstreamStale } from '../shared/graph-engine.mjs';
import { runWithProvider } from './providers/index.mjs';

export async function executeSingleNode(project, boardKind, nodeId, providerId = 'claude-cli', env = process.env, handlers = {}) {
  const board = project.boards[boardKind];
  if (!board) throw new Error(`ボードが見つかりません: ${boardKind}`);
  const node = board.nodes.find((n) => n.id === nodeId);
  if (!node) throw new Error(`ノードが見つかりません: ${nodeId}`);
  const def = NODE_TYPES[node.type];
  if (!def || (def.medium !== 'text' && def.medium !== 'image')) {
    throw new Error('このノードは入力／設定ノードです。生成ノードを選んでください。');
  }

  const compiled = compileNodeExecution(project, boardKind, nodeId);
  const result = await runWithProvider(providerId, compiled, env, handlers);

  node.output = result.value || '';
  if (def.medium === 'image' && result.image) node.image = result.image;
  node.origin = result.origin || providerId;
  node.stale = false;
  node.lastRunAt = new Date().toISOString();
  markDownstreamStale(board, nodeId, false);
  project.updatedAt = node.lastRunAt;

  return { node, compiled, result };
}

export async function executeBoardNodes(project, boardKind, options = {}, env = process.env, handlers = {}) {
  const board = project.boards[boardKind];
  if (!board) throw new Error(`ボードが見つかりません: ${boardKind}`);
  const providerId = options.provider || 'claude-cli';
  const onlyStaleOrEmpty = options.onlyStaleOrEmpty !== false;
  const targetIds = options.targetNodeIds || null;

  const order = topologicalOrder(board, targetIds);
  const executed = [];

  for (const node of order) {
    const def = NODE_TYPES[node.type];
    if (!def || (def.medium !== 'text' && def.medium !== 'image')) continue;
    const hasOutput = def.medium === 'image' ? Boolean(node.image) : Boolean(node.output?.trim());
    if (onlyStaleOrEmpty && hasOutput && !node.stale) continue;
    const step = await executeSingleNode(project, boardKind, node.id, providerId, env, handlers);
    executed.push({ nodeId: node.id, label: node.label, medium: def.medium, origin: step.result.origin });
  }

  return { executed, project };
}
