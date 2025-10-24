const express = require('express');
const mongoose = require('mongoose');

const router = express.Router();

// @route   GET /api/class-peric
// @desc    Buscar todas as proficiências de classe
// @access  Public
router.get('/', async (req, res) => {
  try {
    // Conectar ao banco 'person' especificamente
    const personDb = mongoose.connection.useDb('person');
    const ClassPericCollection = personDb.collection('class_peric');
    
    const classPerics = await ClassPericCollection.find({}).sort({ id_classe: 1 }).toArray();
    
    res.json({
      success: true,
      data: classPerics,
      count: classPerics.length
    });
  } catch (error) {
    console.error('Erro ao buscar proficiências de classe:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Algo deu errado'
    });
  }
});

// @route   GET /api/class-peric/:id_classe
// @desc    Buscar proficiências de uma classe específica
// @access  Public
router.get('/:id_classe', async (req, res) => {
  try {
    const { id_classe } = req.params;
    
    // Conectar ao banco 'person' especificamente
    const personDb = mongoose.connection.useDb('person');
    const ClassPericCollection = personDb.collection('class_peric');
    
    const classPeric = await ClassPericCollection.findOne({ id_classe: parseInt(id_classe) });
    
    if (!classPeric) {
      return res.status(404).json({
        success: false,
        message: 'Proficiências da classe não encontradas'
      });
    }
    
    res.json({
      success: true,
      data: classPeric
    });
  } catch (error) {
    console.error('Erro ao buscar proficiências da classe:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Algo deu errado'
    });
  }
});

module.exports = router;
