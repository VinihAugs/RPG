const mongoose = require('mongoose');
const { getTestConnection } = require('../db/connections');

const purchasedItemSchema = new mongoose.Schema({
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
  transactionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Transaction',
    required: [true, 'ID da transação é obrigatório']
  },
  name: {
    type: String,
    required: [true, 'Nome do item é obrigatório'],
    trim: true
  },
  index: {
    type: String,
    required: true,
    trim: true
  },
  url: {
    type: String,
    default: ''
  },
  price: {
    type: Number,
    required: true,
    min: [0, 'Preço não pode ser negativo']
  },
  cost: {
    type: String,
    default: ''
  },
  weight: {
    type: Number,
    default: null
  },
  category: {
    type: String,
    default: 'Geral'
  },
  description: {
    type: String,
    default: ''
  },
  quantity: {
    type: Number,
    default: 1,
    min: [1, 'Quantidade deve ser pelo menos 1']
  },
  // Para rastrear se o item foi vendido
  sold: {
    type: Boolean,
    default: false
  },
  soldAt: {
    type: Date,
    default: null
  },
  soldPrice: {
    type: Number,
    default: null
  }
}, {
  timestamps: true
});

// Índices para consultas rápidas
purchasedItemSchema.index({ characterId: 1, sold: 1 });
purchasedItemSchema.index({ userId: 1, characterId: 1 });

const testConn = getTestConnection();
module.exports = testConn.model('PurchasedItem', purchasedItemSchema);

