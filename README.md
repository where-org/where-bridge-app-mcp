<p align="right">
  EN | <a href="https://github.com/where-org/where-bridge-app-mcp/blob/main/README.ja.md">JA</a>
</p>

<h1 align="center">where-bridge-app-mcp</h1>

<p align="center">
  <i>where-bridge-app-module. Provides MCP access to where-server</i>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@where-org/where-bridge-app-mcp"><img src="https://img.shields.io/npm/v/@where-org/where-bridge-app-mcp?labelColor=222&color=fff" alt="npm"></a>
  <a href="https://www.npmjs.com/package/@where-org/where-bridge-app-mcp"><img src="https://img.shields.io/node/v/@where-org/where-bridge-app-mcp?labelColor=222&color=fff" alt="Node.js"></a>
  <a href="https://github.com/where-org/where-bridge-app-mcp/blob/main/LICENSE"><img src="https://img.shields.io/npm/l/@where-org/where-bridge-app-mcp?labelColor=222&color=fff" alt="License"></a>
</p>

## Installation

```sh
npm install @where-org/where-bridge-app-mcp
```

## Configuration

Add the following to `config/bridge-app.yaml`:

- `[...]` - placeholder, replace with your value
- `${VAR:-default}` - environment variable with default value

### STDIO

```yaml
[APP_NAME]:
  app:
    module: '@where-org/where-bridge-app-mcp/stdio'
    meta:
      credential: [CREDENTIAL_NAME]
    [CREDENTIAL_NAME]:
      url: ${MCP_WHERE_SERVER_URL}
      readOnly: ${MCP_READONLY:-true}
```

### Streamable HTTP

```yaml
[APP_NAME]:
  app:
    module: '@where-org/where-bridge-app-mcp/http'
    meta:
      credential: [CREDENTIAL_NAME]
    [CREDENTIAL_NAME]:
      url: ${MCP_WHERE_SERVER_URL}
      readOnly: ${MCP_READONLY:-true}
```

### Credential

| Key | Description | Default |
|-----|-------------|---------|
| `url` | where-server URL | *(required)* |
| `readOnly` | Restrict to read-only operations | `true` |
| `port` | Port to listen on (Streamable HTTP only) | `5590` |
| `bind` | Address to listen on (Streamable HTTP only) | `127.0.0.1` |
| `origin` | Allowed `Origin`, one or an array (Streamable HTTP only). Any other is rejected with 403. Requests without `Origin` are accepted | none |

There is no authentication. With `0.0.0.0`, anyone who can reach the port can use where-server with the configured API key.

Web pages of an allowed origin can call the server from the browser (CORS). List only origins you trust. `*` is not a wildcard.

## License

MIT
