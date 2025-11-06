const express = require('express');
const VideoTavern = require('../models/VideoTavern');
const { authenticateToken } = require('../middleware/auth');
const router = express.Router();
const DRIVE_VIDEO_URL = 'https://youtu.be/Qg333ef7fJ4';

// @route   GET /api/video-tavern
// @desc    Obter vídeo da taverna
// @access  Public (pode ser alterado para Private se necessário)
router.get('/', async (req, res) => {
  try {
    let videoTavern = await VideoTavern.findOne();
    
    // Se não existir, criar um registro vazio
    if (!videoTavern) {
      videoTavern = new VideoTavern({
        video: DRIVE_VIDEO_URL
      });
      await videoTavern.save();
    }

    const videoUrl = videoTavern.video && videoTavern.video.startsWith('http')
      ? videoTavern.video
      : DRIVE_VIDEO_URL;
    
    res.json({
      success: true,
      video: videoUrl
    });
  } catch (error) {
    console.error('Erro ao buscar vídeo da taverna:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao buscar vídeo da taverna',
      error: error.message
    });
  }
});

// @route   PUT /api/video-tavern
// @desc    Atualizar vídeo da taverna
// @access  Private (requer autenticação)
router.put('/', authenticateToken, async (req, res) => {
  try {
    const { video } = req.body;
    
    if (!video) {
      return res.status(400).json({
        success: false,
        message: 'Caminho do vídeo é obrigatório'
      });
    }
    
    let videoTavern = await VideoTavern.findOne();
    
    if (!videoTavern) {
      videoTavern = new VideoTavern({
        video: video
      });
    } else {
      videoTavern.video = video;
    }
    
    await videoTavern.save();
    
    res.json({
      success: true,
      message: 'Vídeo da taverna atualizado com sucesso',
      video: videoTavern.video
    });
  } catch (error) {
    console.error('Erro ao atualizar vídeo da taverna:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao atualizar vídeo da taverna',
      error: error.message
    });
  }
});

module.exports = router;

