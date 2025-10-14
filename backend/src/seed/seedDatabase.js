// seedDatabase.js
// Script para popular o banco de dados com os dados dos Pokémon

const fs = require('fs');
const path = require('path');
const { query } = require('../db');

const seedDatabase = async () => {
  try {
    console.log('🌱 Iniciando seed do banco de dados...');
    
    // Ler o arquivo JSON com os dados dos Pokémon
    const pokemonsPath = path.join(__dirname, 'pokemons.json');
    const pokemonsData = JSON.parse(fs.readFileSync(pokemonsPath, 'utf8'));
    
    console.log(`📊 Encontrados ${pokemonsData.length} Pokémon para inserir`);
    
    // Limpar tabela existente (opcional - descomente se necessário)
    // await query('DELETE FROM pokemons');
    // console.log('🗑️  Tabela limpa');
    
    // Inserir cada Pokémon no banco
    for (const pokemon of pokemonsData) {
      try {
        await query(
          'INSERT INTO pokemons (id, name, types) VALUES ($1, $2, $3) ON CONFLICT (id) DO NOTHING',
          [pokemon.id, pokemon.name, JSON.stringify(pokemon.types)]
        );
        console.log(`✅ ${pokemon.name} inserido com sucesso`);
      } catch (error) {
        if (error.code === '23505') { // Código de violação de chave única
          console.log(`⚠️  ${pokemon.name} já existe no banco (pulando)`);
        } else {
          throw error;
        }
      }
    }
    
    // Verificar quantos Pokémon foram inseridos
    const result = await query('SELECT COUNT(*) FROM pokemons');
    console.log(`🎉 Seed concluído! Total de Pokémon no banco: ${result.rows[0].count}`);
    
  } catch (error) {
    console.error('❌ Erro durante o seed:', error.message);
    throw error;
  }
};

// Executar o seed se o script for chamado diretamente
if (require.main === module) {
  seedDatabase()
    .then(() => {
      console.log('✅ Script de seed executado com sucesso!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Erro ao executar seed:', error);
      process.exit(1);
    });
}

module.exports = seedDatabase;
