import React, { useState, useEffect, useCallback } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import Register from './components/Register';
import Login from './components/Login';
import astralLogo from './logo.png';
import './App.css';

const Navigation = () => {
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    window.location.href = '/login';
  };

  return (
    <nav className="app-nav">
      <div className="nav-brand">
        <img src={astralLogo} alt="Astral Logo" className="logo" />
        <span className="brand-text">ASTRAL</span>
      </div>
      <div className="nav-links">
        <button onClick={handleLogout} className="logout-btn">Logout</button>
      </div>
    </nav>
  );
};

const EditMovieModal = ({ movie, onClose, onSave }) => {
  const [movieData, setMovieData] = useState({ ...movie });
  const [previewUrl, setPreviewUrl] = useState(movie.imageUrl ? `http://localhost:5000${movie.imageUrl}` : null);
  const [newImage, setNewImage] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setMovieData({ ...movieData, [name]: value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('Please upload an image file');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        alert('File size should be less than 5MB');
        return;
      }

      setNewImage(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    
    Object.keys(movieData).forEach(key => {
      if (key !== 'image' && key !== 'imageUrl') {
        formData.append(key, movieData[key]);
      }
    });

    if (newImage) {
      formData.append('image', newImage);
    }

    await onSave(formData, movieData._id);
  };

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  return (
    <>
      <div className="overlay" onClick={onClose}></div>
      <div className="modal">
        <h2>Edit Movie</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Title</label>
            <input
              type="text"
              name="title"
              value={movieData.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Director</label>
            <input
              type="text"
              name="director"
              value={movieData.director}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Genre</label>
            <input
              type="text"
              name="genre"
              value={movieData.genre}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Watch Date</label>
            <input
              type="date"
              name="watchDate"
              value={movieData.watchDate ? movieData.watchDate.split('T')[0] : ''}
              onChange={handleChange}
              required
              style={{ color: 'gray' }}
            />
          </div>

          <div className="form-group">
            <label>Rating</label>
            <select
              name="rating"
              value={movieData.rating}
              onChange={handleChange}
              className="dropdown-select"
            >
              {[1, 2, 3, 4, 5].map(num => (
                <option key={num} value={num}>{num} Stars</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Review</label>
            <textarea
              name="review"
              value={movieData.review}
              onChange={handleChange}
              rows="6"
              placeholder="Write your review here..."
            />
          </div>

          <div className="form-group">
            <label>Movie Poster</label>
            <input
              type="file"
              onChange={handleImageChange}
              accept="image/*"
              className="file-input"
            />
            {previewUrl && (
              <div className="image-preview">
                <img src={previewUrl} alt="Preview" />
              </div>
            )}
          </div>

          <button type="submit" className="submit-btn">Save Changes</button>
          <button type="button" onClick={onClose} className="cancel-btn">Cancel</button>
        </form>
      </div>
    </>
  );
};

const MovieForm = ({ onSubmit }) => {
  const [movieData, setMovieData] = useState({
    title: '',
    watchDate: '',
    rating: 5,
    review: '',
    genre: '',
    director: '',
    watchStatus: 'watched',
    personalNotes: '',
    image: null
  });
  const [preview, setPreview] = useState(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('Please upload an image file');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        alert('File size should be less than 5MB');
        return;
      }

      setMovieData({ ...movieData, image: file });
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    
    Object.keys(movieData).forEach(key => {
      if (key !== 'image') {
        formData.append(key, movieData[key]);
      }
    });

    if (movieData.image) {
      formData.append('image', movieData.image);
    }

    try {
      await onSubmit(formData);
      setMovieData({
        title: '',
        watchDate: '',
        rating: 5,
        review: '',
        genre: '',
        director: '',
        watchStatus: 'watched',
        personalNotes: '',
        image: null
      });
      if (preview) {
        URL.revokeObjectURL(preview);
      }
      setPreview(null);
    } catch (error) {
      console.error('Error submitting form:', error);
      alert('Error submitting form. Please try again.');
    }
  };

  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  return (
    <form onSubmit={handleSubmit} className="movie-form">
      <div className="form-columns">
        <div className="form-left">
          <div className="form-group">
            <label>Title</label>
            <input
              type="text"
              value={movieData.title}
              onChange={(e) => setMovieData({ ...movieData, title: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label>Director</label>
            <input
              type="text"
              value={movieData.director}
              onChange={(e) => setMovieData({ ...movieData, director: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Genre</label>
            <input
              type="text"
              value={movieData.genre}
              onChange={(e) => setMovieData({ ...movieData, genre: e.target.value })}
              placeholder="e.g., Action, Drama"
            />
          </div>

          <div className="form-group">
            <label>Watch Date</label>
            <input
              type="date"
              value={movieData.watchDate}
              onChange={(e) => setMovieData({ ...movieData, watchDate: e.target.value })}
              required
              style={{ color: 'gray' }}
            />
          </div>
        </div>

        <div className="form-right">
          <div className="form-group">
            <label>Rating</label>
            <select
              value={movieData.rating}
              onChange={(e) => setMovieData({ ...movieData, rating: parseInt(e.target.value) })}
              style={{ color: 'gray', width: '95%' }}
            >
              {[1, 2, 3, 4, 5].map(num => (
                <option key={num} value={num}>{num} Stars</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Review</label>
            <textarea
              value={movieData.review}
              onChange={(e) => setMovieData({ ...movieData, review: e.target.value })}
              rows="6"
              placeholder="Write your review here..."
            />
          </div>

          <div className="form-group">
            <label>Movie Poster</label>
            <input
              type="file"
              onChange={handleImageChange}
              accept="image/*"
              className="file-input"
            />
            {preview && (
              <div className="image-preview">
                <img src={preview} alt="Preview" />
              </div>
            )}
          </div>
        </div>
      </div>

      <button type="submit" className="submit-btn" style={{ fontFamily: 'Poppins, sans-serif', fontWeight: "bold" }}>
        Add Movie
      </button>
    </form>
  );
};

const MovieList = ({ movies, onEdit, onDelete }) => {
  const sortedMovies = [...movies].sort((a, b) => new Date(b.watchDate) - new Date(a.watchDate));

  return (
    <div className="movie-grid">
      <h1>Your Reviews</h1>
      {sortedMovies.map(movie => (
        <div key={movie._id} className="movie-card">
          {movie.imageUrl && (
            <div className="movie-image">
              <img 
                src={`http://localhost:5000${movie.imageUrl}`}
                alt={movie.title}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = '/placeholder-movie.jpg';
                }}
              />
            </div>
          )}
          <div className="movie-content">
            <h3>{movie.title}</h3>
            <p className="movie-director">Director: {movie.director}</p>
            <p className="movie-date">
              Watched {new Date(movie.watchDate).toLocaleDateString('en-GB', 
              { day: '2-digit', month: 'short', year: 'numeric' })}
            </p>
            <p className="movie-genre">Genre: {movie.genre}</p>
            <p className="movie-rating">{'★'.repeat(movie.rating)}</p>
            <p className="movie-review">{movie.review}</p>
            <button onClick={() => onEdit(movie)} className="edit-btn">Edit</button>
            <button onClick={() => onDelete(movie._id)} className="delete-btn">Delete</button>
          </div>
        </div>
      ))}
    </div>
  );
};

const MovieDiaryContent = ({ movies, handleAddMovie, handleEditMovie, handleDeleteMovie, selectedMovie, setSelectedMovie, updateMovie }) => {
  return (
    <div className="app-container">
      <Navigation />
      <h1 style={{ color: '#2d1c7f' }}>Add a new movie</h1>
      <MovieForm onSubmit={handleAddMovie} />
      <MovieList movies={movies} onEdit={handleEditMovie} onDelete={handleDeleteMovie} />
      {selectedMovie && (
        <EditMovieModal
          movie={selectedMovie}
          onClose={() => setSelectedMovie(null)}
          onSave={updateMovie}
        />
      )}
    </div>
  );
};

const ProtectedRoute = ({ children }) => {
  const isAuthenticated = !!localStorage.getItem('token');
  return isAuthenticated ? children : <Navigate to="/login" />;
};

const App = () => {
  const [movies, setMovies] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));

  const fetchMovies = useCallback(async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/movies', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMovies(response.data);
    } catch (error) {
      console.error('Error fetching movies:', error);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      fetchMovies();
    }
  }, [token, fetchMovies]);

  const handleAddMovie = async (formData) => {
    try {
      const response = await axios.post('http://localhost:5000/api/movies', formData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      setMovies([...movies, response.data]);
    } catch (error) {
      console.error('Error adding movie:', error);
      throw error;
    }
  };

  const handleEditMovie = (movie) => {
    setSelectedMovie(movie);
  };

  const updateMovie = async (formData, id) => {
    try {
      const response = await axios.put(
        `http://localhost:5000/api/movies/${id}`,
        formData,
        {
          headers: { 
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        }
      );
      setMovies(movies.map(movie => (movie._id === id ? response.data : movie)));
      setSelectedMovie(null);
    } catch (error) {
      console.error('Error updating movie:', error);
      throw error;
    }
  };

  const handleDeleteMovie = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/movies/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMovies(movies.filter(movie => movie._id !== id));
    } catch (error) {
      console.error('Error deleting movie:', error);
    }
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login setToken={setToken} />} />
        <Route path="/register" element={<Register setToken={setToken} />} />
        <Route
          path="/movies"
          element={
            <ProtectedRoute>
              <MovieDiaryContent
                movies={movies}
                handleAddMovie={handleAddMovie}
                handleEditMovie={handleEditMovie}
                handleDeleteMovie={handleDeleteMovie}
                selectedMovie={selectedMovie}
                setSelectedMovie={setSelectedMovie}
                updateMovie={updateMovie}
              />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
};

export default App;