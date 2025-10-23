const mongoose = require('mongoose');

const characterSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'ID do usuário é obrigatório']
  },
  name: {
    type: String,
    required: [true, 'Nome do personagem é obrigatório'],
    trim: true,
    maxlength: [50, 'Nome muito longo']
  },
  race: {
    type: String,
    required: [true, 'Raça é obrigatória'],
    enum: [
      'Humano', 'Elfo', 'Anão', 'Halfling', 'Draconato', 
      'Gnomo', 'Meio-Elfo', 'Meio-Orc', 'Tiefling'
    ]
  },
  class: {
    type: String,
    required: [true, 'Classe é obrigatória'],
    enum: [
      'Bárbaro', 'Bardo', 'Clérigo', 'Druida', 'Guerreiro',
      'Monge', 'Paladino', 'Patrulheiro', 'Ladino', 'Feiticeiro',
      'Bruxo', 'Mago'
    ]
  },
  level: {
    type: Number,
    required: true,
    min: [1, 'Nível mínimo é 1'],
    max: [20, 'Nível máximo é 20'],
    default: 1
  },
  experience: {
    type: Number,
    default: 0,
    min: [0, 'Experiência não pode ser negativa']
  },
  // Atributos principais
  attributes: {
    strength: {
      type: Number,
      required: true,
      min: [1, 'Força mínima é 1'],
      max: [30, 'Força máxima é 30'],
      default: 10
    },
    dexterity: {
      type: Number,
      required: true,
      min: [1, 'Destreza mínima é 1'],
      max: [30, 'Destreza máxima é 30'],
      default: 10
    },
    constitution: {
      type: Number,
      required: true,
      min: [1, 'Constituição mínima é 1'],
      max: [30, 'Constituição máxima é 30'],
      default: 10
    },
    intelligence: {
      type: Number,
      required: true,
      min: [1, 'Inteligência mínima é 1'],
      max: [30, 'Inteligência máxima é 30'],
      default: 10
    },
    wisdom: {
      type: Number,
      required: true,
      min: [1, 'Sabedoria mínima é 1'],
      max: [30, 'Sabedoria máxima é 30'],
      default: 10
    },
    charisma: {
      type: Number,
      required: true,
      min: [1, 'Carisma mínima é 1'],
      max: [30, 'Carisma máxima é 30'],
      default: 10
    }
  },
  // Status de combate
  combat: {
    maxHp: {
      type: Number,
      required: true,
      min: [1, 'HP máximo deve ser pelo menos 1'],
      default: 10
    },
    currentHp: {
      type: Number,
      required: true,
      min: [0, 'HP atual não pode ser negativo'],
      default: 10
    },
    armorClass: {
      type: Number,
      required: true,
      min: [0, 'CA não pode ser negativo'],
      default: 10
    }
  },
  // Informações adicionais
  avatarUrl: {
    type: String,
    default: null
  },
  background: {
    type: String,
    maxlength: [1000, 'Histórico muito longo']
  },
  alignment: {
    type: String,
    enum: [
      'Leal e Bom', 'Neutro e Bom', 'Caótico e Bom',
      'Leal e Neutro', 'Neutro', 'Caótico e Neutro',
      'Leal e Mau', 'Neutro e Mau', 'Caótico e Mau'
    ]
  },
  // Equipamentos e magias (serão expandidos futuramente)
  equipment: [{
    name: String,
    type: String,
    description: String,
    quantity: { type: Number, default: 1 }
  }],
  spells: [{
    name: String,
    level: Number,
    description: String,
    prepared: { type: Boolean, default: false }
  }],
  notes: {
    type: String,
    maxlength: [5000, 'Anotações muito longas']
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual para modificar atributos
characterSchema.virtual('modifiers').get(function() {
  const mods = {};
  Object.keys(this.attributes).forEach(attr => {
    mods[attr] = Math.floor((this.attributes[attr] - 10) / 2);
  });
  return mods;
});

// Virtual para pontos de vida perdidos
characterSchema.virtual('damageTaken').get(function() {
  return this.combat.maxHp - this.combat.currentHp;
});

// Middleware para calcular HP e CA automaticamente
characterSchema.pre('save', function(next) {
  // Calcular HP baseado na classe e constituição
  const conMod = Math.floor((this.attributes.constitution - 10) / 2);
  const classHp = {
    'Bárbaro': 12,
    'Bardo': 8,
    'Clérigo': 8,
    'Druida': 8,
    'Guerreiro': 10,
    'Monge': 8,
    'Paladino': 10,
    'Patrulheiro': 10,
    'Ladino': 8,
    'Feiticeiro': 6,
    'Bruxo': 8,
    'Mago': 6
  };
  
  const baseHp = classHp[this.class] || 8;
  this.combat.maxHp = baseHp + conMod;
  
  // Se currentHp não foi definido ou é maior que maxHp, ajustar
  if (!this.combat.currentHp || this.combat.currentHp > this.combat.maxHp) {
    this.combat.currentHp = this.combat.maxHp;
  }
  
  // Calcular CA base (10 + mod destreza)
  const dexMod = Math.floor((this.attributes.dexterity - 10) / 2);
  this.combat.armorClass = 10 + dexMod;
  
  next();
});

// Índices para performance
characterSchema.index({ userId: 1 });
characterSchema.index({ name: 1 });
characterSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Character', characterSchema);
