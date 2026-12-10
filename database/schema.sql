CREATE TABLE IF NOT EXISTS animais (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    especie VARCHAR(50) NOT NULL,
    raca VARCHAR(100),
    idade INTEGER,
    nome_tutor VARCHAR(100) NOT NULL,
    telefone_tutor VARCHAR(20)
);

CREATE TABLE IF NOT EXISTS servicos (
    id SERIAL PRIMARY KEY,
    animal_id INTEGER NOT NULL,
    tipo_servico VARCHAR(50) NOT NULL,
    descricao TEXT NOT NULL,
    valor NUMERIC(10, 2),
    data_servico DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'Realizado',
    FOREIGN KEY (animal_id) REFERENCES animais(id) ON DELETE CASCADE
);