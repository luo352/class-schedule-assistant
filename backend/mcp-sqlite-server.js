const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const DB_PATH = path.join(__dirname, 'data', 'app.db');

const db = new Database(DB_PATH);

db.pragma('journal_mode = WAL');

const query = (args) => {
  const { query: sql, params = [] } = args;
  try {
    const stmt = db.prepare(sql);
    const result = stmt.all(...params);
    return { success: true, data: result };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

const execute = (args) => {
  const { query: sql, params = [] } = args;
  try {
    const stmt = db.prepare(sql);
    const info = stmt.run(...params);
    return { success: true, changes: info.changes, lastInsertRowid: info.lastInsertRowid };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

const tableInfo = (args) => {
  const { tableName } = args;
  try {
    const result = db.prepare(`PRAGMA table_info(${tableName})`).all();
    return { success: true, data: result };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

const createTable = (args) => {
  const { tableName, columns } = args;
  try {
    const columnDefs = columns.map(col => {
      let def = `${col.name} ${col.type}`;
      if (col.constraints) {
        def += ` ${col.constraints}`;
      }
      return def;
    }).join(', ');

    const sql = `CREATE TABLE IF NOT EXISTS ${tableName} (${columnDefs})`;
    db.exec(sql);
    return { success: true, message: `Table '${tableName}' created successfully` };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

const tools = {
  query,
  execute,
  table_info: tableInfo,
  create_table: createTable
};

const handleRequest = (input) => {
  try {
    const request = JSON.parse(input);
    const { tool, arguments: args } = request;
    
    if (tools[tool]) {
      const result = tools[tool](args);
      return JSON.stringify({ result });
    } else {
      return JSON.stringify({ error: `Tool '${tool}' not found` });
    }
  } catch (error) {
    return JSON.stringify({ error: error.message });
  }
};

const server = require('net').createServer((socket) => {
  console.log('SQLite MCP Server connection established');
  
  socket.on('data', (data) => {
    const input = data.toString().trim();
    if (input === 'PING') {
      socket.write('PONG\n');
      return;
    }
    
    const response = handleRequest(input);
    socket.write(response + '\n');
  });
  
  socket.on('end', () => {
    console.log('SQLite MCP Server connection closed');
  });
  
  socket.on('error', (error) => {
    console.error('SQLite MCP Server error:', error.message);
  });
});

const PORT = process.env.MCP_SQLITE_PORT || 5175;

server.listen(PORT, () => {
  console.log(`SQLite MCP Server running on port ${PORT}`);
  console.log(`Database file: ${DB_PATH}`);
});

process.on('SIGINT', () => {
  db.close();
  server.close();
  process.exit(0);
});