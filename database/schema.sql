CREATE TABLE IF NOT EXISTS animais (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    especie TEXT NOT NULL,
    raca TEXT,
    idade INTEGER,
    nome_tutor TEXT NOT NULL,
    telefone_tutor TEXT
);

CREATE TABLE IF NOT EXISTS servicos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    animal_id INTEGER NOT NULL,
    tipo_servico TEXT NOT NULL,
    descricao TEXT NOT NULL,
    valor REAL,
    data_servico TEXT NOT NULL,
    FOREIGN KEY (animal_id) REFERENCES animais(id)
);