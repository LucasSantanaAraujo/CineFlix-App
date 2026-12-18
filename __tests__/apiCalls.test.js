import axios from 'axios';
import { fetchMovieDetails } from '../api/MovieDB';

jest.mock('axios');

describe('TMDB API calls', () => {
    afterEach(() => {
        jest.resetAllMocks();
    });

    it('returns the movie data on success', async () => {
        const movie = {
            id: 123,
            title: 'Test Movie',
            overview: 'A test description.',
        };

        axios.request.mockResolvedValue({ data: movie });

        const result = await fetchMovieDetails(123);

        expect(result).toEqual(movie);
        expect(axios.request).toHaveBeenCalledTimes(1);
    });

    it('returns an empty object when the request fails', async () => {
        axios.request.mockRejectedValue(new Error('Network error'));

        const result = await fetchMovieDetails(999);

        expect(result).toEqual({});
    });
});
