// populate-database.js
// Script simples para popular o banco com dados dos Pokémon

const fs = require('fs');
const path = require('path');
const { query } = require('./src/db');

async function populateDatabase() {
  try {
    console.log('🌱 Iniciando população do banco de dados...');
    console.log('');

    // 1. Testar conexão primeiro
    console.log('🔍 Testando conexão...');
    const client = await require('./src/db').pool.connect();
    console.log('✅ Conexão estabelecida!');
    client.release();

    // 2. Ler arquivo JSON
    console.log('📖 Lendo arquivo pokemons.json...');
    const pokemonsPath = path.join(__dirname, 'src', 'seed', 'pokemons.json');
    const pokemonsData = JSON.parse(fs.readFileSync(pokemonsPath, 'utf8'));
    console.log(`📊 Encontrados ${pokemonsData.length} Pokémon`);

    // 3. Limpar tabela (opcional)
    console.log('🗑️  Limpando tabela existente...');
    await query('DELETE FROM pokemons');
    console.log('✅ Tabela limpa');

    // 4. Inserir dados
    console.log('💾 Inserindo Pokémon no banco...');
    console.log('');
    
    for (const pokemon of pokemonsData) {
      await query(
        'INSERT INTO pokemons (id, name, types) VALUES ($1, $2, $3)',
        [pokemon.id, pokemon.name, JSON.stringify(pokemon.types)]
      );
      console.log(`✅ ${pokemon.name} (ID: ${pokemon.id}) - Tipos: ${pokemon.types.join(', ')}`);
    }

    // 5. Verificar resultado
    console.log('');
    console.log('🔍 Verificando dados inseridos...');
    const result = await query('SELECT COUNT(*) FROM pokemons');
    console.log(`📊 Total de Pokémon no banco: ${result.rows[0].count}`);

    // 6. Mostrar alguns exemplos
    const examples = await query('SELECT * FROM pokemons ORDER BY id LIMIT 5');
    console.log('');
    console.log('📋 Exemplos de dados inseridos:');
    examples.rows.forEach(pokemon => {
      const types = Array.isArray(pokemon.types) ? pokemon.types : JSON.parse(pokemon.types);
      console.log(`   ${pokemon.id}. ${pokemon.name} - ${types.join(', ')}`);
    });

    console.log('');
    console.log('🎉 Banco populado com sucesso!');
    console.log('🚀 Agora você pode usar a API para consultar os Pokémon.');

  } catch (error) {
    console.error('');
    console.error('❌ Erro ao popular banco:', error.message);
    console.error('');
    console.error('📋 Possíveis soluções:');
    console.error('   1. Verifique se o arquivo .env está correto');
    console.error('   2. Execute primeiro: node test-connection.js');
    console.error('   3. Verifique se a tabela pokemons foi criada');
    process.exit(1);
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  populateDatabase()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

module.exports = populateDatabase;
