require('dotenv').config();
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
  process.env.DB_DATABASE,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT, 10) || 3306,
    dialect: 'mysql',
    dialectModule: require('mysql2'),
    pool: {
      max: parseInt(process.env.DB_CONNECTION_LIMIT, 10) || 10,
      min: 0,
      acquire: 10000,
      idle: 5000
    },
    logging: process.env.DB_LOGGING === 'true',
    define: {
      charset: 'utf8mb4',
      collate: 'utf8mb4_unicode_ci',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at'
    },
    timezone: '+00:00'
  }
);

const testConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log('✓ 数据库连接成功');
    return true;
  } catch (error) {
    console.error('✗ 数据库连接失败:', error.message);
    return false;
  }
};

module.exports = { sequelize, Sequelize, testConnection };