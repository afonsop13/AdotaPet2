-- ============================================================
-- schema.sql
--
-- Script de criacao da tabela "animais" do sistema AdotaPet.
-- Deve ser executado uma unica vez no banco PostgreSQL (Neon),
-- atraves do SQL Editor do Neon Console ou de um cliente psql.
-- ============================================================

CREATE TABLE IF NOT EXISTS animais (
    id SERIAL PRIMARY KEY,

    nome VARCHAR(100) NOT NULL,
    especie VARCHAR(50) NOT NULL,
    raca VARCHAR(80),

    sexo VARCHAR(10) NOT NULL
        CHECK (sexo IN ('Macho', 'Femea')),

    fase_vida VARCHAR(20) NOT NULL
        CHECK (fase_vida IN ('Filhote', 'Adulto', 'Idoso')),

    cor VARCHAR(50),

    castrado BOOLEAN NOT NULL,
    vacinado BOOLEAN NOT NULL,

    contato VARCHAR(120) NOT NULL,
    foto TEXT,

    status VARCHAR(30) NOT NULL
        CHECK (status IN ('Disponivel', 'Em processo', 'Adotado')),

    -- Registra automaticamente quando o animal foi cadastrado, util para
    -- ordenar a listagem pelos mais recentes e para fins de auditoria.
    criado_em TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Indice sobre "especie" e "status", pois sao os filtros mais usados na
-- tela de listagem (ver rota GET /animais em app.py). Isso acelera
-- consultas filtradas conforme a base de dados crescer.
CREATE INDEX IF NOT EXISTS idx_animais_especie ON animais (especie);
CREATE INDEX IF NOT EXISTS idx_animais_status ON animais (status);
