const express = require('express');
const mongoose = require('mongoose');

const router = express.Router();

// @route   GET /api/backgrounds
// @desc    Buscar todos os antecedentes
// @access  Public
router.get('/', async (req, res) => {
  try {
    // Conectar ao banco 'person' especificamente
    const personDb = mongoose.connection.useDb('person');
    const BackgroundCollection = personDb.collection('antecedente');
    
    const backgrounds = await BackgroundCollection.find({}).sort({ id_antecedente: 1 }).toArray();
    
    res.json({
      success: true,
      data: backgrounds,
      count: backgrounds.length
    });
  } catch (error) {
    console.error('Erro ao buscar antecedentes:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Algo deu errado'
    });
  }
});

// @route   GET /api/backgrounds/:id
// @desc    Buscar um antecedente específico por ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!id || isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID do antecedente inválido'
      });
    }

    // Conectar ao banco 'person' especificamente
    const personDb = mongoose.connection.useDb('person');
    const BackgroundCollection = personDb.collection('antecedente');
    
    const background = await BackgroundCollection.findOne({ id_antecedente: parseInt(id) });
    
    if (!background) {
      return res.status(404).json({
        success: false,
        message: 'Antecedente não encontrado'
      });
    }
    
    res.json({
      success: true,
      data: background
    });
  } catch (error) {
    console.error('Erro ao buscar antecedente:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Algo deu errado'
    });
  }
});

module.exports = router;
