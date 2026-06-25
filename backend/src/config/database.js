require('dotenv').config();
const sql = require('mssql');

function buildConfig(prefix) {
  return {
    server: process.env[`${prefix}_SERVER`],
    port: parseInt(process.env[`${prefix}_PORT`] || '1433', 10),
    database: process.env[`${prefix}_DATABASE`],
    user: process.env[`${prefix}_USER`],
    password: process.env[`${prefix}_PASSWORD`],
    options: {
      encrypt: process.env[`${prefix}_ENCRYPT`] === 'true',
      trustServerCertificate: process.env[`${prefix}_TRUST_SERVER_CERTIFICATE`] !== 'false',
    },
    pool: {
      max: 10,
      min: 0,
      idleTimeoutMillis: 30000,
    },
  };
}

let hrPool = null;
let appPool = null;

async function getHrPool() {
  if (!hrPool) {
    hrPool = await new sql.ConnectionPool(buildConfig('HR_DB')).connect();
  }
  return hrPool;
}

async function getAppPool() {
  if (!appPool) {
    appPool = await new sql.ConnectionPool(buildConfig('APP_DB')).connect();
  }
  return appPool;
}

async function closePools() {
  if (hrPool) {
    await hrPool.close();
    hrPool = null;
  }
  if (appPool) {
    await appPool.close();
    appPool = null;
  }
}

module.exports = {
  sql,
  getHrPool,
  getAppPool,
  closePools,
};
