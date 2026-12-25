// ゼロ依存 JSON-RPC 2.0 over stdio MCP サーバー
// 改行区切り JSON（標準）を出力し、入力は改行区切り JSON および Content-Length フレーミングの両方に対応。
// stdout には JSON-RPC メッセージ以外を絶対に書かないこと。

const SUPPORTED_PROTOCOLS = ['2025-06-18', '2025-03-26', '2024-11-05'];

export class McpStdioServer {
  constructor({
    name = 'story-graph',
    version = '1.0.0',
    instructions = '',
    tools = [],
    callTool,
    resources = [],
    readResource,
    prompts = [],
    getPrompt,
    input = process.stdin,
    output = process.stdout,
  } = {}) {
    this.name = name;
    this.version = version;
    this.instructions = instructions;
    this.tools = tools;
    this.callTool = callTool;
    this.resources = resources;
    this.readResource = readResource;
    this.prompts = prompts;
    this.getPrompt = getPrompt;
    this.input = input;
    this.output = output;
    this.buf = Buffer.alloc(0);
    this.closed = false;
    this.pending = new Set();
  }

  start() {
    this.input.on('data', (chunk) => {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      this.buf = Buffer.concat([this.buf, buf]);
      this.drain();
    });
    this.input.on('end', () => { this.closed = true; });
    this.input.on('error', () => { this.closed = true; });
  }

  send(msg) {
    if (this.closed) return;
    this.output.write(`${JSON.stringify(msg)}\n`);
  }

  sendResult(id, result) {
    this.send({ jsonrpc: '2.0', id, result });
  }

  sendError(id, code, message, data) {
    this.send({
      jsonrpc: '2.0',
      id,
      error: { code, message, ...(data !== undefined ? { data } : {}) },
    });
  }

  drain() {
    while (this.buf.length > 0) {
      const preview = this.buf.slice(0, 64).toString('utf8');
      if (/^Content-Length:/i.test(preview.trimStart())) {
        const sepIdx = this.buf.indexOf('\r\n\r\n');
        if (sepIdx === -1) return;
        const header = this.buf.slice(0, sepIdx).toString('utf8');
        const m = /Content-Length:\s*(\d+)/i.exec(header);
        if (!m) {
          this.buf = this.buf.slice(sepIdx + 4);
          continue;
        }
        const len = Number(m[1]);
        const end = sepIdx + 4 + len;
        if (this.buf.length < end) return;
        const raw = this.buf.slice(sepIdx + 4, end).toString('utf8');
        this.buf = this.buf.slice(end);
        this.dispatchRaw(raw);
        continue;
      }

      const nlIdx = this.buf.indexOf('\n');
      if (nlIdx === -1) return;
      const line = this.buf.slice(0, nlIdx).toString('utf8').trim();
      this.buf = this.buf.slice(nlIdx + 1);
      if (!line) continue;
      this.dispatchRaw(line);
    }
  }

  dispatchRaw(raw) {
    let msg;
    try {
      msg = JSON.parse(raw);
    } catch {
      this.sendError(null, -32700, 'Parse error');
      return;
    }
    if (!msg || typeof msg !== 'object' || msg.jsonrpc !== '2.0') {
      this.sendError(msg?.id ?? null, -32600, 'Invalid Request');
      return;
    }
    // 通知（id なし）は応答不要
    if (msg.id === undefined || msg.id === null) return;

    const p = this.handleRequest(msg).catch((err) => {
      this.sendError(msg.id, -32603, err?.message || 'Internal error');
    });
    this.pending.add(p);
    p.finally(() => this.pending.delete(p));
  }

  async handleRequest(msg) {
    const { id, method, params = {} } = msg;

    if (method === 'initialize') {
      const requested = String(params?.protocolVersion || '');
      const protocolVersion = SUPPORTED_PROTOCOLS.includes(requested)
        ? requested
        : '2025-03-26';
      this.sendResult(id, {
        protocolVersion,
        capabilities: {
          tools: {},
          resources: {},
          prompts: {},
        },
        serverInfo: {
          name: this.name,
          version: this.version,
        },
        ...(this.instructions ? { instructions: this.instructions } : {}),
      });
      return;
    }

    if (method === 'ping') {
      this.sendResult(id, {});
      return;
    }

    if (method === 'tools/list') {
      this.sendResult(id, { tools: this.tools });
      return;
    }

    if (method === 'tools/call') {
      const name = String(params?.name || '');
      const args = params?.arguments && typeof params.arguments === 'object' ? params.arguments : {};
      if (!this.callTool) {
        this.sendError(id, -32601, 'Tool handler not configured');
        return;
      }
      try {
        const result = await this.callTool(name, args);
        const text = typeof result === 'string' ? result : JSON.stringify(result, null, 2);
        this.sendResult(id, {
          content: [{ type: 'text', text }],
        });
      } catch (err) {
        this.sendResult(id, {
          isError: true,
          content: [{ type: 'text', text: err?.message || String(err) }],
        });
      }
      return;
    }

    if (method === 'resources/list') {
      this.sendResult(id, { resources: this.resources });
      return;
    }

    if (method === 'resources/read') {
      const uri = String(params?.uri || '');
      if (!this.readResource) {
        this.sendError(id, -32601, 'Resource handler not configured');
        return;
      }
      try {
        const contents = await this.readResource(uri);
        this.sendResult(id, { contents });
      } catch (err) {
        this.sendError(id, -32002, err?.message || `Resource not found: ${uri}`);
      }
      return;
    }

    if (method === 'prompts/list') {
      this.sendResult(id, { prompts: this.prompts });
      return;
    }

    if (method === 'prompts/get') {
      const name = String(params?.name || '');
      const args = params?.arguments && typeof params.arguments === 'object' ? params.arguments : {};
      if (!this.getPrompt) {
        this.sendError(id, -32601, 'Prompt handler not configured');
        return;
      }
      try {
        const promptRes = await this.getPrompt(name, args);
        this.sendResult(id, promptRes);
      } catch (err) {
        this.sendError(id, -32602, err?.message || `Prompt not found: ${name}`);
      }
      return;
    }

    this.sendError(id, -32601, `Method not found: ${method}`);
  }
}
