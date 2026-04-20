/**
 * Formatting Utilities
 * 
 * WHY: Centralizes data formatting logic so UI components remain
 * focused on rendering. Makes date and measurement formatting
 * consistent across the entire application.
 */

/**
 * Format a Firestore timestamp or Date to a readable date string.
 * Handles both Firestore Timestamp objects and JS Date objects.
 * 
 * @param {object|Date|null} timestamp - Firestore timestamp or Date
 * @param {object} options - Intl.DateTimeFormat options
 * @returns {string} Formatted date string
 */
export const formatDate = (timestamp, options = {}) => {
  if (!timestamp) return 'N/A';

  // Firestore timestamps have a .toDate() method
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);

  const defaultOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    ...options,
  };

  return new Intl.DateTimeFormat('en-US', defaultOptions).format(date);
};

/**
 * Format a measurement value with unit.
 * @param {number} value - Measurement value
 * @param {string} unit - Unit of measurement (default: 'cm')
 * @returns {string} Formatted measurement (e.g., "175 cm")
 */
export const formatMeasurement = (value, unit = 'cm') => {
  if (!value && value !== 0) return '—';
  return `${Number(value).toFixed(0)} ${unit}`;
};

/**
 * Capitalize the first letter of a string.
 * @param {string} str - Input string
 * @returns {string} Capitalized string
 */
export const capitalize = (str) => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
};

/**
 * Format a body shape value to display label.
 * Handles hyphenated values like "inverted-triangle".
 * @param {string} shape - Body shape value
 * @returns {string} Display-friendly label
 */
export const formatBodyShape = (shape) => {
  if (!shape) return 'Not set';
  return shape
    .split('-')
    .map((word) => capitalize(word))
    .join(' ');
};

/**
 * Truncate a string to a maximum length with ellipsis.
 * @param {string} str - Input string
 * @param {number} maxLength - Maximum characters
 * @returns {string} Truncated string
 */
export const truncate = (str, maxLength = 50) => {
  if (!str) return '';
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength).trim() + '…';
};

/**
 * Format tags array to a display string.
 * @param {string[]} tags - Array of tag strings
 * @returns {string} Comma-separated tags or placeholder
 */
export const formatTags = (tags) => {
  if (!tags || tags.length === 0) return 'No tags';
  return tags.join(', ');
};

/**
 * Generate initials from a display name (for avatar fallback).
 * @param {string} name - User's display name
 * @returns {string} Up to 2 character initials
 */
export const getInitials = (name) => {
  if (!name) return '?';
  return name
    .split(' ')
    .map((word) => word.charAt(0))
    .slice(0, 2)
    .join('')
    .toUpperCase();
};
