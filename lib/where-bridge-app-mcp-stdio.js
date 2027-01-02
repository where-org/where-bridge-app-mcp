import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';

import { primitives, templates } from './mcp/index.js';

const app = async (config, where) => {

  // credential
  const credential = await config.requestStaticCredential().catch(err => null);
  if (!credential) {
    throw new Error('"credential" is required.');
  }

  const { url, apiKey, readOnly = true } = credential;

  // env
  const name = where.env.BRIDGE_NAME ?? where.env.MCP_NAME ?? '',
        version = where.env.BRIDGE_VERSION ?? where.env.MCP_VERSION ?? '';

  // methods
  const methods = readOnly ? ['get'] : ['get', 'post', 'put', 'delete'];

  // where client
  const wc = await where.server.createClient({ url, apiKey });

  // spec
  const [spec] = await wc.get('@spec');
  if (!spec) {
    throw new Error('Failed to retrieve @spec: no specification returned from where-server');
  }

  // mcpServer
  const mcpServer = new McpServer({ name, version });

  // tools
  const tools = await primitives.tools(wc);

  methods.forEach(k => {

    const scope = spec.scope.filter(v => v.method.includes(k.toUpperCase())),
          context = templates.createContext(scope, spec.description);

    if (!context) {
      return;
    }

    const description = templates[k](context),
          inputSchema = primitives.inputSchema[k];

    //;;; console.log(description);

    mcpServer.tool(k, description, inputSchema, tools[k]);

  });

  // app
  const app = {

    listen: async () => {
      await mcpServer.connect(new StdioServerTransport());
      ;;; where.log('MCP server listening on stdio');
    },

    end: async () => {
      mcpServer.close().catch(() => {});
    },

  }

  return app;

};

export { app };
