const mongoose = require('mongoose');
const { getEquipsConnection } = require('../db/connections');

const BackgroundEquipmentSchema = new mongoose.Schema({
  id_antecedente: {
    type: Number,
    required: true,
    unique: true
  },
  nome_antecedente: {
    type: String,
    required: true
  },
  lista_itens_equipamento: {
    type: String,
    required: true
  },
  ouro_inicial_po: {
    type: Number,
    default: 0
  }
});

// Coleção: database "equips", collection "equip_antc"
// Usamos uma conexão lógica separada para esse database, sem afetar o default
const equipsConn = getEquipsConnection();
module.exports = equipsConn.model('BackgroundEquipment', BackgroundEquipmentSchema, 'equip_antc');

