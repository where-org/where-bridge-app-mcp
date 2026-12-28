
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
    return;
  }

  const { url, apiKey, readOnly = true, port = 5590 } = credential;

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

  httpServer.use(express.json());
  httpServer.use(morgan((mode === 'development') ? 'dev' : 'combined'));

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

  // app
  const app = {

    listen: async () => {

      httpServer.listen(port, () => {
        ;;; where.log(`MCP server listening on HTTP at port ${port}`);
      });

    },

    end: async () => {
    },

  }

  return app;

};

export { app };
