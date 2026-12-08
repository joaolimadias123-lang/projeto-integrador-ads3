CREATE TABLE IF NOT EXISTS animais (
    id SERIAL PRIMARY KEY,
    nome TEXT NOT NULL,
    especie TEXT NOT NULL,
    raca TEXT,
    idade INTEGER,
    nome_tutor TEXT NOT NULL,
    telefone_tutor TEXT
);

CREATE TABLE IF NOT EXISTS servicos (
    id SERIAL PRIMARY KEY,
    animal_id INTEGER NOT NULL REFERENCES animais(id) ON DELETE CASCADE,
    tipo_servico TEXT NOT NULL,
    descricao TEXT NOT NULL,
    valor NUMERIC(10, 2),
    data_servico TEXT NOT NULL
);