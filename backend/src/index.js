// index.js
// Arquivo principal do servidor Express para a API Pokémon

const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Importar as rotas
const pokemonRoutes = require('./routes/pokemon');

// Importar configuração do banco
const { testConnection } = require('./db');

// Criar instância do Express
const app = express();

// Middlewares globais
app.use(cors()); // Permite requisições de qualquer origem
app.use(express.json()); // Permite parsing de JSON no body das requisições
app.use(express.urlencoded({ extended: true })); // Permite parsing de URL-encoded

// Middleware de logging personalizado
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.path} - IP: ${req.ip}`);
  next();
});

// Rota de health check
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'API Pokémon está funcionando!',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Rota raiz com informações da API
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Bem-vindo à API Pokémon!',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      pokemons: {
        list: 'GET /api/pokemons',
        byId: 'GET /api/pokemons/:id',
        search: 'GET /api/pokemons/search/:name',
        byType: 'GET /api/pokemons/type/:type'
      }
    },
    documentation: 'Consulte a documentação para mais detalhes'
  });
});

// Registrar as rotas da API
app.use('/api/pokemons', pokemonRoutes);

// Middleware para rotas não encontradas (404)
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Rota não encontrada',
    message: `A rota ${req.method} ${req.originalUrl} não existe`,
    availableRoutes: [
      'GET /',
      'GET /health',
      'GET /api/pokemons',
      'GET /api/pokemons/:id',
      'GET /api/pokemons/search/:name',
      'GET /api/pokemons/type/:type'
    ]
  });
});

// Middleware global de tratamento de erros
app.use((err, req, res, next) => {
  console.error('❌ Erro não tratado:', err);
  
  res.status(err.status || 500).json({
    success: false,
    error: 'Erro interno do servidor',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Algo deu errado!',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// Configuração da porta
const port = process.env.PORT || 4000;

// Função para inicializar o servidor
const startServer = async () => {
  try {
    // Testar conexão com o banco de dados
    console.log('🔌 Testando conexão com o banco de dados...');
    await testConnection();
    
    // Iniciar o servidor
    app.listen(port, () => {
      console.log('\n🚀 ===========================================');
      console.log(`🎮 API Pokémon rodando em http://localhost:${port}`);
      console.log('🚀 ===========================================');
      console.log('\n📋 Endpoints disponíveis:');
      console.log(`   • GET  http://localhost:${port}/`);
      console.log(`   • GET  http://localhost:${port}/health`);
      console.log(`   • GET  http://localhost:${port}/api/pokemons`);
      console.log(`   • GET  http://localhost:${port}/api/pokemons/:id`);
      console.log(`   • GET  http://localhost:${port}/api/pokemons/search/:name`);
      console.log(`   • GET  http://localhost:${port}/api/pokemons/type/:type`);
      console.log('\n💡 Use Ctrl+C para parar o servidor');
      console.log('===========================================\n');
      // SWAGGER
    });
    
  } catch (error) {
    console.error('❌ Erro ao inicializar o servidor:', error);
    process.exit(1);
  }
};

// Tratamento de sinais para encerramento graceful
process.on('SIGINT', () => {
  console.log('\n🛑 Recebido SIGINT. Encerrando servidor...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Recebido SIGTERM. Encerrando servidor...');
  process.exit(0);
});

// Inicializar o servidor
startServer();
