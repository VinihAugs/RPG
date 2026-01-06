const mongoose = require('mongoose');
const { getTestConnection } = require('../db/connections');

const transactionSchema = new mongoose.Schema({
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
  walletId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Wallet',
    required: [true, 'ID da wallet é obrigatório'],
    index: true
  },
  type: {
    type: String,
    required: true,
    enum: ['deposit', 'withdraw', 'purchase', 'sale'],
    index: true
  },
  amount: {
    type: Number,
    required: true,
    min: [0, 'Valor não pode ser negativo']
  },
  balanceBefore: {
    type: Number,
    required: true,
    min: [0, 'Saldo não pode ser negativo']
  },
  balanceAfter: {
    type: Number,
    required: true,
    min: [0, 'Saldo não pode ser negativo']
  },
  description: {
    type: String,
    default: ''
  },
  // Para transações de compra/venda
  items: [{
    name: { type: String, required: true },
    index: { type: String },
    price: { type: Number, required: true },
    quantity: { type: Number, default: 1 }
  }]
}, {
  timestamps: true
});

// Índices para consultas rápidas
transactionSchema.index({ characterId: 1, createdAt: -1 });
transactionSchema.index({ walletId: 1, createdAt: -1 });
transactionSchema.index({ type: 1, createdAt: -1 });

const testConn = getTestConnection();
module.exports = testConn.model('Transaction', transactionSchema);

