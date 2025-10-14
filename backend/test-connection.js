// test-connection.js
// Script para testar a conexão com o banco de dados

const { testConnection } = require('./src/db');

console.log('🔍 Testando conexão com PostgreSQL...');
console.log('');

testConnection()
  .then(() => {
    console.log('');
    console.log('✅ Teste de conexão concluído com sucesso!');
    console.log('🎯 Agora você pode executar o seed do banco.');
    process.exit(0);
  })
  .catch((error) => {
    console.log('');
    console.error('❌ Falha na conexão:');
    console.error('📋 Verifique:');
    console.error('   1. Se o PostgreSQL está rodando');
    console.error('   2. Se o arquivo .env tem a senha correta');
    console.error('   3. Se o banco pokedex_db foi criado');
    console.error('');
    console.error('💡 Dica: A string de conexão deve ser:');
    console.error('   DATABASE_URL=postgres://postgres:SUA_SENHA@localhost:5432/pokedex_db');
    process.exit(1);
  });
