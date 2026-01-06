const mongoose = require('mongoose');
const { getTestConnection } = require('../db/connections');

const walletSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'ID do usuário é obrigatório'],
    index: true
  },
  characterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Character',
    required: [true, 'ID do personagem é obrigatório'],
    index: true
  },
  balance: {
    type: Number,
    required: true,
    default: 0,
    min: [0, 'Saldo não pode ser negativo']
  }
}, {
  timestamps: true
});

// Índice único para garantir uma wallet por personagem
walletSchema.index({ userId: 1, characterId: 1 }, { unique: true });

const testConn = getTestConnection();
module.exports = testConn.model('Wallet', walletSchema);

