const mongoose = require('mongoose');
const { getTestConnection } = require('../db/connections');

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
      'Gnomo', 'Meio-Elfo', 'Meio-Orc', 'Tiefling',
      'Anão da Colina', 'Anão da Montanha', 'Elfo Alto', 'Elfo da Floresta',
      'Elfo Negro', 'Halfling Pés-Ligeiros', 'Halfling Robusto',
      'Gnomo da Floresta', 'Gnomo das Rochas', 'Meio-Elfo', 'Meio-Orc'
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
  subclass: {
    type: String,
    default: null
  },
  gender: {
    type: String,
    required: [true, 'Gênero é obrigatório'],
    enum: ['Masculino', 'Feminino']
  },
  background: {
    type: String,
    required: [true, 'Antecedente é obrigatório']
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
      min: [8, 'Força mínima é 8'],
      max: [30, 'Força máxima é 30'],
      default: 10
    },
    dexterity: {
      type: Number,
      required: true,
      min: [8, 'Destreza mínima é 8'],
      max: [30, 'Destreza máxima é 30'],
      default: 10
    },
    constitution: {
      type: Number,
      required: true,
      min: [8, 'Constituição mínima é 8'],
      max: [30, 'Constituição máxima é 30'],
      default: 10
    },
    intelligence: {
      type: Number,
      required: true,
      min: [8, 'Inteligência mínima é 8'],
      max: [30, 'Inteligência máxima é 30'],
      default: 10
    },
    wisdom: {
      type: Number,
      required: true,
      min: [8, 'Sabedoria mínima é 8'],
      max: [30, 'Sabedoria máxima é 30'],
      default: 10
    },
    charisma: {
      type: Number,
      required: true,
      min: [8, 'Carisma mínima é 8'],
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
  avatarData: {
    type: String, // Base64 da imagem do avatar
    default: null
  },
  backgroundDescription: {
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
  // Características físicas
  age: {
    type: Number,
    min: [1, 'Idade mínima é 1'],
    max: [1000, 'Idade máxima é 1000']
  },
  height: {
    type: String,
    maxlength: [20, 'Altura muito longa']
  },
  weight: {
    type: String,
    maxlength: [20, 'Peso muito longo']
  },
  eyes: {
    type: String,
    maxlength: [50, 'Descrição dos olhos muito longa']
  },
  skin: {
    type: String,
    maxlength: [50, 'Descrição da pele muito longa']
  },
  hair: {
    type: String,
    maxlength: [50, 'Descrição dos cabelos muito longa']
  },
  appearanceUrl: {
    type: String, // URL da foto de aparência
    default: null
  },
  // Personalidade
  personalityTraits: {
    type: String,
    maxlength: [1000, 'Traços de personalidade muito longos']
  },
  ideals: {
    type: String,
    maxlength: [1000, 'Ideais muito longos']
  },
  bonds: {
    type: String,
    maxlength: [1000, 'Ligações muito longas']
  },
  flaws: {
    type: String,
    maxlength: [1000, 'Defeitos muito longos']
  },
  // Equipamentos e itens
  equipment: [{
    name: String,
    type: String,
    description: String,
    quantity: { type: Number, default: 1 }
  }],
  items: [{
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
  },
  // Perícias e habilidades
  skills: [{
    type: String,
    enum: [
      'acrobatics', 'animal_handling', 'arcana', 'athletics', 'deception',
      'history', 'insight', 'intimidation', 'investigation', 'medicine',
      'nature', 'perception', 'performance', 'persuasion', 'religion',
      'sleight_of_hand', 'stealth', 'survival'
    ]
  }],
  savingThrows: [{
    type: String,
    enum: ['strength', 'dexterity', 'constitution', 'intelligence', 'wisdom', 'charisma']
  }],
  languages: [{
    type: String,
    enum: [
      'Comum', 'Anão', 'Élfico', 'Gigante', 'Gnômico', 'Goblin', 'Halfling', 'Orc',
      'Abissal', 'Celestial', 'Dracônico', 'Primordial', 'Silvestre', 'Infernal', 'Subcomum'
    ]
  }]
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

const testConn = getTestConnection();
module.exports = testConn.model('Character', characterSchema);
