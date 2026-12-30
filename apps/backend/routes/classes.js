const express = require('express');
const mongoose = require('mongoose');

const router = express.Router();

// @route   GET /api/classes
// @desc    Buscar todas as classes de personagem
// @access  Public
router.get('/', async (req, res) => {
  try {
    // Conectar ao banco 'person' especificamente
    const personDb = mongoose.connection.useDb('person');
    const ClassCollection = personDb.collection('class');
    
    const classes = await ClassCollection.find({}).sort({ id: 1 }).toArray();
    
    res.json({
      success: true,
      data: classes,
      count: classes.length
    });
  } catch (error) {
    console.error('Erro ao buscar classes:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Algo deu errado'
    });
  }
});

// @route   GET /api/classes/:id
// @desc    Buscar uma classe específica por ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Conectar ao banco 'person' especificamente
    const personDb = mongoose.connection.useDb('person');
    const ClassCollection = personDb.collection('class');
    
    const characterClass = await ClassCollection.findOne({ id: parseInt(id) });
    
    if (!characterClass) {
      return res.status(404).json({
        success: false,
        message: 'Classe não encontrada'
      });
    }
    
    res.json({
      success: true,
      data: characterClass
    });
  } catch (error) {
    console.error('Erro ao buscar classe:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Algo deu errado'
    });
  }
});

module.exports = router;
