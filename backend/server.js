const path = require('path');
const express = require('express');
const cors = require('cors');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

app.post('/animais', (req, res) => {
    const { nome, especie, raca, idade, nome_tutor, telefone_tutor } = req.body;
    if (!nome || !especie || !nome_tutor) {
        return res.status(400).json({ erro: 'Nome do animal, espécie e nome do tutor são obrigatórios.' });
    }
    const sql = `INSERT INTO animais (nome, especie, raca, idade, nome_tutor, telefone_tutor) VALUES (?, ?, ?, ?, ?, ?)`;
    db.run(sql, [nome, especie, raca, idade, nome_tutor, telefone_tutor], function (err) {
        if (err) return res.status(500).json({ erro: err.message });
        res.status(201).json({ id: this.lastID, mensagem: 'Animal cadastrado com sucesso!' });
    });
});

app.get('/animais', (req, res) => {
    db.all(`SELECT * FROM animais ORDER BY nome ASC`, [], (err, rows) => {
        if (err) return res.status(500).json({ erro: err.message });
        res.json(rows);
    });
});

app.post('/servicos', (req, res) => {
    const { animal_id, tipo_servico, descricao, valor, data_servico } = req.body;
    if (!animal_id || !tipo_servico || !descricao || !data_servico) {
        return res.status(400).json({ erro: 'Preencha todos os campos obrigatórios do serviço.' });
    }
    const sql = `INSERT INTO servicos (animal_id, tipo_servico, descricao, valor, data_servico) VALUES (?, ?, ?, ?, ?)`;
    db.run(sql, [animal_id, tipo_servico, descricao, valor, data_servico], function (err) {
        if (err) return res.status(500).json({ erro: err.message });
        res.status(201).json({ id: this.lastID, mensagem: 'Serviço registrado com sucesso!' });
    });
});

app.get('/animais/:id/historico', (req, res) => {
    const { id } = req.params;
    db.all(`SELECT * FROM servicos WHERE animal_id = ? ORDER BY data_servico DESC`, [id], (err, rows) => {
        if (err) return res.status(500).json({ erro: err.message });
        res.json(rows);
    });
});

app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});