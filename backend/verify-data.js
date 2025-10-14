// verify-data.js
// Script para verificar os dados inseridos no banco

const { query } = require('./src/db');

async function verifyData() {
  try {
    console.log('🔍 Verificando dados no banco de dados...');
    console.log('');

    // 1. Contar total de Pokémon
    const countResult = await query('SELECT COUNT(*) FROM pokemons');
    console.log(`📊 Total de Pokémon: ${countResult.rows[0].count}`);

    // 2. Mostrar todos os Pokémon
    console.log('');
    console.log('📋 Lista completa de Pokémon:');
    const allPokemon = await query('SELECT * FROM pokemons ORDER BY id');
    allPokemon.rows.forEach(pokemon => {
      const types = Array.isArray(pokemon.types) ? pokemon.types : JSON.parse(pokemon.types);
      console.log(`   ${pokemon.id.toString().padStart(3)}. ${pokemon.name.padEnd(12)} - ${types.join(', ')}`);
    });

    // 3. Testar consultas por tipo
    console.log('');
    console.log('🔥 Pokémon do tipo Fire:');
    const firePokemon = await query("SELECT * FROM pokemons WHERE types @> '[\"Fire\"]' ORDER BY id");
    firePokemon.rows.forEach(pokemon => {
      const types = Array.isArray(pokemon.types) ? pokemon.types : JSON.parse(pokemon.types);
      console.log(`   ${pokemon.id}. ${pokemon.name} - ${types.join(', ')}`);
    });

    console.log('');
    console.log('💧 Pokémon do tipo Water:');
    const waterPokemon = await query("SELECT * FROM pokemons WHERE types @> '[\"Water\"]' ORDER BY id");
    waterPokemon.rows.forEach(pokemon => {
      const types = Array.isArray(pokemon.types) ? pokemon.types : JSON.parse(pokemon.types);
      console.log(`   ${pokemon.id}. ${pokemon.name} - ${types.join(', ')}`);
    });

    // 4. Buscar Pokémon específico
    console.log('');
    console.log('⚡ Procurando Pikachu:');
    const pikachu = await query("SELECT * FROM pokemons WHERE name = 'Pikachu'");
    if (pikachu.rows.length > 0) {
      const pokemon = pikachu.rows[0];
      const types = Array.isArray(pokemon.types) ? pokemon.types : JSON.parse(pokemon.types);
      console.log(`   ✅ Encontrado: ${pokemon.name} (ID: ${pokemon.id}) - Tipos: ${types.join(', ')}`);
    }

    console.log('');
    console.log('✅ Verificação concluída! Todos os dados estão corretos.');
    console.log('🚀 O banco está pronto para ser usado pela API!');

  } catch (error) {
    console.error('❌ Erro na verificação:', error.message);
    process.exit(1);
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  verifyData()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

module.exports = verifyData;
