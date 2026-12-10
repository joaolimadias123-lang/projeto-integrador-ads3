const path = require('path');
const express = require('express');
const cors = require('cors');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// 1. Cadastrar novo animal e tutor
app.post('/animais', (req, res) => {
    const { nome, especie, raca, idade, nome_tutor, telefone_tutor } = req.body;
    if (!nome || !especie || !nome_tutor) {
        return res.status(400).json({ erro: 'Nome do animal, espécie e nome do tutor são obrigatórios.' });
    }
    const sql = `INSERT INTO animais (nome, especie, raca, idade, nome_tutor, telefone_tutor) VALUES (?, ?, ?, ?, ?, ?)`;
    db.run(sql, [nome, especie, raca, idade || null, nome_tutor, telefone_tutor], function (err) {
        if (err) return res.status(500).json({ erro: err.message });
        res.status(201).json({ id: this.lastID, mensagem: 'Animal e tutor cadastrados com sucesso!' });
    });
});

// 2. Listar todos os animais e tutores
app.get('/animais', (req, res) => {
    db.all(`SELECT * FROM animais ORDER BY nome ASC`, [], (err, rows) => {
        if (err) return res.status(500).json({ erro: err.message });
        res.json(rows);
    });
});

// 3. Atualizar dados do animal e contato do tutor (Gestão de Tutores)
app.put('/animais/:id', (req, res) => {
    const { id } = req.params;
    const { nome, especie, raca, idade, nome_tutor, telefone_tutor } = req.body;
    if (!nome || !especie || !nome_tutor) {
        return res.status(400).json({ erro: 'Nome do animal, espécie e nome do tutor são obrigatórios.' });
    }
    const sql = `
        UPDATE animais
        SET nome = ?, especie = ?, raca = ?, idade = ?, nome_tutor = ?, telefone_tutor = ?
        WHERE id = ?
    `;
    db.run(sql, [nome, especie, raca, idade || null, nome_tutor, telefone_tutor, id], function (err) {
        if (err) return res.status(500).json({ erro: err.message });
        res.json({ mensagem: 'Dados do paciente e tutor atualizados com sucesso!' });
    });
});

// 4. Registrar serviço realizado ou agendar procedimento futuro
app.post('/servicos', (req, res) => {
    const { animal_id, tipo_servico, descricao, valor, data_servico, status } = req.body;
    if (!animal_id || !tipo_servico || !descricao || !data_servico) {
        return res.status(400).json({ erro: 'Preencha todos os campos obrigatórios do serviço.' });
    }
    const statusFinal = status || 'Realizado';
    const sql = `INSERT INTO servicos (animal_id, tipo_servico, descricao, valor, data_servico, status) VALUES (?, ?, ?, ?, ?, ?)`;
    db.run(sql, [animal_id, tipo_servico, descricao, valor || 0, data_servico, statusFinal], function (err) {
        if (err) return res.status(500).json({ erro: err.message });
        res.status(201).json({
            id: this.lastID,
            mensagem: statusFinal === 'Agendado' ? 'Consulta agendada com sucesso!' : 'Serviço registrado com sucesso!'
        });
    });
});

// 5. Listar todos os serviços e agendamentos (com dados do animal e tutor)
app.get('/servicos', (req, res) => {
    const sql = `
        SELECT 
            s.id,
            s.animal_id,
            s.tipo_servico,
            s.descricao,
            s.valor,
            s.data_servico,
            COALESCE(s.status, 'Realizado') AS status,
            a.nome AS animal_nome,
            a.especie AS animal_especie,
            a.nome_tutor,
            a.telefone_tutor
        FROM servicos s
        INNER JOIN animais a ON s.animal_id = a.id
        ORDER BY s.data_servico DESC, s.id DESC
    `;
    db.all(sql, [], (err, rows) => {
        if (err) return res.status(500).json({ erro: err.message });
        res.json(rows);
    });
});

// 6. Atualizar status do agendamento/serviço (ex: Agendado -> Realizado)
app.patch('/servicos/:id/status', (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    const statusPermitidos = ['Agendado', 'Realizado', 'Cancelado'];
    if (!statusPermitidos.includes(status)) {
        return res.status(400).json({ erro: 'Status inválido.' });
    }
    db.run(`UPDATE servicos SET status = ? WHERE id = ?`, [status, id], function (err) {
        if (err) return res.status(500).json({ erro: err.message });
        res.json({ mensagem: `Status atualizado para ${status}!` });
    });
});

// 7. Consultar histórico por animal
app.get('/animais/:id/historico', (req, res) => {
    const { id } = req.params;
    const sql = `
        SELECT id, animal_id, tipo_servico, descricao, valor, data_servico, COALESCE(status, 'Realizado') AS status
        FROM servicos
        WHERE animal_id = ?
        ORDER BY data_servico DESC, id DESC
    `;
    db.all(sql, [id], (err, rows) => {
        if (err) return res.status(500).json({ erro: err.message });
        res.json(rows);
    });
});

app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});