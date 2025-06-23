const mongoose = require('mongoose');

const tagSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  description: {
    type: String,
    default: ''
  },
  usageCount: {
    type: Number,
    default: 0
  }
});

module.exports = mongoose.model('Tag', tagSchema);