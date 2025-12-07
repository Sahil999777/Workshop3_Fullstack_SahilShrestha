const API_URL = 'http://localhost:3000/movies';
const movieListDiv = document.getElementById('movie-list');
const searchInput = document.getElementById('search-input');
const form = document.getElementById('add-movie-form');
let allMovies = []; // Stores the full, unfiltered list of movies
// Function to dynamically render movies to the HTML
function renderMovies(moviesToDisplay) {
  movieListDiv.innerHTML = '';

  if (moviesToDisplay.length === 0) {
    movieListDiv.innerHTML = '<p style="text-align:center;color:#b197fc;padding:40px;">No movies found.</p>';
    return;
  }

  moviesToDisplay.forEach(movie => {
    const div = document.createElement('div');
    div.className = 'movie-item';
    div.innerHTML = `
      <p><strong>${movie.title}</strong> (${movie.year}) — ${movie.genre}</p>
      <div class="movie-actions">
        <button class="edit-btn">Edit</button>
        <button class="delete-btn">Delete</button>
      </div>
    `;

    // Edit button
    div.querySelector('.edit-btn').onclick = () => {
      const newTitle = prompt('New title:', movie.title);
      const newYear  = prompt('New year:', movie.year);
      const newGenre = prompt('New genre:', movie.genre);
      if (newTitle && newYear && newGenre) {
        updateMovie(movie.id, {
          id: movie.id,
          title: newTitle.trim(),
          year: Number(newYear),
          genre: newGenre.trim()
        });
      }
    };

    // Delete button
    div.querySelector('.delete-btn').onclick = () => {
      if (confirm(`Delete "${movie.title}"?`)) {
        deleteMovie(movie.id);
      }
    };

    movieListDiv.appendChild(div);
  });
}

// Function to fetch all movies and store them (READ)
function fetchMovies() {
  fetch(API_URL)
  .then(response => response.json())
  .then(movies => {
  allMovies = movies; // Store the full list
  renderMovies(allMovies); // Display the full list
})
  .catch(error => console.error('Error fetching movies:', error));
}
fetchMovies(); // Initial load

searchInput.addEventListener('input', function() {
  const searchTerm = searchInput.value.toLowerCase();
  // Filter the global 'allMovies' array based on title or genre match
  const filteredMovies = allMovies.filter(movie => {
  const titleMatch = movie.title.toLowerCase().includes(searchTerm);
  const genreMatch = movie.genre.toLowerCase().includes(searchTerm);
  return titleMatch || genreMatch;
});
  renderMovies(filteredMovies); // Display the filtered results
});

form.addEventListener('submit', function(event) {
  event.preventDefault();
  const newMovie = {
  title: document.getElementById('title').value,
  genre: document.getElementById('genre').value,
  year: parseInt(document.getElementById('year').value)
};
fetch(API_URL, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(newMovie),
})
  .then(response => {
  if (!response.ok) throw new Error('Failed to add movie');
  return response.json();
})
  .then(() => {
  this.reset();
  fetchMovies(); // Refresh the list
})
  .catch(error => console.error('Error adding movie:', error));
});


// Function to collect new data
function editMoviePrompt(id, currentTitle, currentYear, currentGenre) {
  const newTitle = prompt('Enter new Title:', currentTitle);
  const newYearStr = prompt('Enter new Year:', currentYear);
  const newGenre = prompt('Enter new Genre:', currentGenre);
  if (newTitle && newYearStr && newGenre) {
  const updatedMovie = {
    id: id,
    title: newTitle,
    year: parseInt(newYearStr),
    genre: newGenre
  };
  updateMovie(id, updatedMovie);
}
}

// Function to send PUT request
function updateMovie(movieId, updatedMovieData) {
  fetch(`${API_URL}/${encodeURIComponent(movieId)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updatedMovieData)
  })
  .then(res => {
    if (!res.ok) throw new Error('Update failed');
    return res.json();
  })
  .then(() => fetchMovies())
  .catch(err => {
    console.error(err);
    alert('Could not update');
  });
}

function deleteMovie(movieId) {
  fetch(`${API_URL}/${encodeURIComponent(movieId)}`, {
    method: 'DELETE'
  })
  .then(res => {
    if (!res.ok) throw new Error('Delete failed');
    fetchMovies();               // refresh the list
  })
  .catch(err => {
    console.error(err);
    alert('Could not delete (is json-server running?)');
  });
}