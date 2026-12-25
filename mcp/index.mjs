#!/usr/bin/env node
// StoryGraph ローカル MCP エントリポイント（stdio JSON-RPC 2.0 + ライブ同期 Web UI 同梱）
// stdout は JSON-RPC 専用。すべての診断ログは stderr へ出力する。

import os from 'node:os';
import { join } from 'node:path';
import { ProjectStore } from '../server/store.mjs';
import { createStoryGraphServer } from '../server/index.mjs';
import { McpStdioServer } from './protocol.mjs';
import {
  MCP_INSTRUCTIONS,
  TOOL_DEFS,
  RESOURCE_DEFS,
  PROMPT_DEFS,
  createMcpHandlers,
} from './tools.mjs';

const dataDir = process.env.STORYGRAPH_DATA_DIR || join(os.homedir(), '.story-graph', 'projects');
const noUi = process.env.STORYGRAPH_MCP_NO_UI === '1';
const preferredPort = Number(process.env.STORYGRAPH_MCP_PORT ?? 4320);

const store = new ProjectStore(dataDir);
let studioUrl = null;
let httpServer = null;

function listenOn(server, port, host) {
  return new Promise((resolve, reject) => {
    const onError = (err) => {
      server.off('listening', onListening);
      reject(err);
    };
    const onListening = () => {
      server.off('error', onError);
      resolve(server.address().port);
    };
    server.once('error', onError);
    server.once('listening', onListening);
    server.listen(port, host);
  });
}

async function startStudioServer() {
  if (noUi) return;
  const host = '127.0.0.1';
  httpServer = createStoryGraphServer({ store, dataDir });
  let actualPort;
  try {
    actualPort = await listenOn(httpServer, preferredPort, host);
  } catch (err) {
    if (err?.code === 'EADDRINUSE' && preferredPort !== 0) {
      actualPort = await listenOn(httpServer, 0, host);
    } else {
      throw err;
    }
  }
  studioUrl = `http://${host}:${actualPort}`;
  process.stderr.write(`[story-graph-mcp] Studio UI: ${studioUrl} (data: ${dataDir})\n`);
}

async function main() {
  await store.init();
  await startStudioServer();

  const handlers = createMcpHandlers({
    store,
    dataDir,
    getStudioUrl: () => studioUrl,
  });

  const mcp = new McpStdioServer({
    name: 'story-graph',
    version: '1.0.0',
    instructions: MCP_INSTRUCTIONS,
    tools: TOOL_DEFS,
    resources: RESOURCE_DEFS,
    prompts: PROMPT_DEFS,
    ...handlers,
  });
  mcp.start();

  const shutdown = () => {
    if (httpServer) {
      try { httpServer.close(); } catch {}
      httpServer = null;
    }
  };

  process.stdin.once('end', () => {
    shutdown();
    setTimeout(() => process.exit(0), 50).unref();
  });
  process.once('SIGINT', () => { shutdown(); process.exit(0); });
  process.once('SIGTERM', () => { shutdown(); process.exit(0); });
}

main().catch((err) => {
  process.stderr.write(`[story-graph-mcp] Fatal: ${err?.stack || err}\n`);
  process.exit(1);
});
