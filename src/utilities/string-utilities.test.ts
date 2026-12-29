import {
  formatDate,
  getIdFromUrl,
  getResourceImageUrl,
  getResourcePath,
  IMAGE_BASE_URL,
  transformKeyToLabel,
} from './string-utilities';

describe('string utilities', () => {
  describe('getIdFromUrl', () => {
    it('returns the last path segment from a URL with trailing slash', () => {
      expect(getIdFromUrl('https://swapi.dev/api/films/1/')).toBe('1');
    });

    it('returns the last path segment from a URL without trailing slash', () => {
      expect(getIdFromUrl('https://swapi.dev/api/people/42')).toBe('42');
    });

    it.each([undefined, null, ''])('returns undefined for %o', (value) => {
      expect(getIdFromUrl(value)).toBeUndefined();
    });
  });

  describe('getResourcePath', () => {
    it('maps a SWAPI URL to an app route', () => {
      expect(getResourcePath('starships', 'https://swapi.dev/api/starships/12/')).toBe(
        '/starships/12'
      );
    });
  });

  describe('getResourceImageUrl', () => {
    it('builds the image URL from the resource type and ID', () => {
      expect(getResourceImageUrl('planets', '3')).toBe(`${IMAGE_BASE_URL}/planets/3.jpg`);
    });
  });

  describe('formatDate', () => {
    it('formats an ISO date to DD.MM.YYYY', () => {
      expect(formatDate('1977-05-25')).toBe('25.05.1977');
    });

    it('formats an ISO timestamp', () => {
      expect(formatDate('2014-12-10T14:23:31.880000Z')).toBe('10.12.2014');
    });

    it.each(['', 'not a date'])('returns a dash for %o', (value) => {
      expect(formatDate(value)).toBe('-');
    });
  });

  describe('transformKeyToLabel', () => {
    it('capitalizes the first letter', () => {
      expect(transformKeyToLabel('name')).toBe('Name');
    });

    it('replaces underscores with spaces', () => {
      expect(transformKeyToLabel('release_date')).toBe('Release date');
    });

    it('handles multiple underscores', () => {
      expect(transformKeyToLabel('created_at_time')).toBe('Created at time');
    });
  });
});
