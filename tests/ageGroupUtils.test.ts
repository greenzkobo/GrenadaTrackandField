import { describe, it, expect } from 'vitest';
import { getAgeGroup, AGE_GROUPS, isValidAgeGroup } from '../src/lib/ageGroupUtils';

describe('ageGroupUtils', () => {
  describe('getAgeGroup', () => {
    it('should return U13 for athletes under 13', () => {
      const dob = new Date('2012-06-15');
      const perfDate = new Date('2024-05-10');
      expect(getAgeGroup(dob, perfDate)).toBe('U13');
    });

    it('should return U15 for athletes 13-14', () => {
      const dob = new Date('2010-06-15');
      const perfDate = new Date('2024-05-10');
      expect(getAgeGroup(dob, perfDate)).toBe('U15');
    });

    it('should return U17 for athletes 15-16', () => {
      const dob = new Date('2008-06-15');
      const perfDate = new Date('2024-05-10');
      expect(getAgeGroup(dob, perfDate)).toBe('U17');
    });

    it('should return U20 for athletes 17-19', () => {
      const dob = new Date('2005-06-15');
      const perfDate = new Date('2024-05-10');
      expect(getAgeGroup(dob, perfDate)).toBe('U20');
    });

    it('should return Open for athletes 20+', () => {
      const dob = new Date('2002-06-15');
      const perfDate = new Date('2024-05-10');
      expect(getAgeGroup(dob, perfDate)).toBe('Open');
    });

    it('should handle birthday edge cases correctly', () => {
      const dob = new Date('2007-05-10');
      const perfDate = new Date('2024-05-10'); // Exact birthday (age 17)
      expect(getAgeGroup(dob, perfDate)).toBe('U20');
    });
  });

  describe('AGE_GROUPS', () => {
    it('should contain all expected age groups in order', () => {
      expect(AGE_GROUPS).toEqual(['U13', 'U15', 'U17', 'U20', 'Open']);
    });
  });

  describe('isValidAgeGroup', () => {
    it('should return true for valid age groups', () => {
      expect(isValidAgeGroup('U13')).toBe(true);
      expect(isValidAgeGroup('U15')).toBe(true);
      expect(isValidAgeGroup('U17')).toBe(true);
      expect(isValidAgeGroup('U20')).toBe(true);
      expect(isValidAgeGroup('Open')).toBe(true);
    });

    it('should return false for invalid age groups', () => {
      expect(isValidAgeGroup('Invalid')).toBe(false);
      expect(isValidAgeGroup('U12')).toBe(false);
      expect(isValidAgeGroup('')).toBe(false);
    });
  });
});
