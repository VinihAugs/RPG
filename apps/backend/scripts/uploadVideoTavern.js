require('dotenv').config({ path: './config.env' });
const mongoose = require('mongoose');
const VideoTavern = require('../models/VideoTavern');
const path = require('path');
const fs = require('fs');

// Caminho do vídeo (ajuste conforme necessário)
const VIDEO_PATH = path.join(__dirname, '../../frontend/src/assets/video/Cozy Pixel Tavern Nights 🎮🔥 Medieval Chill Music, Fireplace Ambience & Study Vibes.publer.com.mp4');

async function uploadVideo() {
  try {
    // Conectar ao MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Conectado ao MongoDB');

    // Verificar se o arquivo existe
    if (!fs.existsSync(VIDEO_PATH)) {
      console.error('❌ Arquivo de vídeo não encontrado:', VIDEO_PATH);
      console.log('💡 Por favor, verifique o caminho do vídeo no script');
      process.exit(1);
    }

    // Para vídeos grandes, vamos armazenar o caminho relativo
    // Em produção, você pode querer usar GridFS ou um serviço de armazenamento
    const videoPath = '/assets/video/Cozy Pixel Tavern Nights 🎮🔥 Medieval Chill Music, Fireplace Ambience & Study Vibes.publer.com.mp4';

    // Buscar ou criar registro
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

    // Fechar conexão
    await mongoose.connection.close();
    console.log('✅ Conexão fechada');
    process.exit(0);
  } catch (error) {
    console.error('❌ Erro ao fazer upload do vídeo:', error);
    process.exit(1);
  }
}

uploadVideo();

