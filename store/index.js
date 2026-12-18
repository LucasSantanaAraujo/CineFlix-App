import React, { createContext, useReducer } from 'react';
import {
    SET_TRENDING, SET_UPCOMING, SET_TOP_RATED,
    SET_MOVIE_DETAILS, SET_MOVIE_CAST, SET_SIMILAR_MOVIES,
    SET_PERSON_DETAILS, SET_PERSON_MOVIES,
    SET_SEARCH_RESULTS, CLEAR_SEARCH,
    SET_USER, LOGOUT, SET_WATCHLIST, ADD_TO_WATCHLIST, REMOVE_FROM_WATCHLIST,
    SET_REVIEWS, ADD_REVIEW, DELETE_REVIEW,
    SET_ACTION_MOVIES, SET_COMEDY_MOVIES, SET_HORROR_MOVIES,
} from './actions';

const initialState = {
    trending: [],
    upcoming: [],
    topRated: [],
    actionMovies: [],
    comedyMovies: [],
    horrorMovies: [],

    currentMovie: {},
    currentCast: [],
    currentSimilar: [],
    currentReviews: [],

    currentPerson: {},
    currentPersonMovies: [],

    searchResults: [],

    user: null,
    watchlist: [],
};

export const AppContext = createContext(initialState);

export const reducer = (state, action) => {
    switch (action.type) {
        case SET_TRENDING: return { ...state, trending: action.payload };
        case SET_UPCOMING: return { ...state, upcoming: action.payload };
        case SET_TOP_RATED: return { ...state, topRated: action.payload };
        case SET_ACTION_MOVIES: return { ...state, actionMovies: action.payload };
        case SET_COMEDY_MOVIES: return { ...state, comedyMovies: action.payload };
        case SET_HORROR_MOVIES: return { ...state, horrorMovies: action.payload };

        case SET_MOVIE_DETAILS: return { ...state, currentMovie: action.payload };
        case SET_MOVIE_CAST: return { ...state, currentCast: action.payload };
        case SET_SIMILAR_MOVIES: return { ...state, currentSimilar: action.payload };

        case SET_PERSON_DETAILS: return { ...state, currentPerson: action.payload };
        case SET_PERSON_MOVIES: return { ...state, currentPersonMovies: action.payload };

        case SET_SEARCH_RESULTS: return { ...state, searchResults: action.payload };
        case CLEAR_SEARCH: return { ...state, searchResults: [] };

        case SET_USER: return { ...state, user: action.payload };
        case LOGOUT: return { ...state, user: null, watchlist: [] };

        case SET_WATCHLIST: return { ...state, watchlist: action.payload };
        case ADD_TO_WATCHLIST:
            return { ...state, watchlist: [action.payload, ...state.watchlist] };
        case REMOVE_FROM_WATCHLIST:
            return {
                ...state,
                watchlist: state.watchlist.filter(item => item.movie_id !== action.payload),
            };

        case SET_REVIEWS: return { ...state, currentReviews: action.payload };
        case ADD_REVIEW:
            return { ...state, currentReviews: [action.payload, ...state.currentReviews] };
        case DELETE_REVIEW:
            return {
                ...state,
                currentReviews: state.currentReviews.filter(review => review.id !== action.payload),
            };

        default: return state;
    }
};

export const AppProvider = ({ children }) => {
    const [state, dispatch] = useReducer(reducer, initialState);

    return (
        <AppContext.Provider value={{ state, dispatch }}>
            {children}
        </AppContext.Provider>
    );
};
