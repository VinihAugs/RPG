const mongoose = require('mongoose');

const videoTavernSchema = new mongoose.Schema({
  video: {
    type: String,
    required: true,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  collection: 'video_tavern'
});

videoTavernSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

const VideoTavern = mongoose.model('VideoTavern', videoTavernSchema, 'video_tavern');

module.exports = VideoTavern;

