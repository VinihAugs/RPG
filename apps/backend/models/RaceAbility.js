const mongoose = require('mongoose');
const { getPersonConnection } = require('../db/connections');

const raceAbilitySchema = new mongoose.Schema({
  id_raca: {
    type: Number,
    required: true,
    ref: 'Race'
  },
  habilidades: {
    type: String,
    trim: true
  },
  idiomas: {
    type: String,
    trim: true
  },
  especializacao: {
    type: String,
    trim: true
  },
  proficiencia_arma: {
    type: String,
    trim: true
  },
  proficiencia_armadura: {
    type: String,
    trim: true
  },
  proficiencia_pericia: {
    type: String,
    trim: true
  },
  visao_escuro: {
    type: String,
    trim: true
  },
  vantagens: {
    type: String,
    trim: true
  }
}, {
  timestamps: false,
  collection: 'race_abilities'
});

// Índices para busca rápida e relacionamentos
raceAbilitySchema.index({ id_raca: 1 });

const personConn = getPersonConnection();
module.exports = personConn.model('RaceAbility', raceAbilitySchema, 'race_abilities');
