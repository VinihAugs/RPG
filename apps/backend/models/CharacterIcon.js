const mongoose = require('mongoose');
const { getPersonConnection } = require('../db/connections');

const characterIconSchema = new mongoose.Schema({
  id_raca: {
    type: Number,
    required: true,
    ref: 'Race'
  },
  id_classe: {
    type: Number,
    required: true,
    ref: 'Class'
  },
  genero: {
    type: String,
    required: true,
    enum: ['Masculino', 'Feminino']
  },
  imagem_arquivo_placeholder: {
    type: String,
    required: true,
    trim: true
  }
}, {
  timestamps: false,
  collection: 'character_icons'
});

// Índices para busca rápida
characterIconSchema.index({ id_raca: 1, id_classe: 1, genero: 1 });
characterIconSchema.index({ imagem_arquivo_placeholder: 1 });

const personConn = getPersonConnection();
module.exports = personConn.model('CharacterIcon', characterIconSchema, 'character_icons');
