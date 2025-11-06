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
  collection: 'equip_class' 
});

classEquipmentSchema.index({ id_classe: 1 });
classEquipmentSchema.index({ nome_classe: 1 });

const equipsConn = getEquipsConnection();
module.exports = equipsConn.model('ClassEquipment', classEquipmentSchema, 'equip_class');