<p align="right">
  <a href="https://github.com/where-org/where-bridge-app-mcp/blob/main/README.md">EN</a> | JA
</p>

<h3 align="center">where-bridge-app-mcp</h3>

<p align="center">
  <a href="https://www.npmjs.com/package/@where-org/where-bridge-app-mcp"><img src="https://img.shields.io/npm/v/@where-org/where-bridge-app-mcp?labelColor=222&color=fff" alt="npm"></a>
  <a href="https://www.npmjs.com/package/@where-org/where-bridge-app-mcp"><img src="https://img.shields.io/node/v/@where-org/where-bridge-app-mcp?labelColor=222&color=fff" alt="Node.js"></a>
  <a href="https://github.com/where-org/where-bridge-app-mcp/blob/main/LICENSE"><img src="https://img.shields.io/npm/l/@where-org/where-bridge-app-mcp?labelColor=222&color=fff" alt="License"></a>
</p>

<hr>

<p align="center">
  <b>where-bridge-app-mcp</b> <i>where-bridge-app-module. Provides MCP access to where-server</i>
</p>

## インストール

```sh
npm install @where-org/where-bridge-app-mcp
```

## 設定

`config/bridge-app.yaml` に次を書きます。

- `[...]` - プレースホルダー。値に置き換えます
- `${VAR:-default}` - 環境変数。無いときは既定値になります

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

| キー | 説明 | 既定 |
|-----|-------------|---------|
| `url` | where-server の URL | *(必須)* |
| `readOnly` | 読み取りだけに制限する | `true` |
| `port` | 待ち受けるポート（Streamable HTTP だけ） | `5590` |

## ライセンス

MIT
