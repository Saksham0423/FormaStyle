/**
 * Wardrobe Service — LocalStorage CRUD for Clothing Items
 * 
 * WHY: Migrated from Firestore to native browser LocalStorage.
 * Keeps data locally on the user's machine without requiring a cloud DB.
 */

const delay = (ms = 100) => new Promise(resolve => setTimeout(resolve, ms));

// Helper to generate a random simple UUID for local items
const generateId = () => crypto.randomUUID ? crypto.randomUUID() : 'item-' + Date.now() + Math.floor(Math.random() * 1000);

/**
 * Helper to fetch and parse the wardrobe array for a user.
 */
const getLocalWardrobe = (uid) => {
  const stored = localStorage.getItem(`wardrobe_${uid}`);
  return stored ? JSON.parse(stored) : [];
};

/**
 * Helper to save the wardrobe array.
 */
const saveLocalWardrobe = (uid, itemsArray) => {
  localStorage.setItem(`wardrobe_${uid}`, JSON.stringify(itemsArray));
};

/**
 * Add a new clothing item to the user's local wardrobe.
 * 
 * @param {string} uid - Firebase Auth user ID
 * @param {object} item - Clothing item data
 * @returns {Promise<string>} The new document ID
 */
export const addWardrobeItem = async (uid, item) => {
  await delay();
  const items = getLocalWardrobe(uid);
  
  const newItem = {
    id: generateId(),
    name: item.name,
    category: item.category,
    tags: item.tags || [],
    season: item.season || 'all',
    occasion: item.occasion || 'casual',
    imageUrl: item.imageUrl || '',
    notes: item.notes || '',
    createdAt: new Date().toISOString(),
  };

  items.push(newItem);
  saveLocalWardrobe(uid, items);
  
  return newItem.id;
};

/**
 * Fetch all wardrobe items for a user, ordered by creation date (newest first).
 * 
 * @param {string} uid - Firebase Auth user ID
 * @returns {Promise<Array>} Array of wardrobe item objects with IDs
 */
export const getWardrobeItems = async (uid) => {
  await delay();
  const items = getLocalWardrobe(uid);
  
  // Sort descending by createdAt
  items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  
  return items;
};

/**
 * Fetch a single wardrobe item by its ID.
 * 
 * @param {string} uid - Firebase Auth user ID
 * @param {string} itemId - Wardrobe item document ID
 * @returns {Promise<object|null>} Item data or null
 */
export const getWardrobeItem = async (uid, itemId) => {
  await delay();
  const items = getLocalWardrobe(uid);
  return items.find(i => i.id === itemId) || null;
};

/**
 * Update an existing wardrobe item locally.
 * 
 * @param {string} uid - Firebase Auth user ID
 * @param {string} itemId - Wardrobe item document ID
 * @param {object} data - Fields to update
 */
export const updateWardrobeItem = async (uid, itemId, data) => {
  await delay();
  const items = getLocalWardrobe(uid);
  const index = items.findIndex(i => i.id === itemId);
  
  if (index > -1) {
    items[index] = {
      ...items[index],
      ...data,
      updatedAt: new Date().toISOString(),
    };
    saveLocalWardrobe(uid, items);
  }
};

/**
 * Delete a wardrobe item permanently from localStorage.
 * 
 * @param {string} uid - Firebase Auth user ID
 * @param {string} itemId - Wardrobe item document ID
 */
export const deleteWardrobeItem = async (uid, itemId) => {
  await delay();
  const items = getLocalWardrobe(uid);
  const filtered = items.filter(i => i.id !== itemId);
  saveLocalWardrobe(uid, filtered);
};
