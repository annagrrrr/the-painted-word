const mongoose = require('mongoose');

const ideaSchema = new mongoose.Schema({
  category: {
    type: String,
    enum: ['abstract', 'conceptual', 'detailed'],
    required: true
  },
  idea: {
    type: String,
    required: true,
    trim: true
  },
  tags: [{
    type: String,
    lowercase: true,
    trim: true
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Idea', ideaSchema);
