const mongoose = require('mongoose');
const { getPersonConnection } = require('../db/connections');

const raceAttributeSchema = new mongoose.Schema({
  id_raca: {
    type: Number,
    required: true,
    ref: 'Race'
  },
  aumento_atributo: {
    type: String,
    required: true,
    trim: true
  },
  bonus: {
    type: String,
    required: true,
    trim: true
  },
  traco_racial: {
    type: String,
    required: true,
    trim: true
  }
}, {
  timestamps: false,
  collection: 'race_attributes'
});

// Índices para busca rápida e relacionamentos
raceAttributeSchema.index({ id_raca: 1 });
raceAttributeSchema.index({ aumento_atributo: 1 });

const personConn = getPersonConnection();
module.exports = personConn.model('RaceAttribute', raceAttributeSchema, 'race_attributes');
