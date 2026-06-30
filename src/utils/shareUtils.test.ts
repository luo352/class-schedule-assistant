import { describe, it, expect } from 'vitest';
import { parseShareLink, generateShareLink } from './shareUtils';

describe('shareUtils', () => {
  const testCourses = [
    { name: '高等数学', teacher: '张老师', classroom: 'A101' },
    { name: '大学英语', teacher: '李老师', classroom: 'B202' },
  ];

  describe('generateShareLink', () => {
    it('should generate a valid share link with hash format', () => {
      const link = generateShareLink(testCourses);
      expect(link).toMatch(/^https?:\/\/.*\/#\/share\?data=/);
      expect(link).toContain(encodeURIComponent(JSON.stringify(testCourses)));
    });
  });

  describe('parseShareLink', () => {
    it('should parse share link with data in search params', () => {
      const encodedData = encodeURIComponent(JSON.stringify(testCourses));
      const url = `https://example.com/?data=${encodedData}`;
      
      const result = parseShareLink(url);
      expect(result).toEqual(testCourses);
    });

    it('should parse share link with data in hash params (HashRouter format)', () => {
      const encodedData = encodeURIComponent(JSON.stringify(testCourses));
      const url = `https://example.com/#/share?data=${encodedData}`;
      
      const result = parseShareLink(url);
      expect(result).toEqual(testCourses);
    });

    it('should parse share link with data in root hash params', () => {
      const encodedData = encodeURIComponent(JSON.stringify(testCourses));
      const url = `https://example.com/#/?data=${encodedData}`;
      
      const result = parseShareLink(url);
      expect(result).toEqual(testCourses);
    });

    it('should return null for links without data parameter', () => {
      const url = 'https://example.com/#/share';
      const result = parseShareLink(url);
      expect(result).toBeNull();
    });

    it('should return null for invalid data format', () => {
      const url = 'https://example.com/#/share?data=invalid-data';
      const result = parseShareLink(url);
      expect(result).toBeNull();
    });

    it('should return null for malformed URL', () => {
      const result = parseShareLink('not-a-valid-url');
      expect(result).toBeNull();
    });
  });
});