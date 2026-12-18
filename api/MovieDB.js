import axios from 'axios';
import { apiKey } from '../constants';

export const apiBaseUrl = 'https://api.themoviedb.org/3';

const trendingMoviesEndpoint = `${apiBaseUrl}/trending/movie/day?api_key=${apiKey}`;
const upComingMoviesEndpoint = `${apiBaseUrl}/movie/upcoming?api_key=${apiKey}`;
const topRatedMoviesEndpoint = `${apiBaseUrl}/movie/top_rated?api_key=${apiKey}`;
const searchMoviesEndpoint = `${apiBaseUrl}/search/movie?api_key=${apiKey}`;

// TMDB genre ids: 28 = Action, 35 = Comedy, 27 = Horror.
const actionMoviesEndpoint = `${apiBaseUrl}/discover/movie?api_key=${apiKey}&with_genres=28`;
const comedyMoviesEndpoint = `${apiBaseUrl}/discover/movie?api_key=${apiKey}&with_genres=35`;
const horrorMoviesEndpoint = `${apiBaseUrl}/discover/movie?api_key=${apiKey}&with_genres=27`;

const movieDetailsEndpoint = id => `${apiBaseUrl}/movie/${id}?api_key=${apiKey}`;
const movieCreditsEndpoint = id => `${apiBaseUrl}/movie/${id}/credits?api_key=${apiKey}`;
const similarMoviesEndpoint = id => `${apiBaseUrl}/movie/${id}/similar?api_key=${apiKey}`;
const personDetailsEndpoint = id => `${apiBaseUrl}/person/${id}?api_key=${apiKey}`;
const personMoviesEndpoint = id => `${apiBaseUrl}/person/${id}/movie_credits?api_key=${apiKey}`;

export const image500 = path => (path ? `https://image.tmdb.org/t/p/w500${path}` : null);
export const image342 = path => (path ? `https://image.tmdb.org/t/p/w342${path}` : null);
export const image185 = path => (path ? `https://image.tmdb.org/t/p/w185${path}` : null);

export const fallbackMoviePoster = 'https://i.ibb.co/G9DC8S0/undraw-Movie-reel-9-in-2.png';
export const fallbackPersonImage = 'https://i.ibb.co/4Vq7W3k/undraw-actor-re-y5a9.png';

// Every request resolves to an empty object on failure, so each screen can
// render its empty state instead of crashing on a network error.
const apiCall = async (endpoint, params) => {
    try {
        const response = await axios.request({
            method: 'GET',
            url: endpoint,
            params: params || {},
        });
        return response.data;
    } catch (error) {
        console.warn(`TMDB request failed: ${error.message}`);
        return {};
    }
};

export const fetchTrendingMovies = () => apiCall(trendingMoviesEndpoint);
export const fetchUpComingMovies = () => apiCall(upComingMoviesEndpoint);
export const fetchTopRatedMovies = () => apiCall(topRatedMoviesEndpoint);
export const fetchActionMovies = () => apiCall(actionMoviesEndpoint);
export const fetchComedyMovies = () => apiCall(comedyMoviesEndpoint);
export const fetchHorrorMovies = () => apiCall(horrorMoviesEndpoint);

export const fetchMovieDetails = id => apiCall(movieDetailsEndpoint(id));
export const fetchMovieCredits = id => apiCall(movieCreditsEndpoint(id));
export const fetchSimilarMovies = id => apiCall(similarMoviesEndpoint(id));
export const fetchPersonDetails = id => apiCall(personDetailsEndpoint(id));
export const fetchPersonMovies = id => apiCall(personMoviesEndpoint(id));
export const searchMovies = params => apiCall(searchMoviesEndpoint, params);
