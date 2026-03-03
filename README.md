# where-bridge-app-mcp

where-bridge module that provides MCP (Model Context Protocol) access to where-server.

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

## Credential Options

| Key | Description | Default |
|-----|-------------|---------|
| `url` | URL of the where-server-app | *(required)* |
| `readOnly` | Restrict to read-only operations | `true` |

## License

MIT
