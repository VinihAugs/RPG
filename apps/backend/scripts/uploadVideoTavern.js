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
    const videoPath = YOUTUBE_VIDEO_URL;

    let videoTavern = await VideoTavern.findOne();
    
    if (!videoTavern) {
      videoTavern = new VideoTavern({
        video: videoPath
      });
    } else {
      videoTavern.video = videoPath;
    }

    await videoTavern.save();

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Erro ao fazer upload do vídeo:', error);
    process.exit(1);
  }
}

uploadVideo();

