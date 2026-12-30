const express = require('express');
const User = require('../models/User');
const Character = require('../models/Character');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/users/stats
// @desc    Obter estatísticas do usuário
// @access  Private
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const userId = req.user._id;

    // Contar personagens
    const characterCount = await Character.countDocuments({ userId });

    // Buscar personagens com mais detalhes
    const characters = await Character.find({ userId })
      .select('name level class race createdAt')
      .sort({ createdAt: -1 })
      .limit(5);

    // Calcular estatísticas
    const totalLevels = characters.reduce((sum, char) => sum + char.level, 0);
    const averageLevel = characterCount > 0 ? Math.round(totalLevels / characterCount) : 0;

    // Classes mais usadas
    const classStats = await Character.aggregate([
      { $match: { userId } },
      { $group: { _id: '$class', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Raças mais usadas
    const raceStats = await Character.aggregate([
      { $match: { userId } },
      { $group: { _id: '$race', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json({
      stats: {
        characterCount,
        averageLevel,
        totalLevels,
        classStats,
        raceStats
      },
      recentCharacters: characters
    });
  } catch (error) {
    console.error('Erro ao buscar estatísticas:', error);
    res.status(500).json({
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/users/export
// @desc    Exportar dados do usuário
// @access  Private
router.get('/export', authenticateToken, async (req, res) => {
  try {
    const userId = req.user._id;

    // Buscar todos os dados do usuário
    const user = await User.findById(userId).select('-password');
    const characters = await Character.find({ userId });

    const exportData = {
      user: {
        name: user.name,
        email: user.email,
        createdAt: user.createdAt
      },
      characters: characters.map(char => ({
        name: char.name,
        race: char.race,
        class: char.class,
        level: char.level,
        experience: char.experience,
        attributes: char.attributes,
        combat: char.combat,
        background: char.background,
        alignment: char.alignment,
        equipment: char.equipment,
        spells: char.spells,
        notes: char.notes,
        createdAt: char.createdAt
      })),
      exportedAt: new Date().toISOString()
    };

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename="rpg-data-export.json"');
    res.json(exportData);
  } catch (error) {
    console.error('Erro ao exportar dados:', error);
    res.status(500).json({
      message: 'Erro interno do servidor'
    });
  }
});

module.exports = router;
