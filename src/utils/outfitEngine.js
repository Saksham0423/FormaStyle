/**
 * Outfit Recommendation Engine
 * 
 * WHY: Encapsulates the core styling logic outside of React components.
 * This keeps components focused on rendering and allows the algorithm
 * to be tested independently. The engine uses body shape data, skin
 * undertone, and wardrobe items to generate personalized outfit combos.
 * 
 * PATTERN: Pure functions that take data in and return recommendations.
 * Used with useMemo in OutfitRecommendations to avoid recalculation.
 */
import { BODY_SHAPE_TIPS, UNDERTONE_COLORS } from './constants';
import { GoogleGenAI, Type } from '@google/genai';

// Initialize Gemini Client
// This executes safely if the key exists, otherwise we'll gracefully fallback inside the engine
let aiClient = null;
if (import.meta.env.VITE_GEMINI_API_KEY) {
  aiClient = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });
}

/**
 * Score how well a clothing item matches the user's body profile.
 * Higher score = better match for the user's body shape and undertone.
 * 
 * @param {object} item - Wardrobe item
 * @param {object} profile - Body profile data
 * @returns {number} Compatibility score (0-100)
 */
export const scoreItemCompatibility = (item, profile) => {
  let score = 50; // Base score — every item starts neutral

  if (!profile || !profile.bodyShape) return score;

  const tips = BODY_SHAPE_TIPS[profile.bodyShape];
  if (!tips) return score;

  // Boost score if item category aligns with recommended styles
  const categoryBoosts = {
    hourglass: { top: 10, dress: 15, bottom: 10 },
    pear: { top: 15, outerwear: 10, dress: 10 },
    apple: { dress: 15, top: 10, bottom: 10 },
    rectangle: { dress: 15, top: 10, outerwear: 10 },
    'inverted-triangle': { bottom: 15, dress: 10, top: 5 },
  };

  const boost = categoryBoosts[profile.bodyShape]?.[item.category] || 0;
  score += boost;

  // Boost for matching occasion preferences based on lifestyle
  const lifestyleOccasionMap = {
    active: ['sports', 'casual'],
    professional: ['work', 'formal'],
    casual: ['casual', 'date'],
    creative: ['party', 'casual', 'date'],
  };

  const preferredOccasions = lifestyleOccasionMap[profile.lifestyle] || [];
  if (preferredOccasions.includes(item.occasion)) {
    score += 10;
  }

  // Tag-based scoring — check if tags mention recommended styles
  if (item.tags && tips.bestStyles) {
    const tagString = item.tags.join(' ').toLowerCase();
    tips.bestStyles.forEach((style) => {
      if (tagString.includes(style.toLowerCase())) {
        score += 5;
      }
    });
  }

  // Cap score at 100
  return Math.min(score, 100);
};

/**
 * Generate outfit combinations from wardrobe items based on body profile.
 * Creates up to 3 complete outfits, each with a top, bottom (or dress),
 * and optional accessories/outerwear.
 * 
 * @param {Array} wardrobeItems - User's wardrobe items
 * @param {object} profile - Body profile data
 * @returns {Array} Array of outfit objects with items, score, and style notes
 */
