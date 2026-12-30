const mongoose = require('mongoose');
const { getEquipsConnection } = require('../db/connections');

const classEquipmentSchema = new mongoose.Schema({
  id_classe: {
    type: Number,
    required: true
  },
  nome_classe: {
    type: String,
    required: true
  },
  opcoes_equipamento_inicial: {
    type: String,
    required: true
  }
}, {
  timestamps: true,
  collection: 'equip_class' // Nome da coleção no MongoDB
});

// Índices para melhor performance
classEquipmentSchema.index({ id_classe: 1 });
classEquipmentSchema.index({ nome_classe: 1 });

// Usa a conexão do database "equips" (mesmo padrão do BackgroundEquipment)
const equipsConn = getEquipsConnection();
module.exports = equipsConn.model('ClassEquipment', classEquipmentSchema, 'equip_class');