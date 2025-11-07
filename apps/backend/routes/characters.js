const express = require('express');
const { body, validationResult } = require('express-validator');
const Character = require('../models/Character');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticateToken, async (req, res) => {
  try {
    const characters = await Character.find({ userId: req.user._id })
      .select('-equipment -spells -notes') 
      .sort({ createdAt: -1 });

    res.json({
      characters,
      count: characters.length
    });
  } catch (error) {
    console.error('Erro ao buscar personagens:', error);
    res.status(500).json({
      message: 'Erro interno do servidor'
    });
  }
});

router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const character = await Character.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!character) {
      return res.status(404).json({
        message: 'Personagem não encontrado'
      });
    }

    res.json({ character });
  } catch (error) {
    console.error('Erro ao buscar personagem:', error);
    res.status(500).json({
      message: 'Erro interno do servidor'
    });
  }
});

router.post('/', [
  authenticateToken,
  body('name')
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Nome deve ter entre 1 e 50 caracteres'),
  body('race')
    .isIn([
      'Humano', 'Elfo', 'Anão', 'Halfling', 'Draconato', 
      'Gnomo', 'Meio-Elfo', 'Meio-Orc', 'Tiefling',
      'Anão da Colina', 'Anão da Montanha', 'Elfo Alto', 'Elfo da Floresta',
      'Elfo Negro', 'Halfling Pés-Ligeiros', 'Halfling Robusto',
      'Gnomo da Floresta', 'Gnomo das Rochas', 'Meio-Elfo', 'Meio-Orc'
    ])
    .withMessage('Raça inválida'),
  body('class')
    .isIn([
      'Bárbaro', 'Bardo', 'Clérigo', 'Druida', 'Guerreiro',
      'Monge', 'Paladino', 'Patrulheiro', 'Ladino', 'Feiticeiro',
      'Bruxo', 'Mago'
    ])
    .withMessage('Classe inválida'),
  body('level')
    .optional()
    .isInt({ min: 1, max: 20 })
    .withMessage('Nível deve ser entre 1 e 20'),
  body('attributes.strength')
    .optional()
    .isInt({ min: 1, max: 30 })
    .withMessage('Força deve ser entre 1 e 30'),
  body('attributes.dexterity')
    .optional()
    .isInt({ min: 1, max: 30 })
    .withMessage('Destreza deve ser entre 1 e 30'),
  body('attributes.constitution')
    .optional()
    .isInt({ min: 1, max: 30 })
    .withMessage('Constituição deve ser entre 1 e 30'),
  body('attributes.intelligence')
    .optional()
    .isInt({ min: 1, max: 30 })
    .withMessage('Inteligência deve ser entre 1 e 30'),
  body('attributes.wisdom')
    .optional()
    .isInt({ min: 1, max: 30 })
    .withMessage('Sabedoria deve ser entre 1 e 30'),
  body('attributes.charisma')
    .optional()
    .isInt({ min: 1, max: 30 })
    .withMessage('Carisma deve ser entre 1 e 30'),
  body('gender')
    .isIn(['Masculino', 'Feminino'])
    .withMessage('Gênero deve ser Masculino ou Feminino'),
  body('background')
    .notEmpty()
    .withMessage('Antecedente é obrigatório')
], async (req, res) => {
  try {
    console.log('=== INÍCIO DA CRIAÇÃO DE PERSONAGEM ===');
    console.log('User ID:', req.user?._id);
    console.log('Body recebido:', JSON.stringify(req.body, null, 2));
    
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('Erros de validação:', errors.array());
      return res.status(400).json({
        message: 'Dados inválidos',
        errors: errors.array()
      });
    }

    const attemptToConvertJsArrayString = (value) => {
      const withQuotedKeys = value
        .replace(/([{,]\s*)([a-zA-Z0-9_]+)\s*:/g, '$1"$2":')
        .replace(/'([^']*)'/g, (_, inner) => `"${inner.replace(/"/g, '\\"')}"`);
      return JSON.parse(withQuotedKeys);
    };

    const parseArray = (value) => {
      if (Array.isArray(value)) {
        return value;
      }
      if (typeof value === 'string') {
        try {
          const parsed = JSON.parse(value);
          return Array.isArray(parsed) ? parsed : [];
        } catch (error) {
          try {
            const parsed = attemptToConvertJsArrayString(value);
            return Array.isArray(parsed) ? parsed : [];
          } catch (innerError) {
            console.warn('Falha ao fazer parse de array:', value, innerError);
          }
          return [];
        }
      }
      return [];
    };

    const sanitizeStringArray = (value) =>
      parseArray(value)
        .filter((item) => typeof item === 'string');

    const sanitizeEquipment = (value) =>
      parseArray(value)
        .filter((item) => item && typeof item === 'object')
        .map((item) => ({
          name: String(item.name || '').trim(),
          type: String(item.type || '').trim(),
          description: String(item.description || '').trim(),
          quantity: Number.isFinite(item.quantity) ? item.quantity : 1
        }))
        .filter((item) => item.name);

    const equipment = sanitizeEquipment(req.body.equipment);

    const characterData = {
      userId: req.user._id,
      name: req.body.name,
      race: req.body.race,
      class: req.body.class,
      subclass: req.body.subclass || null,
      gender: req.body.gender,
      background: req.body.background,
      level: req.body.level || 1,
      experience: req.body.experience || 0,
      attributes: {
        strength: req.body.attributes?.strength || 10,
        dexterity: req.body.attributes?.dexterity || 10,
        constitution: req.body.attributes?.constitution || 10,
        intelligence: req.body.attributes?.intelligence || 10,
        wisdom: req.body.attributes?.wisdom || 10,
        charisma: req.body.attributes?.charisma || 10
      },
      combat: req.body.combat || {
        maxHp: 10,
        currentHp: 10,
        armorClass: 10
      },
      avatarUrl: req.body.avatarUrl || null,
      avatarData: req.body.avatarData || null,
      appearanceUrl: req.body.appearanceUrl || req.body.avatarUrl || null,
      backgroundDescription: req.body.backgroundDescription || '',
      alignment: req.body.alignment || null,
      skills: sanitizeStringArray(req.body.skills),
      savingThrows: sanitizeStringArray(req.body.savingThrows),
      languages: sanitizeStringArray(req.body.languages),
      equipment,
      items: sanitizeEquipment(req.body.items)
    };

    console.log('Dados do personagem preparados:', JSON.stringify(characterData, null, 2));
    
    if (!Character) {
      throw new Error('Modelo Character não está disponível');
    }
    
    const character = new Character(characterData);
    console.log('Personagem criado, tentando salvar...');
    
    const validationError = character.validateSync();
    if (validationError) {
      console.error('Erro de validação do Mongoose:', validationError);
      throw validationError;
    }
    
    await character.save();
    console.log('Personagem salvo com sucesso!');

    res.status(201).json({
      message: 'Personagem criado com sucesso',
      character
    });
  } catch (error) {
    console.error('=== ERRO AO CRIAR PERSONAGEM ===');
    console.error('Erro completo:', error);
    console.error('Stack trace:', error.stack);
    console.error('Mensagem:', error.message);
    
    res.status(500).json({
      message: 'Erro interno do servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Algo deu errado'
    });
  }
});

router.put('/:id', [
  authenticateToken,
  body('name')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Nome deve ter entre 1 e 50 caracteres'),
  body('level')
    .optional()
    .isInt({ min: 1, max: 20 })
    .withMessage('Nível deve ser entre 1 e 20'),
  body('experience')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Experiência não pode ser negativa'),
  body('combat.currentHp')
    .optional()
    .isInt({ min: 0 })
    .withMessage('HP atual não pode ser negativo')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Dados inválidos',
        errors: errors.array()
      });
    }

    const character = await Character.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!character) {
      return res.status(404).json({
        message: 'Personagem não encontrado'
      });
    }

    const allowedUpdates = [
      'name', 'level', 'experience', 'avatarUrl', 'avatarData', 'appearanceUrl', 'background', 
      'alignment', 'equipment', 'spells', 'notes'
    ];

    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        character[field] = req.body[field];
      }
    });

    if (req.body.attributes) {
      Object.keys(req.body.attributes).forEach(attr => {
        if (req.body.attributes[attr] !== undefined) {
          character.attributes[attr] = req.body.attributes[attr];
        }
      });
    }

    if (req.body.combat) {
      Object.keys(req.body.combat).forEach(stat => {
        if (req.body.combat[stat] !== undefined) {
          character.combat[stat] = req.body.combat[stat];
        }
      });
    }

    await character.save();

    res.json({
      message: 'Personagem atualizado com sucesso',
      character
    });
  } catch (error) {
    console.error('Erro ao atualizar personagem:', error);
    res.status(500).json({
      message: 'Erro interno do servidor'
    });
  }
});

router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const character = await Character.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!character) {
      return res.status(404).json({
        message: 'Personagem não encontrado'
      });
    }

    res.json({
      message: 'Personagem deletado com sucesso'
    });
  } catch (error) {
    console.error('Erro ao deletar personagem:', error);
    res.status(500).json({
      message: 'Erro interno do servidor'
    });
  }
});

router.post('/:id/heal', [
  authenticateToken,
  body('amount')
    .isInt({ min: 1 })
    .withMessage('Quantidade de cura deve ser positiva')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Dados inválidos',
        errors: errors.array()
      });
    }

    const character = await Character.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!character) {
      return res.status(404).json({
        message: 'Personagem não encontrado'
      });
    }

    const healAmount = req.body.amount;
    const newHp = Math.min(
      character.combat.currentHp + healAmount,
      character.combat.maxHp
    );

    character.combat.currentHp = newHp;
    await character.save();

    res.json({
      message: `Personagem curado em ${healAmount} HP`,
      character
    });
  } catch (error) {
    console.error('Erro ao curar personagem:', error);
    res.status(500).json({
      message: 'Erro interno do servidor'
    });
  }
});

router.post('/:id/damage', [
  authenticateToken,
  body('amount')
    .isInt({ min: 1 })
    .withMessage('Quantidade de dano deve ser positiva')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Dados inválidos',
        errors: errors.array()
      });
    }

    const character = await Character.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!character) {
      return res.status(404).json({
        message: 'Personagem não encontrado'
      });
    }

    const damageAmount = req.body.amount;
    const newHp = Math.max(character.combat.currentHp - damageAmount, 0);

    character.combat.currentHp = newHp;
    await character.save();

    res.json({
      message: `Personagem sofreu ${damageAmount} de dano`,
      character
    });
  } catch (error) {
    console.error('Erro ao causar dano:', error);
    res.status(500).json({
      message: 'Erro interno do servidor'
    });
  }
});

module.exports = router;
