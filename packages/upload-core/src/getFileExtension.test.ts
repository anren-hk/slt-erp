import { it, expect } from '@jest/globals';
import { getFileExtension } from './getFileExtension';

// Returns the correct file extension for a file name with a single extension
it('should return the correct file extension for a file name with a single extension', () => {
  const fileName = 'file.txt';
  const result = getFileExtension(fileName);
  expect(result).toBe('txt');
});

it('should return the correct file extension for a file name with multiple extensions', () => {
  const fileName = 'file.tar.gz';
  const result = getFileExtension(fileName);
  expect(result).toBe('gz');
});

it('should return the correct file extension for a file name with uppercase extensions', () => {
  const fileName = 'file.TXT';
  const result = getFileExtension(fileName);
  expect(result).toBe('txt');
});

// Returns an empty string for an empty file name
it('should return an empty string for an empty file name', () => {
  const fileName = '';
  const result = getFileExtension(fileName);
  expect(result).toBe('');
});

// Returns an empty string for a file name with only a dot
it('should return an empty string for a file name with only a dot', () => {
  const fileName = '.';
  const result = getFileExtension(fileName);
  expect(result).toBe('');
});
