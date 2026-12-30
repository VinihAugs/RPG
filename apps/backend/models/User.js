const mongoose = require('mongoose');
const { getTestConnection } = require('../db/connections');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, 'Email é obrigatório'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Email inválido']
  },
  password: {
    type: String,
    required: function() {
      return !this.googleId; // Senha é obrigatória apenas se não for login com Google
    },
    minlength: [6, 'Senha deve ter pelo menos 6 caracteres']
  },
  googleId: {
    type: String,
    unique: true,
    sparse: true // Permite múltiplos valores null
  },
  name: {
    type: String,
    required: [true, 'Nome é obrigatório'],
    trim: true,
    maxlength: [100, 'Nome muito longo']
  },
  avatar: {
    type: String,
    default: null
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date,
    default: null
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual para popular personagens
userSchema.virtual('characters', {
  ref: 'Character',
  localField: '_id',
  foreignField: 'userId'
});

// Middleware para hash da senha antes de salvar
userSchema.pre('save', async function(next) {
  // Só faz hash se a senha foi modificada e existe
  if (!this.isModified('password') || !this.password) return next();
  
  try {
    // Hash da senha com salt de 12 rounds
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Método para comparar senhas
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Método para remover senha do JSON
userSchema.methods.toJSON = function() {
  const user = this.toObject();
  delete user.password;
  return user;
};

// Índices para performance
userSchema.index({ email: 1 });
userSchema.index({ createdAt: -1 });

const testConn = getTestConnection();
module.exports = testConn.model('User', userSchema);
