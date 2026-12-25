import { config } from './config.js'
import { buildApp } from './app.js'
const cfg = config()
const app = buildApp(cfg)
for (const signal of ['SIGTERM', 'SIGINT']) process.once(signal, () => void app.close())
await app.listen({ host: cfg.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1', port: cfg.PORT })
