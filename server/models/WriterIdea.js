const mongoose = require('mongoose');

const writerIdeaSchema = new mongoose.Schema({
    category: {
    type: String,
    enum: [
        'character',
        'plot-twist',
        'world', 
        'dialogue',     
        'opening', 
        'ending', 
        'symbolism', 
        'conflict'
    ]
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

module.exports = mongoose.model('WriterIdea', writerIdeaSchema);
