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
let lifeConnCached = null;
let progressConnCached = null;
let subclassConnCached = null;
let testConnCached = null;

function getPrimaryConnection() {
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

function getLifeConnection() {
  if (lifeConnCached) return lifeConnCached;
  const primary = getPrimaryConnection();
  if (process.env.MONGODB_URI_LIFE) {
    lifeConnCached = mongoose.createConnection(process.env.MONGODB_URI_LIFE);
  } else if (primary && primary.readyState) {
    lifeConnCached = primary.useDb('life', { useCache: true });
  } else {
    lifeConnCached = mongoose;
  }
  return lifeConnCached;
}

function getProgressConnection() {
  if (progressConnCached) return progressConnCached;
  const primary = getPrimaryConnection();
  if (process.env.MONGODB_URI_PROGRESS) {
    progressConnCached = mongoose.createConnection(process.env.MONGODB_URI_PROGRESS);
  } else if (primary && primary.readyState) {
    progressConnCached = primary.useDb('progress', { useCache: true });
  } else {
    progressConnCached = mongoose;
  }
  return progressConnCached;
}

function getSubclassConnection() {
  if (subclassConnCached) return subclassConnCached;
  const primary = getPrimaryConnection();
  if (process.env.MONGODB_URI_SUBCLASS) {
    subclassConnCached = mongoose.createConnection(process.env.MONGODB_URI_SUBCLASS);
  } else if (primary && primary.readyState) {
    subclassConnCached = primary.useDb('subclass', { useCache: true });
  } else {
    subclassConnCached = mongoose;
  }
  return subclassConnCached;
}

function getTestConnection() {
  if (testConnCached) return testConnCached;
  const primary = getPrimaryConnection();
  if (process.env.MONGODB_URI_TEST) {
    testConnCached = mongoose.createConnection(process.env.MONGODB_URI_TEST);
  } else if (primary && primary.readyState) {
    testConnCached = primary.useDb('test', { useCache: true });
  } else {
    testConnCached = mongoose;
  }
  return testConnCached;
}

module.exports = {
  getPrimaryConnection,
  getEquipsConnection,
  getPersonConnection,
  getLifeConnection,
  getProgressConnection,
  getSubclassConnection,
  getTestConnection,
};


