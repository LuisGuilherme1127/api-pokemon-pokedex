// pokemon.js
// Arquivo responsável pelas rotas da API de Pokémon

const express = require('express');
const router = express.Router();
const db = require('../db');

/**
 * @swagger
 * /api/pokemons:
 *   get:
 *     summary: Lista todos os pokémons
 *     description: Retorna uma lista com todos os pokémons cadastrados no banco de dados
 *     tags: [Pokémons]
 *     responses:
 *       200:
 *         description: Lista de pokémons retornada com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 count:
 *                   type: integer
 *                   example: 151
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Pokemon'
 *       500:
 *         description: Erro interno do servidor
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Erro interno do servidor ao buscar pokémons"
 */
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

/**
 * @swagger
 * /api/pokemons/{id}:
 *   get:
 *     summary: Busca um pokémon por ID
 *     description: Retorna os dados de um pokémon específico baseado no seu ID
 *     tags: [Pokémons]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID único do pokémon
 *         example: 1
 *     responses:
 *       200:
 *         description: Pokémon encontrado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Pokemon'
 *       400:
 *         description: ID inválido
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "ID inválido"
 *       404:
 *         description: Pokémon não encontrado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Pokémon não encontrado"
 *       500:
 *         description: Erro interno do servidor
 */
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

/**
 * @swagger
 * /api/pokemons/search/{name}:
 *   get:
 *     summary: Busca pokémons por nome
 *     description: Retorna pokémons que contenham o termo pesquisado no nome (busca parcial, case-insensitive)
 *     tags: [Pokémons]
 *     parameters:
 *       - in: path
 *         name: name
 *         required: true
 *         schema:
 *           type: string
 *         description: Nome ou parte do nome do pokémon para buscar
 *         example: "pika"
 *     responses:
 *       200:
 *         description: Pokémons encontrados com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 count:
 *                   type: integer
 *                   example: 1
 *                 searchTerm:
 *                   type: string
 *                   example: "pika"
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Pokemon'
 *       400:
 *         description: Nome inválido (menos de 2 caracteres)
 *       500:
 *         description: Erro interno do servidor
 */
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

/**
 * @swagger
 * /api/pokemons/type/{type}:
 *   get:
 *     summary: Busca pokémons por tipo
 *     description: Retorna todos os pokémons que possuem o tipo especificado
 *     tags: [Pokémons]
 *     parameters:
 *       - in: path
 *         name: type
 *         required: true
 *         schema:
 *           type: string
 *         description: Tipo do pokémon para buscar
 *         example: "Electric"
 *     responses:
 *       200:
 *         description: Pokémons do tipo especificado encontrados com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 count:
 *                   type: integer
 *                   example: 9
 *                 type:
 *                   type: string
 *                   example: "Electric"
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Pokemon'
 *       400:
 *         description: Tipo inválido (menos de 2 caracteres)
 *       500:
 *         description: Erro interno do servidor
 */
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
