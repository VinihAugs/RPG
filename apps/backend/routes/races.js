const express = require('express');
const mongoose = require('mongoose');

const router = express.Router();

// @route   GET /api/races
// @desc    Buscar todas as raças
// @access  Public
router.get('/', async (req, res) => {
  try {
    // Conectar ao banco 'person' especificamente
    const personDb = mongoose.connection.useDb('person');
    const RacesCollection = personDb.collection('races');
    
    const races = await RacesCollection.find({}).sort({ id: 1 }).toArray();
    
    res.json({
      success: true,
      data: races,
      count: races.length
    });
  } catch (error) {
    console.error('Erro ao buscar raças:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Algo deu errado'
    });
  }
});

// @route   GET /api/races/:id
// @desc    Buscar uma raça específica por ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Conectar ao banco 'person' especificamente
    const personDb = mongoose.connection.useDb('person');
    const RacesCollection = personDb.collection('races');
    
    const race = await RacesCollection.findOne({ id: parseInt(id) });
    
    if (!race) {
      return res.status(404).json({
        success: false,
        message: 'Raça não encontrada'
      });
    }
    
    res.json({
      success: true,
      data: race
    });
  } catch (error) {
    console.error('Erro ao buscar raça:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Algo deu errado'
    });
  }
});

// @route   GET /api/races/:id/attributes
// @desc    Buscar atributos de uma raça específica
// @access  Public
router.get('/:id/attributes', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Conectar ao banco 'person' especificamente
    const personDb = mongoose.connection.useDb('person');
    const RaceAttributesCollection = personDb.collection('race_attributes');
    
    const attributes = await RaceAttributesCollection.find({ id_raca: parseInt(id) }).toArray();
    
    res.json({
      success: true,
      data: attributes,
      count: attributes.length
    });
  } catch (error) {
    console.error('Erro ao buscar atributos da raça:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Algo deu errado'
    });
  }
});

// @route   GET /api/races/:id/abilities
// @desc    Buscar habilidades de uma raça específica
// @access  Public
router.get('/:id/abilities', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Conectar ao banco 'person' especificamente
    const personDb = mongoose.connection.useDb('person');
    const RaceAbilitiesCollection = personDb.collection('race_abilities');
    
    const abilities = await RaceAbilitiesCollection.find({ id_raca: parseInt(id) }).toArray();
    
    res.json({
      success: true,
      data: abilities,
      count: abilities.length
    });
  } catch (error) {
    console.error('Erro ao buscar habilidades da raça:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Algo deu errado'
    });
  }
});

// @route   GET /api/races/:id/complete
// @desc    Buscar raça completa com atributos e habilidades
// @access  Public
router.get('/:id/complete', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Conectar ao banco 'person' especificamente
    const personDb = mongoose.connection.useDb('person');
    const RacesCollection = personDb.collection('races');
    const RaceAttributesCollection = personDb.collection('race_attributes');
    const RaceAbilitiesCollection = personDb.collection('race_abilities');
    
    const race = await RacesCollection.findOne({ id: parseInt(id) });
    
    if (!race) {
      return res.status(404).json({
        success: false,
        message: 'Raça não encontrada'
      });
    }
    
    const attributes = await RaceAttributesCollection.find({ id_raca: parseInt(id) }).toArray();
    const abilities = await RaceAbilitiesCollection.find({ id_raca: parseInt(id) }).toArray();
    
    const completeRace = {
      ...race,
      attributes,
      abilities: abilities[0] || {} // Assumindo que há apenas um registro de habilidades por raça
    };
    
    res.json({
      success: true,
      data: completeRace
    });
  } catch (error) {
    console.error('Erro ao buscar raça completa:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Algo deu errado'
    });
  }
});

module.exports = router;
