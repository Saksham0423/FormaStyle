/**
 * Form Validation Utilities
 * 
 * WHY: Extracts validation logic from components to keep them clean.
 * Each validator returns an error message string or null if valid.
 * This pattern makes it easy to compose validations and display
 * contextual error messages in the UI.
 */

/**
 * Validate that a field is not empty.
 * @param {string} value - Field value
 * @param {string} fieldName - Human-readable field name for error message
 * @returns {string|null} Error message or null
 */
export const validateRequired = (value, fieldName = 'This field') => {
  if (!value || (typeof value === 'string' && value.trim() === '')) {
    return `${fieldName} is required`;
  }
  return null;
};

/**
 * Validate email format using a standard regex pattern.
 * @param {string} email - Email to validate
 * @returns {string|null} Error message or null
 */
export const validateEmail = (email) => {
  if (!email) return 'Email is required';
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return 'Please enter a valid email address';
  }
  return null;
};

/**
 * Validate password strength.
 * @param {string} password - Password to validate
 * @returns {string|null} Error message or null
 */
export const validatePassword = (password) => {
  if (!password) return 'Password is required';
  if (password.length < 6) {
    return 'Password must be at least 6 characters';
  }
  return null;
};

/**
 * Validate that passwords match (for signup confirmation).
 * @param {string} password - Original password
 * @param {string} confirmPassword - Confirmation password
 * @returns {string|null} Error message or null
 */
export const validatePasswordMatch = (password, confirmPassword) => {
  if (!confirmPassword) return 'Please confirm your password';
  if (password !== confirmPassword) {
    return 'Passwords do not match';
  }
  return null;
};

/**
 * Validate a numeric value is within a range.
 * Used for body measurements (e.g., height 50-300cm).
 * @param {number|string} value - Value to validate
 * @param {number} min - Minimum allowed value
 * @param {number} max - Maximum allowed value
 * @param {string} fieldName - Human-readable field name
 * @returns {string|null} Error message or null
 */
export const validateNumericRange = (value, min, max, fieldName = 'Value') => {
  if (value === '' || value === null || value === undefined) {
    return `${fieldName} is required`;
  }
  const num = Number(value);
  if (isNaN(num)) {
    return `${fieldName} must be a number`;
  }
  if (num < min || num > max) {
    return `${fieldName} must be between ${min} and ${max}`;
  }
  return null;
};

/**
 * Validate a complete onboarding step's data.
 * Returns an object mapping field names to error messages.
 * 
 * @param {string} step - Step ID ('shape', 'measurements', 'undertone', 'lifestyle')
 * @param {object} data - Form data for the step
 * @returns {object} Errors object { fieldName: errorMessage }
 */
export const validateOnboardingStep = (step, data) => {
  const errors = {};

  switch (step) {
    case 'shape':
      if (!data.bodyShape) errors.bodyShape = 'Please select a body shape';
      break;

    case 'measurements': {
      const heightErr = validateNumericRange(data.height, 50, 300, 'Height');
      if (heightErr) errors.height = heightErr;

      const shoulderErr = validateNumericRange(data.shoulderWidth, 20, 80, 'Shoulder width');
      if (shoulderErr) errors.shoulderWidth = shoulderErr;

      const bustErr = validateNumericRange(data.bustChest, 50, 200, 'Bust/Chest');
      if (bustErr) errors.bustChest = bustErr;

      const waistErr = validateNumericRange(data.waist, 40, 200, 'Waist');
      if (waistErr) errors.waist = waistErr;

      const hipErr = validateNumericRange(data.hips, 50, 200, 'Hips');
      if (hipErr) errors.hips = hipErr;
      break;
    }

    case 'undertone':
      if (!data.skinUndertone) errors.skinUndertone = 'Please select your skin undertone';
      break;

    case 'lifestyle':
      if (!data.lifestyle) errors.lifestyle = 'Please select a lifestyle';
      break;

    default:
      break;
  }

  return errors;
};

/**
 * Validate wardrobe item form data.
 * @param {object} data - Item data
 * @returns {object} Errors object
 */
export const validateWardrobeItem = (data) => {
  const errors = {};

  const nameErr = validateRequired(data.name, 'Item name');
  if (nameErr) errors.name = nameErr;

  if (!data.category) errors.category = 'Please select a category';

  return errors;
};
