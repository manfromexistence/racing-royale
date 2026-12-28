import fs from 'node:fs/promises';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.MULTIVERSE_DEV_PORT || 9012);
const BASE = `http://127.0.0.1:${PORT}`;
const config = JSON.parse(await fs.readFile(path.join(HERE, 'dev-token.json'), 'utf8').catch(() => {
  throw new Error('Start npm start in dev-mcp before launching the MCP bridge');
}));

const tools = [
  {
    name: 'multiverse_state',
    description: 'Read fresh JSON state from the native Multiverse WebGPU window.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    endpoint: '/state', method: 'GET',
  },
  {
    name: 'multiverse_screenshot',
    description: 'Capture the Multiverse window to a PNG and return its path.',
    inputSchema: {
      type: 'object',
      properties: { name: { type: 'string', description: 'Safe artifact name without extension.' } },
      additionalProperties: false,
    },
    endpoint: '/screenshot', method: 'POST',
  },
  {
    name: 'multiverse_drag_ball',
    description: 'Drag pool ball 0 or 1 in screen space, release it, and verify movement.',
    inputSchema: {
      type: 'object',
      properties: {
        index: { type: 'integer', minimum: 0, maximum: 1 },
        dx: { type: 'number', minimum: -500, maximum: 500 },
        dy: { type: 'number', minimum: -500, maximum: 500 },
      },
      additionalProperties: false,
    },
    endpoint: '/drag-ball', method: 'POST',
  },
  {
    name: 'multiverse_drag_water',
    description: 'Drag across the pool water and verify that splash impulses were added.',
    inputSchema: {
      type: 'object',
      properties: {
        startX: { type: 'number' }, startY: { type: 'number' },
        endX: { type: 'number' }, endY: { type: 'number' },
      },
      additionalProperties: false,
    },
    endpoint: '/water-drag', method: 'POST',
  },
  {
    name: 'multiverse_wave_sample',
    description: 'Read simulated wave heights on demand and return energy metrics.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    endpoint: '/wave-sample', method: 'POST',
  },
  {
    name: 'multiverse_record_video',
    description: 'Record the Multiverse window to MP4 using one FFmpeg capture process.',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        duration: { type: 'integer', minimum: 500, maximum: 10000, description: 'Milliseconds.' },
        fps: { type: 'integer', minimum: 5, maximum: 30 },
      },
      additionalProperties: false,
    },
    endpoint: '/record', method: 'POST',
  },
];

async function invokeTool(name, args = {}) {
  const tool = tools.find((entry) => entry.name === name);
  if (!tool) throw new Error(`unknown tool: ${name}`);
  const response = await fetch(`${BASE}${tool.endpoint}`, {
    method: tool.method,
    headers: { 'content-type': 'application/json', 'x-dev-token': config.token },
    body: tool.method === 'POST' ? JSON.stringify(args) : undefined,
  });
  const result = await response.json();
  if (!response.ok || result.ok === false) throw new Error(result.error || `HTTP ${response.status}`);
  return result;
}

function write(message) {
  process.stdout.write(`${JSON.stringify(message)}\n`);
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on('line', async (line) => {
  let request;
  try { request = JSON.parse(line); }
  catch {
    write({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'parse error' } });
    return;
  }
  if (request.id == null) return;
  try {
    let result;
    if (request.method === 'initialize') {
      result = {
        protocolVersion: '2025-06-18',
        capabilities: { tools: {} },
        serverInfo: { name: 'multiverse-dev-mcp', version: '0.1.0' },
      };
    } else if (request.method === 'ping') {
      result = {};
    } else if (request.method === 'tools/list') {
      result = { tools: tools.map(({ endpoint, method, ...tool }) => tool) };
    } else if (request.method === 'tools/call') {
      const value = await invokeTool(request.params?.name, request.params?.arguments || {});
      result = {
        content: [{ type: 'text', text: JSON.stringify(value, null, 2) }],
        structuredContent: value,
        isError: false,
      };
    } else {
      write({ jsonrpc: '2.0', id: request.id, error: { code: -32601, message: 'method not found' } });
      return;
    }
    write({ jsonrpc: '2.0', id: request.id, result });
  } catch (error) {
    write({
      jsonrpc: '2.0', id: request.id,
      error: { code: -32603, message: String(error.message || error) },
    });
  }
});
