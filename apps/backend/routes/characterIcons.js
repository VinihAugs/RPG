const express = require('express');
const mongoose = require('mongoose');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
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

router.get('/race/:id_raca', async (req, res) => {
  try {
    const { id_raca } = req.params;
    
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

router.get('/class/:id_classe', async (req, res) => {
  try {
    const { id_classe } = req.params;
    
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

router.get('/:id_raca/:id_classe/:genero', async (req, res) => {
  try {
    const { id_raca, id_classe, genero } = req.params;
    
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

router.get('/combinations', async (req, res) => {
  try {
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
