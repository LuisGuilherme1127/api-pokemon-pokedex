// db.js
// Arquivo responsável pela conexão com o banco de dados PostgreSQL

const { Pool } = require('pg');
require('dotenv').config();

// Configuração do pool de conexões
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // Configurações adicionais para melhor performance
  max: 20, // máximo de clientes no pool
  idleTimeoutMillis: 30000, // tempo limite para cliente inativo
  connectionTimeoutMillis: 2000, // tempo limite para conectar
});

// Event listener para capturar erros de conexão
pool.on('error', (err) => {
  console.error('Erro inesperado no cliente PostgreSQL:', err);
  process.exit(-1);
});

// Função para testar a conexão com o banco
const testConnection = async () => {
  try {
    const client = await pool.connect();
    console.log('✅ Conexão com PostgreSQL estabelecida com sucesso!');
    
    // Testar se a tabela pokemons existe
    const result = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'pokemons'
      );
    `);
    
    if (result.rows[0].exists) {
      console.log('✅ Tabela pokemons encontrada!');
    } else {
      console.log('⚠️  Tabela pokemons não encontrada. Execute o script create_table.sql');
    }
    
    client.release();
  } catch (err) {
    console.error('❌ Erro ao conectar com PostgreSQL:', err.message);
    throw err;
  }
};

// Função para fechar todas as conexões
const closePool = async () => {
  try {
    await pool.end();
    console.log('🔒 Pool de conexões PostgreSQL fechado.');
  } catch (err) {
    console.error('Erro ao fechar pool de conexões:', err);
  }
};

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool,
  testConnection,
  closePool
};
