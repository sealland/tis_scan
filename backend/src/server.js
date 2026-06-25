require('dotenv').config();
const app = require('./app');
const { closePools } = require('./config/database');
const { DEFAULT_PORT } = require('./config/constants');

// Port คงที่ 5057 — ต้องตรงกับ IIS reverse proxy (ไม่อ่านจาก .env)
const port = DEFAULT_PORT;
const host = process.env.HOST || '127.0.0.1';

if (process.env.PORT && parseInt(process.env.PORT, 10) !== DEFAULT_PORT) {
  console.warn(
    `Note: PORT=${process.env.PORT} in .env is ignored — API uses fixed port ${DEFAULT_PORT}`,
  );
}

const server = app.listen(port, host, () => {
  console.log(`QR Inspection API listening on http://${host}:${port}`);
});

async function shutdown() {
  console.log('Shutting down...');
  server.close();
  await closePools();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
