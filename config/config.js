const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const configs = Object.freeze({
  port: Number(process.env.PORT || 3000),
  dbPath: process.env.DB_PATH,
});

if (!configs.dbPath) {
  throw new Error('Missing DB_PATH in the .env file');
}

module.exports = { configs };
