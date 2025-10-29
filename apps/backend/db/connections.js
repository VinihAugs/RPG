const mongoose = require('mongoose');

/**
 * Centraliza conexões Mongoose para múltiplos databases no mesmo cluster.
 *
 * Variáveis suportadas (config.env):
 * - MONGODB_URI              → ex.: .../arcane-registry
 * - MONGODB_URI_EQUIPS       → ex.: .../equips   (opcional; se ausente usa useDb('equips'))
 * - MONGODB_URI_PERSON       → ex.: .../person   (opcional; se ausente usa useDb('person'))
 */

let equipsConnCached = null;
let personConnCached = null;

function getPrimaryConnection() {
  // Usa a conexão padrão criada no server.js (mongoose.connect)
  return mongoose.connection;
}

function getEquipsConnection() {
  if (equipsConnCached) return equipsConnCached;
  const primary = getPrimaryConnection();
  if (process.env.MONGODB_URI_EQUIPS) {
    equipsConnCached = mongoose.createConnection(process.env.MONGODB_URI_EQUIPS);
  } else if (primary && primary.readyState) {
    equipsConnCached = primary.useDb('equips', { useCache: true });
  } else {
    equipsConnCached = mongoose; // fallback (evita crash até conectar)
  }
  return equipsConnCached;
}

function getPersonConnection() {
  if (personConnCached) return personConnCached;
  const primary = getPrimaryConnection();
  if (process.env.MONGODB_URI_PERSON) {
    personConnCached = mongoose.createConnection(process.env.MONGODB_URI_PERSON);
  } else if (primary && primary.readyState) {
    personConnCached = primary.useDb('person', { useCache: true });
  } else {
    personConnCached = mongoose;
  }
  return personConnCached;
}

module.exports = {
  getPrimaryConnection,
  getEquipsConnection,
  getPersonConnection,
};


