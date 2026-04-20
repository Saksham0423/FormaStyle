/**
 * Profile Service — LocalStorage CRUD for User & Body Profile Documents
 * 
 * WHY: Migrated from Firestore to native browser LocalStorage.
 * Maintains asynchronous Promise footprints so React components rely on
 * identical interfaces without knowing the underlying persistence layer swapped.
 */

// Helper to simulate a small network delay so loading states trigger natively
const delay = (ms = 100) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Creates a generic user record locally.
 * @param {string} uid - Firebase Auth user ID
 * @param {object} data - User data
 */
export const createUserDoc = async (uid, data) => {
  await delay();
  const usersStr = localStorage.getItem('local_users') || '{}';
  const users = JSON.parse(usersStr);
  users[uid] = {
    email: data.email,
    displayName: data.displayName || '',
    createdAt: new Date().toISOString(),
  };
  localStorage.setItem('local_users', JSON.stringify(users));
};

/**
 * Fetch the body profile document from localStorage.
 * @param {string} uid - Firebase Auth user ID
 * @returns {Promise<object|null>} Body profile data or null
 */
export const getBodyProfile = async (uid) => {
  await delay();
  const profileKey = `bodyProfiles_${uid}`;
  const stored = localStorage.getItem(profileKey);

  if (stored) {
    return { id: uid, ...JSON.parse(stored) };
  }
  return null;
};

/**
 * Save or create a body profile document locally (merges data).
 * @param {string} uid - Firebase Auth user ID
 * @param {object} data - Body profile fields to save
 */
export const saveBodyProfile = async (uid, data) => {
  await delay();
  const profileKey = `bodyProfiles_${uid}`;
  
  const stored = localStorage.getItem(profileKey);
  const existingData = stored ? JSON.parse(stored) : {};

  const mergedData = {
    ...existingData,
    ...data,
    updatedAt: new Date().toISOString(),
  };

  localStorage.setItem(profileKey, JSON.stringify(mergedData));
};

/**
 * Update specific fields on an existing body profile locally.
 * @param {string} uid - Firebase Auth user ID
 * @param {object} data - Fields to update
 */
export const updateBodyProfile = async (uid, data) => {
  await saveBodyProfile(uid, data);
};
