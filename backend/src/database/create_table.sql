-- Script SQL para criar a tabela pokemons
-- Execute este script no PostgreSQL para criar a tabela

CREATE TABLE IF NOT EXISTS pokemons (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  types JSONB NOT NULL
);

-- Criar índices para melhorar performance
CREATE INDEX IF NOT EXISTS idx_pokemons_name ON pokemons(name);
CREATE INDEX IF NOT EXISTS idx_pokemons_types ON pokemons USING GIN(types);

-- Comentários sobre a tabela
COMMENT ON TABLE pokemons IS 'Tabela para armazenar informações dos Pokémon';
COMMENT ON COLUMN pokemons.id IS 'ID único do Pokémon (correspondente ao Pokédex)';
COMMENT ON COLUMN pokemons.name IS 'Nome do Pokémon';
COMMENT ON COLUMN pokemons.types IS 'Array JSON dos tipos do Pokémon';
