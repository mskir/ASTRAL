const express = require('express');
const router = express.Router();
const Movie = require('../models/Movie');
const auth = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const storage = multer.diskStorage({
  destination: './uploads/',
  filename: function (req, file, cb) {
    cb(null, 'movie-' + Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, 
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('Only image files are allowed!'));
  },
}).single('image');

const deleteFile = (filePath) => {

  const cleanPath = filePath.startsWith('/') ? filePath.slice(1) : filePath;
  const absolutePath = path.join(__dirname, '..', cleanPath);
  
  if (fs.existsSync(absolutePath)) {
    fs.unlink(absolutePath, (err) => {
      if (err) console.error('Error deleting file:', err);
    });
  }
};

router.get('/', auth, async (req, res) => {
  try {
    const movies = await Movie.find({ userId: req.user.id }).sort({ watchDate: -1 });
    res.json(movies);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/', auth, async (req, res) => {
  upload(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ message: err.message });
    }

    try {
      const movieData = {
        ...req.body,
        userId: req.user.id,
      };

      if (req.file) {
        movieData.imageUrl = `/uploads/${req.file.filename}`;
      }

      const movie = new Movie(movieData);
      const savedMovie = await movie.save();
      res.status(201).json(savedMovie);
    } catch (error) {
      if (req.file) {
        deleteFile(`/uploads/${req.file.filename}`);
      }
      res.status(400).json({ message: error.message });
    }
  });
});

router.get('/:id', auth, async (req, res) => {
  try {
    const movie = await Movie.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!movie) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    res.json(movie);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:id', auth, async (req, res) => {
  upload(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ message: err.message });
    }

    try {

      const existingMovie = await Movie.findOne({
        _id: req.params.id,
        userId: req.user.id
      });

      if (!existingMovie) {
        return res.status(404).json({ message: 'Movie not found' });
      }

      const movieData = { ...req.body };
      
      if (req.file) {
  
        if (existingMovie.imageUrl) {
          deleteFile(existingMovie.imageUrl);
        }
        movieData.imageUrl = `/uploads/${req.file.filename}`;
      }

      const movie = await Movie.findOneAndUpdate(
        { _id: req.params.id, userId: req.user.id },
        movieData,
        { new: true }
      );

      res.json(movie);
    } catch (error) {

      if (req.file) {
        deleteFile(`/uploads/${req.file.filename}`);
      }
      res.status(400).json({ message: error.message });
    }
  });
});

router.delete('/:id', auth, async (req, res) => {
  try {
    const movie = await Movie.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!movie) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    if (movie.imageUrl) {
      deleteFile(movie.imageUrl);
    }

    await movie.deleteOne();

    res.json({ message: 'Movie deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;