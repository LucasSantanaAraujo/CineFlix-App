import { image185, image342, image500, fallbackMoviePoster, apiBaseUrl } from '../api/MovieDB';

describe('TMDB image helpers and endpoints', () => {
    it('builds the full image URL for each supported size', () => {
        const path = '/poster.jpg';

        expect(image185(path)).toBe('https://image.tmdb.org/t/p/w185/poster.jpg');
        expect(image342(path)).toBe('https://image.tmdb.org/t/p/w342/poster.jpg');
        expect(image500(path)).toBe('https://image.tmdb.org/t/p/w500/poster.jpg');
    });

    it('returns null when no path is given', () => {
        expect(image500(null)).toBe(null);
        expect(image500(undefined)).toBe(null);
        expect(image500('')).toBe(null);
    });

    it('exposes the TMDB base URL', () => {
        expect(apiBaseUrl).toBe('https://api.themoviedb.org/3');
    });

    it('uses a valid URL as the poster fallback', () => {
        expect(fallbackMoviePoster).toEqual(expect.stringContaining('https://'));
    });
});
