import { reducer } from './index';
import {
    SET_TRENDING,
    ADD_TO_WATCHLIST,
    REMOVE_FROM_WATCHLIST,
    DELETE_REVIEW,
    LOGOUT,
} from './actions';

describe('App reducer', () => {
    it('stores the trending movies', () => {
        const newState = reducer(
            { trending: [] },
            { type: SET_TRENDING, payload: [{ id: 1, title: 'Test Movie' }] }
        );

        expect(newState.trending).toHaveLength(1);
        expect(newState.trending[0].title).toBe('Test Movie');
    });

    it('adds a movie to the top of the watchlist', () => {
        const newState = reducer(
            { watchlist: [{ movie_id: 2, title: 'Older Movie' }] },
            { type: ADD_TO_WATCHLIST, payload: { movie_id: 1, title: 'Newer Movie' } }
        );

        expect(newState.watchlist[0].title).toBe('Newer Movie');
        expect(newState.watchlist).toHaveLength(2);
    });

    it('removes a movie from the watchlist by its movie id', () => {
        const newState = reducer(
            { watchlist: [{ movie_id: 1 }, { movie_id: 2 }] },
            { type: REMOVE_FROM_WATCHLIST, payload: 1 }
        );

        expect(newState.watchlist).toEqual([{ movie_id: 2 }]);
    });

    it('removes a review by its id', () => {
        const newState = reducer(
            { currentReviews: [{ id: 'a' }, { id: 'b' }] },
            { type: DELETE_REVIEW, payload: 'a' }
        );

        expect(newState.currentReviews).toEqual([{ id: 'b' }]);
    });

    it('clears the user and the watchlist on logout', () => {
        const newState = reducer(
            { user: { id: 1 }, watchlist: [{ movie_id: 1 }] },
            { type: LOGOUT }
        );

        expect(newState.user).toBe(null);
        expect(newState.watchlist).toEqual([]);
    });
});
