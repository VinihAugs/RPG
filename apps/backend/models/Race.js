const mongoose = require('mongoose');
const { getPersonConnection } = require('../db/connections');

const raceSchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true,
    unique: true
  },
  raca_subraca: {
    type: String,
    required: true,
    trim: true
  },
  deslocamento: {
    type: String,
    required: true,
    trim: true
  }
}, {
  timestamps: false,
  collection: 'races'
});

// Índices para busca rápida
raceSchema.index({ id: 1 });
raceSchema.index({ raca_subraca: 1 });

const personConn = getPersonConnection();
module.exports = personConn.model('Race', raceSchema, 'races');
