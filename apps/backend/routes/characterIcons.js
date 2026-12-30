const express = require('express');
const mongoose = require('mongoose');

const router = express.Router();

// @route   GET /api/character-icons
// @desc    Buscar todos os ícones de personagem
// @access  Public
router.get('/', async (req, res) => {
  try {
    // Conectar ao banco 'person' especificamente
    const personDb = mongoose.connection.useDb('person');
    const CharacterIconsCollection = personDb.collection('character_icons');
    
    const icons = await CharacterIconsCollection.find({}).sort({ id_raca: 1, id_classe: 1 }).toArray();
    
    res.json({
      success: true,
      data: icons,
      count: icons.length
    });
  } catch (error) {
    console.error('Erro ao buscar ícones de personagem:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Algo deu errado'
    });
  }
});

// @route   GET /api/character-icons/race/:id_raca
// @desc    Buscar ícones por raça
// @access  Public
router.get('/race/:id_raca', async (req, res) => {
  try {
    const { id_raca } = req.params;
    
    // Conectar ao banco 'person' especificamente
    const personDb = mongoose.connection.useDb('person');
    const CharacterIconsCollection = personDb.collection('character_icons');
    
    const icons = await CharacterIconsCollection.find({ id_raca: parseInt(id_raca) }).sort({ id_classe: 1 }).toArray();
    
    res.json({
      success: true,
      data: icons,
      count: icons.length
    });
  } catch (error) {
    console.error('Erro ao buscar ícones por raça:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Algo deu errado'
    });
  }
});

// @route   GET /api/character-icons/class/:id_classe
// @desc    Buscar ícones por classe
// @access  Public
router.get('/class/:id_classe', async (req, res) => {
  try {
    const { id_classe } = req.params;
    
    // Conectar ao banco 'person' especificamente
    const personDb = mongoose.connection.useDb('person');
    const CharacterIconsCollection = personDb.collection('character_icons');
    
    const icons = await CharacterIconsCollection.find({ id_classe: parseInt(id_classe) }).sort({ id_raca: 1 }).toArray();
    
    res.json({
      success: true,
      data: icons,
      count: icons.length
    });
  } catch (error) {
    console.error('Erro ao buscar ícones por classe:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Algo deu errado'
    });
  }
});

// @route   GET /api/character-icons/:id_raca/:id_classe/:genero
// @desc    Buscar ícone específico por raça, classe e gênero
// @access  Public
router.get('/:id_raca/:id_classe/:genero', async (req, res) => {
  try {
    const { id_raca, id_classe, genero } = req.params;
    
    // Conectar ao banco 'person' especificamente
    const personDb = mongoose.connection.useDb('person');
    const CharacterIconsCollection = personDb.collection('character_icons');
    
    const icon = await CharacterIconsCollection.findOne({
      id_raca: parseInt(id_raca),
      id_classe: parseInt(id_classe),
      genero: genero
    });
    
    if (!icon) {
      return res.status(404).json({
        success: false,
        message: 'Ícone não encontrado'
      });
    }
    
    res.json({
      success: true,
      data: icon
    });
  } catch (error) {
    console.error('Erro ao buscar ícone específico:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Algo deu errado'
    });
  }
});

// @route   GET /api/character-icons/combinations
// @desc    Buscar todas as combinações únicas de raça/classe
// @access  Public
router.get('/combinations', async (req, res) => {
  try {
    // Conectar ao banco 'person' especificamente
    const personDb = mongoose.connection.useDb('person');
    const CharacterIconsCollection = personDb.collection('character_icons');
    
    const combinations = await CharacterIconsCollection.aggregate([
      {
        $group: {
          _id: {
            id_raca: "$id_raca",
            id_classe: "$id_classe"
          },
          generos: { $addToSet: "$genero" },
          total: { $sum: 1 }
        }
      },
      {
        $sort: { "_id.id_raca": 1, "_id.id_classe": 1 }
      }
    ]).toArray();
    
    res.json({
      success: true,
      data: combinations,
      count: combinations.length
    });
  } catch (error) {
    console.error('Erro ao buscar combinações:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Algo deu errado'
    });
  }
});

module.exports = router;
