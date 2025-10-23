const mongoose = require('mongoose');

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
  collection: 'race_attributes',
  dbName: 'person'
});

// Índices para busca rápida e relacionamentos
raceAttributeSchema.index({ id_raca: 1 });
raceAttributeSchema.index({ aumento_atributo: 1 });

module.exports = mongoose.model('RaceAttribute', raceAttributeSchema, 'race_attributes');
