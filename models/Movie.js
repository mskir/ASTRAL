const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: true 
  },
  watchDate: { 
    type: Date, 
    required: true 
  },
  rating: { 
    type: Number, 
    min: 1, 
    max: 5 
  },
  review: String,
  genre: String,  
  director: String,
  watchStatus: {
    type: String,
    enum: ['watched', 'want-to-watch', 'currently-watching'],
    default: 'watched'
  },
  personalNotes: String,
  imageUrl: {
    type: String
  },
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User',
    required: true 
  }
}, { 
  timestamps: true 
});

movieSchema.index({ userId: 1 });

const Movie = mongoose.model('Movie', movieSchema);
module.exports = Movie;