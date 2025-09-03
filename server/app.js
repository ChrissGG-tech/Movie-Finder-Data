


require('dotenv').config(); // Load environment variables from .env file
var morgan = require('morgan'); // HTTP request logger middleware
const express = require('express'); // Import Express framework
const axios = require('axios'); // Import Axios for HTTP requests
const url = "http://www.omdbapi.com/"; // OMDB API base URL
const app = express(); // Create Express app instance
const fs = require('fs'); // Import File System module


const movieCache = {}; // In-memory cache for movie data



app.get('/', (req, res) => { // Define route for root URL
  const key = req.query.i || req.query.t; // Use IMDb ID or title as cache key

  // First, check if the movie is in our cache.
  if (movieCache[key]) { // If movie is cached
    console.log('Serving from cache:', key); // Log cache hit
    return res.json(movieCache[key]); // Return cached data
  } else { // If not cached
    console.log('Not in cache. Fetching from OMDb API...'); // Log cache miss
    // Build parameters for OMDb API request
    const params = {
      apikey: process.env.API_KEY, // API key from environment variables
    };
    if (req.query.i) {
      params.i = req.query.i; // Add IMDb ID if present
    } else if (req.query.t) {
      params.t = req.query.t; // Add title if present
    }
    // Make the API call
    axios.get(url, { params })
      .then(response => { // On success
        movieCache[key] = response.data; // Cache the response data
        console.log('Saved to cache:', key); // Log cache save
        res.json(response.data); // Send data to client
      })
      .catch(error => { // On error
        console.error(error.message); // Log error
        res.status(500).send('Error fetching data from OMDb'); // Send error response
      });
  }
});

// When making calls to the OMDB API make sure to append the '&apikey=...' parameter // Reminder for API usage
module.exports = app;

