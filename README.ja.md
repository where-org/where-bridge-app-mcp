<p align="right">
  <a href="https://github.com/where-org/where-bridge-app-mcp/blob/main/README.md">EN</a> | JA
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
| `bind` | 待ち受けるアドレス（Streamable HTTP だけ） | `127.0.0.1` |
| `origin` | 許す `Origin`。1 つか配列（Streamable HTTP だけ）。ほかは 403 で断る。`Origin` が無いときは受け入れる | なし |

認証はありません。`0.0.0.0` にすると、ポートに届く人は誰でも、設定した API キーで where-server を使えます。

許した origin の Web ページは、ブラウザからサーバーを呼べます（CORS）。信頼する origin だけを書きます。`*` はワイルドカードになりません。

## ライセンス

MIT
