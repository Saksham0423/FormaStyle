/**
 * Application Constants
 * 
 * WHY: Centralizes all enum-like values and configuration constants.
 * Using constants avoids magic strings throughout the codebase,
 * makes refactoring easier, and ensures consistency across components.
 */

// ─── Body Shape Options ───
// Used in onboarding ProfileForm and outfit recommendation engine
export const BODY_SHAPES = [
  { value: 'hourglass', label: 'Hourglass', description: 'Balanced shoulders & hips, defined waist' },
  { value: 'pear', label: 'Pear', description: 'Hips wider than shoulders' },
  { value: 'apple', label: 'Apple', description: 'Broader midsection, narrower hips' },
  { value: 'rectangle', label: 'Rectangle', description: 'Similar width shoulders, waist & hips' },
  { value: 'inverted-triangle', label: 'Inverted Triangle', description: 'Shoulders wider than hips' },
];

// ─── Skin Undertone Options ───
export const SKIN_UNDERTONES = [
  { value: 'warm', label: 'Warm', description: 'Golden, peachy, or yellow undertones' },
  { value: 'cool', label: 'Cool', description: 'Pink, red, or bluish undertones' },
  { value: 'neutral', label: 'Neutral', description: 'Mix of warm and cool undertones' },
];

// ─── Lifestyle Options ───
export const LIFESTYLE_OPTIONS = [
  { value: 'active', label: 'Active', icon: 'Activity' },
  { value: 'professional', label: 'Professional', icon: 'Briefcase' },
  { value: 'casual', label: 'Casual', icon: 'Coffee' },
  { value: 'creative', label: 'Creative', icon: 'Palette' },
];

// ─── Clothing Categories ───
export const CLOTHING_CATEGORIES = [
  { value: 'top', label: 'Tops' },
  { value: 'bottom', label: 'Bottoms' },
  { value: 'outerwear', label: 'Outerwear' },
  { value: 'dress', label: 'Dresses' },
  { value: 'footwear', label: 'Footwear' },
  { value: 'accessory', label: 'Accessories' },
];

// ─── Season Options ───
export const SEASONS = [
  { value: 'all', label: 'All Seasons' },
  { value: 'spring', label: 'Spring' },
  { value: 'summer', label: 'Summer' },
  { value: 'fall', label: 'Fall' },
  { value: 'winter', label: 'Winter' },
];

// ─── Occasion Options ───
export const OCCASIONS = [
  { value: 'casual', label: 'Casual' },
  { value: 'formal', label: 'Formal' },
  { value: 'work', label: 'Work' },
  { value: 'party', label: 'Party' },
  { value: 'sports', label: 'Sports' },
  { value: 'date', label: 'Date Night' },
];

// ─── Color Palette Recommendations by Undertone ───
// Used by the outfit recommendation engine to suggest colors
export const UNDERTONE_COLORS = {
  warm: {
    best: ['Terracotta', 'Olive', 'Mustard', 'Coral', 'Camel', 'Rust', 'Peach', 'Gold'],
    avoid: ['Icy Blue', 'Silver', 'Bright Pink', 'Lavender'],
  },
  cool: {
    best: ['Navy', 'Emerald', 'Plum', 'Rose', 'Icy Blue', 'Lavender', 'Silver', 'Burgundy'],
    avoid: ['Orange', 'Mustard', 'Warm Brown', 'Gold'],
  },
  neutral: {
    best: ['Jade', 'Dusty Rose', 'Teal', 'Soft White', 'Blush', 'Medium Blue', 'Mauve'],
    avoid: [],
  },
};

// ─── Body Shape Style Tips ───
// Used for "Why this works" explanations in outfit recommendations
export const BODY_SHAPE_TIPS = {
  hourglass: {
    emphasize: 'Defined waist and balanced proportions',
    bestStyles: ['Wrap dresses', 'Belted coats', 'High-waisted pants', 'Fitted tops'],
    avoid: ['Boxy shapes', 'Oversized everything', 'Drop-waist dresses'],
  },
  pear: {
    emphasize: 'Upper body and waistline',
    bestStyles: ['A-line skirts', 'Boat neck tops', 'Structured shoulders', 'Dark bottoms'],
    avoid: ['Skinny jeans with loose tops', 'Ankle straps', 'Hip-hugging skirts'],
  },
  apple: {
    emphasize: 'Legs and décolletage',
    bestStyles: ['Empire waist dresses', 'V-necklines', 'Straight-leg pants', 'Flowy tops'],
    avoid: ['Clingy fabrics on midsection', 'Cropped tops', 'Belts at widest point'],
  },
  rectangle: {
    emphasize: 'Creating curves and waist definition',
    bestStyles: ['Peplum tops', 'Layered outfits', 'Ruffled details', 'Fit-and-flare dresses'],
    avoid: ['Column dresses', 'Straight-cut everything', 'Shapeless pieces'],
  },
  'inverted-triangle': {
    emphasize: 'Lower body and balance with shoulders',
    bestStyles: ['Wide-leg pants', 'A-line skirts', 'V-necklines', 'Scoop necks'],
    avoid: ['Shoulder pads', 'Boat necks', 'Puffed sleeves', 'Halter tops'],
  },
};

// ─── Onboarding Steps ───
export const ONBOARDING_STEPS = [
  { id: 'shape', title: 'Body Shape', description: 'Select your body shape' },
  { id: 'measurements', title: 'Measurements', description: 'Enter your key measurements' },
  { id: 'undertone', title: 'Skin Undertone', description: 'Identify your undertone' },
  { id: 'lifestyle', title: 'Lifestyle', description: 'Tell us about your style' },
];
