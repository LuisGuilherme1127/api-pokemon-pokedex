// pokemon.js
// Arquivo responsável pelas rotas da API de Pokémon

const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/pokemons -> Lista todos os pokémons
router.get('/', async (req, res) => {
  try {
    console.log('📋 Buscando todos os pokémons...');
    const result = await db.query('SELECT id, name, types FROM pokemons ORDER BY id');
    
    console.log(`✅ Encontrados ${result.rows.length} pokémons`);
    res.json({
      success: true,
      count: result.rows.length,
      data: result.rows
    });
  } catch (err) {
    console.error('❌ Erro ao buscar pokémons:', err);
    res.status(500).json({ 
      success: false,
      error: 'Erro interno do servidor ao buscar pokémons',
      message: err.message 
    });
  }
});

// GET /api/pokemons/:id -> Busca um pokémon específico por ID
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  
  // Validação básica do ID
  if (!id || isNaN(id)) {
    return res.status(400).json({
      success: false,
      error: 'ID inválido',
      message: 'O ID deve ser um número válido'
    });
  }

  try {
    console.log(`🔍 Buscando pokémon com ID: ${id}`);
    const result = await db.query('SELECT id, name, types FROM pokemons WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      console.log(`⚠️  Pokemon com ID ${id} não encontrado`);
      return res.status(404).json({ 
        success: false,
        error: 'Pokémon não encontrado',
        message: `Nenhum pokémon encontrado com o ID ${id}`
      });
    }
    
    console.log(`✅ Pokemon encontrado: ${result.rows[0].name}`);
    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (err) {
    console.error(`❌ Erro ao buscar pokémon ID ${id}:`, err);
    res.status(500).json({ 
      success: false,
      error: 'Erro interno do servidor ao buscar pokémon',
      message: err.message 
    });
  }
});

// GET /api/pokemons/search/:name -> Busca pokémons por nome (busca parcial)
router.get('/search/:name', async (req, res) => {
  const { name } = req.params;
  
  if (!name || name.trim().length < 2) {
    return res.status(400).json({
      success: false,
      error: 'Nome inválido',
      message: 'O nome deve ter pelo menos 2 caracteres'
    });
  }

  try {
    console.log(`🔍 Buscando pokémons com nome contendo: ${name}`);
    const result = await db.query(
      'SELECT id, name, types FROM pokemons WHERE LOWER(name) LIKE LOWER($1) ORDER BY name',
      [`%${name}%`]
    );
    
    console.log(`✅ Encontrados ${result.rows.length} pokémons com "${name}"`);
    res.json({
      success: true,
      count: result.rows.length,
      searchTerm: name,
      data: result.rows
    });
  } catch (err) {
    console.error(`❌ Erro ao buscar pokémons por nome "${name}":`, err);
    res.status(500).json({ 
      success: false,
      error: 'Erro interno do servidor ao buscar pokémons',
      message: err.message 
    });
  }
});

// GET /api/pokemons/type/:type -> Busca pokémons por tipo
router.get('/type/:type', async (req, res) => {
  const { type } = req.params;
  
  if (!type || type.trim().length < 2) {
    return res.status(400).json({
      success: false,
      error: 'Tipo inválido',
      message: 'O tipo deve ter pelo menos 2 caracteres'
    });
  }

  try {
    console.log(`🔍 Buscando pokémons do tipo: ${type}`);
    const result = await db.query(
      'SELECT id, name, types FROM pokemons WHERE EXISTS (SELECT 1 FROM jsonb_array_elements_text(types) AS elem WHERE LOWER(elem) LIKE LOWER($1)) ORDER BY name',
      [`%${type}%`]
    );
    
    console.log(`✅ Encontrados ${result.rows.length} pokémons do tipo "${type}"`);
    res.json({
      success: true,
      count: result.rows.length,
      type: type,
      data: result.rows
    });
  } catch (err) {
    console.error(`❌ Erro ao buscar pokémons do tipo "${type}":`, err);
    res.status(500).json({ 
      success: false,
      error: 'Erro interno do servidor ao buscar pokémons',
      message: err.message 
    });
  }
});

module.exports = router;
