const mongoose = require('mongoose');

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
  collection: 'races',
  dbName: 'person'
});

// Índices para busca rápida
raceSchema.index({ id: 1 });
raceSchema.index({ raca_subraca: 1 });

module.exports = mongoose.model('Race', raceSchema, 'races');
