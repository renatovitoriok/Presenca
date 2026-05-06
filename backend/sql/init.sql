-- Init script for PostgreSQL (use if needed)
CREATE TABLE IF NOT EXISTS pessoas (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    sexo CHAR(1) CHECK (sexo IN ('M','F')) NOT NULL,
    telefone VARCHAR(20),
    preench_ficha BOOLEAN DEFAULT FALSE,
    comprou_fantasia BOOLEAN DEFAULT FALSE,
    comprou_camiseta BOOLEAN DEFAULT FALSE,
    data_cadastro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS eventos (
    id SERIAL PRIMARY KEY,
    data_evento DATE NOT NULL,
    descricao VARCHAR(200)
);

CREATE TABLE IF NOT EXISTS frequencias (
    id SERIAL PRIMARY KEY,
    pessoa_id INT NOT NULL REFERENCES pessoas(id) ON DELETE CASCADE,
    evento_id INT NOT NULL REFERENCES eventos(id) ON DELETE CASCADE,
    presente BOOLEAN DEFAULT NULL,
    observacao TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE (pessoa_id, evento_id)
);