export const generateOutfitRecommendations = (wardrobeItems, profile) => {
  if (!wardrobeItems || wardrobeItems.length === 0 || !profile) {
    return [];
  }

  // Score and sort all items by compatibility
  const scoredItems = wardrobeItems.map((item) => ({
    ...item,
    compatScore: scoreItemCompatibility(item, profile),
  }));

  // Group items by category
  const grouped = {
    top: scoredItems.filter((i) => i.category === 'top').sort((a, b) => b.compatScore - a.compatScore),
    bottom: scoredItems.filter((i) => i.category === 'bottom').sort((a, b) => b.compatScore - a.compatScore),
    dress: scoredItems.filter((i) => i.category === 'dress').sort((a, b) => b.compatScore - a.compatScore),
    outerwear: scoredItems.filter((i) => i.category === 'outerwear').sort((a, b) => b.compatScore - a.compatScore),
    footwear: scoredItems.filter((i) => i.category === 'footwear').sort((a, b) => b.compatScore - a.compatScore),
    accessory: scoredItems.filter((i) => i.category === 'accessory').sort((a, b) => b.compatScore - a.compatScore),
  };

  const outfits = [];

  // Strategy 1: Top + Bottom combo
  if (grouped.top.length > 0 && grouped.bottom.length > 0) {
    const top = grouped.top[0];
    const bottom = grouped.bottom[0];
    const footwear = grouped.footwear[0] || null;
    const accessory = grouped.accessory[0] || null;

    const items = [top, bottom, footwear, accessory].filter(Boolean);
    const avgScore = Math.round(items.reduce((sum, i) => sum + i.compatScore, 0) / items.length);

    outfits.push({
      id: 'outfit-1',
      name: 'Balanced Classic',
      items,
      score: avgScore,
      occasion: top.occasion,
      styleNotes: generateStyleNotes(items, profile, 'top-bottom'),
    });
  }

  // Strategy 2: Dress-based outfit
  if (grouped.dress.length > 0) {
    const dress = grouped.dress[0];
    const outerwear = grouped.outerwear[0] || null;
    const footwear = grouped.footwear.length > 1 ? grouped.footwear[1] : grouped.footwear[0] || null;

    const items = [dress, outerwear, footwear].filter(Boolean);
    const avgScore = Math.round(items.reduce((sum, i) => sum + i.compatScore, 0) / items.length);

    outfits.push({
      id: 'outfit-2',
      name: 'Effortless Elegance',
      items,
      score: avgScore,
      occasion: dress.occasion,
      styleNotes: generateStyleNotes(items, profile, 'dress'),
    });
  }

  // Strategy 3: Layered look (top + bottom + outerwear)
  if (grouped.top.length > 1 && grouped.bottom.length > 0 && grouped.outerwear.length > 0) {
    const top = grouped.top[1]; // Use second-best top for variety
    const bottom = grouped.bottom.length > 1 ? grouped.bottom[1] : grouped.bottom[0];
    const outerwear = grouped.outerwear[0];
    const accessory = grouped.accessory.length > 1 ? grouped.accessory[1] : grouped.accessory[0] || null;

    const items = [top, bottom, outerwear, accessory].filter(Boolean);
    const avgScore = Math.round(items.reduce((sum, i) => sum + i.compatScore, 0) / items.length);

    outfits.push({
      id: 'outfit-3',
      name: 'Layered Statement',
      items,
      score: avgScore,
      occasion: outerwear.occasion,
      styleNotes: generateStyleNotes(items, profile, 'layered'),
    });
  }

  // If we couldn't generate enough outfits, create a simple one from best-scored items
  if (outfits.length === 0 && scoredItems.length >= 2) {
    const bestItems = scoredItems.sort((a, b) => b.compatScore - a.compatScore).slice(0, 3);
    const avgScore = Math.round(bestItems.reduce((sum, i) => sum + i.compatScore, 0) / bestItems.length);

    outfits.push({
      id: 'outfit-fallback',
      name: 'Best Match Mix',
      items: bestItems,
      score: avgScore,
      occasion: bestItems[0].occasion,
      styleNotes: generateStyleNotes(bestItems, profile, 'mix'),
    });
  }

  return outfits;
};

/**
 * Generate "Why this works" explanation notes for an outfit.
 * These notes help users understand the styling logic.
 * 
 * @param {Array} items - Outfit items
 * @param {object} profile - Body profile
 * @param {string} strategy - Outfit strategy type
 * @returns {string[]} Array of explanation strings
 */
const generateStyleNotes = (items, profile, strategy) => {
  const notes = [];
  const tips = BODY_SHAPE_TIPS[profile.bodyShape];
  const colorRecs = UNDERTONE_COLORS[profile.skinUndertone];

  if (tips) {
    notes.push(`Emphasizes your ${tips.emphasize.toLowerCase()}.`);
  }

  if (colorRecs && colorRecs.best.length > 0) {
    notes.push(`Best colors for your ${profile.skinUndertone} undertone: ${colorRecs.best.slice(0, 3).join(', ')}.`);
  }

  switch (strategy) {
    case 'top-bottom':
      notes.push('This top-and-bottom pairing creates a balanced silhouette for your shape.');
      break;
    case 'dress':
      notes.push('A dress simplifies your look while flattering your natural proportions.');
      break;
    case 'layered':
      notes.push('Layering adds visual depth and allows you to adjust for comfort and occasion.');
      break;
    case 'mix':
      notes.push('These are your highest-compatibility pieces — mix and match with confidence.');
      break;
    default:
      break;
  }

  if (tips && tips.bestStyles.length > 0) {
    notes.push(`Pro tip: Look for ${tips.bestStyles.slice(0, 2).join(' and ')} to complement your shape.`);
  }

  return notes;
};

