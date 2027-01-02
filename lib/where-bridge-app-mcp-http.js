import http from 'node:http';

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";

import express from 'express';
import morgan from 'morgan';

import { primitives, templates } from './mcp/index.js';

const app = async (config, where) => {

  const { status } = where.define;

  // credential
  const credential = await config.requestStaticCredential().catch(err => null);

  if (!credential) {
    throw new Error('"credential" is required.');
  }

  const { url, apiKey, readOnly = true, port = 5590, bind = '127.0.0.1', origin = [] } = credential;

  // env
  const name = where.env.BRIDGE_NAME ?? where.env.MCP_NAME ?? '',
        version = where.env.BRIDGE_VERSION ?? where.env.MCP_VERSION ?? '';

  const mode = where.env.BRIDGE_MODE ?? where.env.MCP_MODE ?? 'development';

  // methods
  const methods = readOnly ? ['get'] : ['get', 'post', 'put', 'delete'];

  // where client
  const wc = await where.server.createClient({ url, apiKey });

  // spec
  const [spec] = await wc.get('@spec');

  if (!spec) {
    throw new Error('Failed to retrieve @spec: no specification returned from where-server');
  }

  // tools
  const tools = await primitives.tools(wc);

  const toolDefinitions = methods.map(k => {

    const scope = spec.scope.filter(v => v.method.includes(k.toUpperCase())),
          context = templates.createContext(scope, spec.description);

    if (!context) {
      return;
    }

    const description = templates[k](context),
          inputSchema = primitives.inputSchema[k];

    // ;;; where.log(description);

    return [k, [k, description, inputSchema, tools[k]]];

  }).filter(v => v);

  // mcpServer
  const createMcpServer = () => {

    const mcpServer = new McpServer({ name, version });

    toolDefinitions.forEach(([k, v]) => mcpServer.tool(...v));
    return mcpServer;

  };

  // httpServer
  const httpServer = express();

  httpServer.use(morgan((mode === 'development') ? 'dev' : 'combined'));

  // origin
  const allowed = [origin].flat();

  httpServer.use('/mcp', (req, res, next) => {

    if (req.headers.origin === undefined) {
      return next();
    }

    if (allowed.includes(req.headers.origin)) {

      res.set({
        'Access-Control-Allow-Origin' : req.headers.origin,
        'Access-Control-Allow-Methods': 'POST',
        'Access-Control-Allow-Headers': 'Content-Type, MCP-Protocol-Version',
        'Vary'                        : 'Origin',
      });

      return (req.method === 'OPTIONS') ? res.sendStatus(204) : next();

    }

    res.status(status.code403.number).json({
      jsonrpc: '2.0',
      error: { code: -32000, message: status.code403.message },
      id: null,
    });

  });

  httpServer.use(express.json());

  httpServer.post('/mcp', async (req, res) => {

    try {

      const mcpServer = createMcpServer();

      const transport = new StreamableHTTPServerTransport({
        sessionIdGenerator: undefined,
      });

      await mcpServer.connect(transport);
      await transport.handleRequest(req, res, req.body);

      res.on('close', () => {

        transport.close().catch(() => {});
        mcpServer.close().catch(() => {});

      });

    } catch (err) {

      if (!res.headersSent) {

        res.status(status.code500.number).json({
          jsonrpc: '2.0',
          error: { code: -32603, message: status.code500.message },
          id: null,
        });

      }

    }

  });

  // POST igai ha tsukawanai (SSE to session ga nai)
  httpServer.all('/mcp', (req, res) => {

    res.status(status.code405.number).set('Allow', 'POST').json({
      jsonrpc: '2.0',
      error: { code: -32000, message: status.code405.message },
      id: null,
    });

  });

  httpServer.use((err, req, res, next) => {

    const number = (err.status >= 400 && err.status < 500) ? err.status : status.code500.number,
          code = (err.type === 'entity.parse.failed') ? -32700 : (number < 500 ? -32600 : -32603);

    ;;; (number < 500 ? where.log.debug : where.log.error)({ error: err.stack });

    res.status(number).json({
      jsonrpc: '2.0',
      error: { code, message: `${number} ${http.STATUS_CODES[number]}` },
      id: null,
    });

  });

  // app
  const app = {

    listen: async () => {

      httpServer.listen(port, bind, (err) => {

        if (err) {

          const { [err.code]: error = err.message } = {
            EACCES    : `Bind ${port} requires elevated privileges`,
            EADDRINUSE: `Port ${port} is already in use`
          };

          ;;; where.log.error({ error });
          process.exit(1);

        }

        ;;; where.log(`MCP server listening on HTTP at ${bind}:${port}`);

      });

    },

    end: async () => {
    },

  }

  return app;

};

export { app };
