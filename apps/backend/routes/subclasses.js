const express = require('express');
const mongoose = require('mongoose');

const router = express.Router();

// @route   GET /api/subclasses
// @desc    Buscar todas as subclasses de personagem
// @access  Public
router.get('/', async (req, res) => {
  try {
    // Conectar ao banco 'person' especificamente
    const personDb = mongoose.connection.useDb('person');
    const SubclassCollection = personDb.collection('subclass');
    
    const subclasses = await SubclassCollection.find({}).sort({ id_classe: 1, id_subclasse: 1 }).toArray();
    
    res.json({
      success: true,
      data: subclasses,
      count: subclasses.length
    });
  } catch (error) {
    console.error('Erro ao buscar subclasses:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Algo deu errado'
    });
  }
});

// @route   GET /api/subclasses/class/:id_classe
// @desc    Buscar subclasses por classe específica
// @access  Public
router.get('/class/:id_classe', async (req, res) => {
  try {
    const { id_classe } = req.params;
    
    if (!id_classe || isNaN(id_classe)) {
      return res.status(400).json({
        success: false,
        message: 'ID da classe inválido'
      });
    }

    // Conectar ao banco 'person' especificamente
    const personDb = mongoose.connection.useDb('person');
    const SubclassCollection = personDb.collection('subclass');
    
    const subclasses = await SubclassCollection.find({ id_classe: parseInt(id_classe) })
      .sort({ id_subclasse: 1 }).toArray();
    
    res.json({
      success: true,
      data: subclasses,
      count: subclasses.length
    });
  } catch (error) {
    console.error('Erro ao buscar subclasses por classe:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Algo deu errado'
    });
  }
});

// @route   GET /api/subclasses/:id
// @desc    Buscar uma subclasse específica por ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!id || isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID da subclasse inválido'
      });
    }

    // Conectar ao banco 'person' especificamente
    const personDb = mongoose.connection.useDb('person');
    const SubclassCollection = personDb.collection('subclass');
    
    const subclass = await SubclassCollection.findOne({ id_subclasse: parseInt(id) });
    
    if (!subclass) {
      return res.status(404).json({
        success: false,
        message: 'Subclasse não encontrada'
      });
    }
    
    res.json({
      success: true,
      data: subclass
    });
  } catch (error) {
    console.error('Erro ao buscar subclasse:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Algo deu errado'
    });
  }
});

module.exports = router;