/**
 * Get a compatibility label based on score.
 * @param {number} score - Compatibility score (0-100)
 * @returns {{ label: string, color: string }} Label and color class
 */
export const getCompatibilityLabel = (score) => {
  if (score >= 80) return { label: 'Excellent Match', color: 'text-emerald-400' };
  if (score >= 60) return { label: 'Good Match', color: 'text-accent-400' };
  if (score >= 40) return { label: 'Fair Match', color: 'text-surface-400' };
  return { label: 'Low Match', color: 'text-surface-500' };
};

/**
 * Generate outfit combinations using Google Gemini AI.
 * Replaces the local algorithmic scoring with Intelligent Generative Output.
 * Falls back to local engine if API key is missing or prompt fails.
 * 
 * @param {Array} wardrobeItems - User's wardrobe
 * @param {object} profile - Body profile data
 * @returns {Promise<Array>} Asynchronous array of outfit combinations
 */
export const generateAIOutfitRecommendations = async (wardrobeItems, profile) => {
  if (!aiClient || !wardrobeItems || wardrobeItems.length === 0 || !profile) {
    console.warn("AI Engine unavailable or missing data. Falling back to local algorithm.");
    return generateOutfitRecommendations(wardrobeItems, profile);
  }

  // Response schema to enforce strictly typed JSON structures out of the AI
  const responseSchema = {
    type: Type.ARRAY,
    description: "List of exactly 3 personalized outfit combinations.",
    items: {
      type: Type.OBJECT,
      properties: {
        id: { type: Type.STRING, description: "Unique ID like outfit-ai-1" },
        name: { type: Type.STRING, description: "Catchy premium name for the outfit" },
        itemIds: { 
          type: Type.ARRAY, 
          items: { type: Type.STRING },
          description: "Array of exactly chosen item IDs from the wardrobe."
        },
        score: { type: Type.INTEGER, description: "Compatibility score from 75 to 99" },
        occasion: { type: Type.STRING, description: "Ideal occasion (e.g. smart-casual, lounge)" },
        styleNotes: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "2-3 very brief notes explaining why these exact pieces flatter the user."
        }
      },
      required: ["id", "name", "itemIds", "score", "occasion", "styleNotes"]
    }
  };

  const simpleWardrobe = wardrobeItems.map(i => ({
    id: i.id,
    name: i.name,
    category: i.category,
    color: i.color,
    pattern: i.pattern,
    style: i.style
  }));

  const prompt = `
    You are an elite high-end fashion stylist algorithm.
    Generate EXACTLY 3 unique outfit combinations from the provided wardrobe tailored to the body profile.
    Each outfit must consist of at least 2 items, creating a completely cohesive look.
    Use ONLY the 'id' fields from the wardrobe items provided. Do NOT invent items.
    
    BODY PROFILE:
    ${JSON.stringify(profile)}

    AVAILABLE WARDROBE:
    ${JSON.stringify(simpleWardrobe)}
  `;

  try {
    const response = await aiClient.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: responseSchema,
        temperature: 0.7,
      }
    });

    const parsedData = JSON.parse(response.text);

    // Map AI-chosen itemIds back to rich wardrobe objects locally
    const AIOutfits = parsedData.map(outfit => {
      const compiledItems = outfit.itemIds
        .map(itemId => wardrobeItems.find(i => i.id === itemId))
        .filter(Boolean);

      // Score items individually so cards display visual compatibility scores natively
      const scoredItems = compiledItems.map(item => ({
        ...item,
        compatScore: scoreItemCompatibility(item, profile),
      }));

      return {
        ...outfit,
        items: scoredItems,
      };
    });

    // Ensure valid combos (at least 2 items)
    const validOutfits = AIOutfits.filter(o => o.items.length >= 2);
    
    if (validOutfits.length === 0) {
      throw new Error("AI returned no valid combinations");
    }

    return validOutfits;

  } catch (error) {
    console.error("Gemini AI Styling Evaluation failed:", error);
    return generateOutfitRecommendations(wardrobeItems, profile);
  }
};
