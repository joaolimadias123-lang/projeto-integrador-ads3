const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const dbPath = path.resolve(__dirname, '../database/clinica.db');
const schemaPath = path.resolve(__dirname, '../database/schema.sql');

let sqlDb = null;

function salvarArquivo() {
    if (!sqlDb) return;
    const data = sqlDb.export();
    fs.writeFileSync(dbPath, Buffer.from(data));
}

const pronto = initSqlJs().then((SQL) => {
    if (fs.existsSync(dbPath)) {
        const fileBuffer = fs.readFileSync(dbPath);
        sqlDb = new SQL.Database(fileBuffer);
    } else {
        sqlDb = new SQL.Database();
    }

    if (fs.existsSync(schemaPath)) {
        const schema = fs.readFileSync(schemaPath, 'utf8');
        sqlDb.run(schema);
        salvarArquivo();
    }
    console.log('Conectado ao banco de dados SQLite.');
}).catch((err) => {
    console.error('Erro ao inicializar SQLite:', err);
});

const db = {
    run(sql, params = [], callback) {
        if (typeof params === 'function') {
            callback = params;
            params = [];
        }
        pronto.then(() => {
            try {
                sqlDb.run(sql, params);
                const res = sqlDb.exec('SELECT last_insert_rowid() AS id');
                const lastID = res.length > 0 ? res[0].values[0][0] : null;
                salvarArquivo();
                if (callback) callback.call({ lastID }, null);
            } catch (err) {
                if (callback) callback(err);
            }
        });
    },
    all(sql, params = [], callback) {
        if (typeof params === 'function') {
            callback = params;
            params = [];
        }
        pronto.then(() => {
            try {
                const stmt = sqlDb.prepare(sql);
                stmt.bind(params);
                const rows = [];
                while (stmt.step()) {
                    rows.push(stmt.getAsObject());
                }
                stmt.free();
                if (callback) callback(null, rows);
            } catch (err) {
                if (callback) callback(err);
            }
        });
    },
    get(sql, params = [], callback) {
        this.all(sql, params, (err, rows) => {
            if (callback) callback(err, rows ? rows[0] : undefined);
        });
    }
};

module.exports = db;