const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false
    }
});

function formatarSql(sql) {
    let index = 0;
    return sql.replace(/\?/g, () => `$${++index}`);
}

const db = {
    run(sql, params = [], callback) {
        if (typeof params === 'function') {
            callback = params;
            params = [];
        }
        let pgSql = formatarSql(sql);
        const isInsert = /^\s*INSERT\s+INTO/i.test(pgSql) && !/RETURNING/i.test(pgSql);
        if (isInsert) {
            pgSql += ' RETURNING id';
        }

        pool.query(pgSql, params)
            .then((result) => {
                const lastID = isInsert && result.rows[0] ? result.rows[0].id : null;
                if (callback) callback.call({ lastID }, null);
            })
            .catch((err) => {
                if (callback) callback(err);
            });
    },

    all(sql, params = [], callback) {
        if (typeof params === 'function') {
            callback = params;
            params = [];
        }
        const pgSql = formatarSql(sql);

        pool.query(pgSql, params)
            .then((result) => {
                if (callback) callback(null, result.rows);
            })
            .catch((err) => {
                if (callback) callback(err);
            });
    },

    get(sql, params = [], callback) {
        this.all(sql, params, (err, rows) => {
            if (callback) callback(err, rows ? rows[0] : undefined);
        });
    }
};

module.exports = db;