require('dotenv').config({ path: './config.env' });
const mongoose = require('mongoose');
const VideoTavern = require('../models/VideoTavern');
const YOUTUBE_VIDEO_URL = 'https://youtu.be/Qg333ef7fJ4';

async function uploadVideo() {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Conectado ao MongoDB');

    const videoPath = YOUTUBE_VIDEO_URL;

    let videoTavern = await VideoTavern.findOne();
    
    if (!videoTavern) {
      videoTavern = new VideoTavern({
        video: videoPath
      });
      console.log('📝 Criando novo registro de vídeo da taverna');
    } else {
      videoTavern.video = videoPath;
      console.log('📝 Atualizando registro existente de vídeo da taverna');
    }

    await videoTavern.save();
    console.log('✅ Vídeo da taverna salvo com sucesso!');
    console.log('📁 Caminho:', videoPath);

    await mongoose.connection.close();
    console.log('✅ Conexão fechada');
    process.exit(0);
  } catch (error) {
    console.error('❌ Erro ao fazer upload do vídeo:', error);
    process.exit(1);
  }
}

uploadVideo();

