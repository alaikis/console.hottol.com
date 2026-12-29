# HOTTOL Open SDK — JavaScript / TypeScript

零依赖 SDK，支持浏览器与 Node 18+。

```bash
node --test test/client.test.js
```

```js
import { HottolClient } from './index.js';

const client = new HottolClient({
  key: 'YOUR_KEY',
  secret: 'YOUR_SECRET',
  tenantId: '10001',
});
const res = await client.adminPost('/admin/alert/rule/list', { pageNumber: 1 });
const langs = await client.getLanguages();
```

类型声明见 `index.d.ts`。
