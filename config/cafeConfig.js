/**
 * Centralized Café Configuration
 * Easy-to-swap images, branding, and color palette
 */

export const CAFE_IMAGES = {
  // Brand Logo
  logo: '/logo.png',

  // Warm pendant-lit booth seating
  booth: '/i1.jpg',

  // Dusk cafe doorway & globe lights
  doorway: '/i2.jpg',

  // Espresso bar & greenery counter
  barCounter: '/i3.jpg',

  // Landscape cafe counter & seating (main hero background)
  landscape: '/i4.webp',

  // Landscape bar counter
  barLandscape: '/i5.jpg',

  // Overhead latte art on dark table
  latteart: '/i6.jpg',

  // Angled black cup latte on wood
  cupLatte: '/i7.jpg',
};

export const CAFE_COLORS = {
  bg: {
    primary: '#120E0C',
    secondary: '#1C1613',
    card: 'rgba(28, 22, 19, 0.78)',
    border: '#3A2E26',
  },
  text: {
    primary: '#F5EFE6',
    secondary: '#C8B9A6',
    tertiary: '#9D8B7E',
  },
  accent: {
    amber: '#D99B52',
    warmGold: '#E8B77A',
    deepBrown: '#6B5847',
  },
};

export const CAFE_INFO = {
  name: 'Urban Bites Café',
  shortName: 'Urban Bites',
  tagline: 'Tasty Bites @ Urban Bites',
  subtitle: 'Where Artisan Coffee Meets Fresh, Handcrafted Bites',
  description:
    'A moody-artisan café celebrating small-batch espresso, warm daily bakes, and unhurried company.',
  phone: '+91 9876543210',
  email: 'hello@urbanbites.local',
  address: '123 Main Street, Coffee District, City 400001',
  hours: {
    weekday: '8:00 AM - 9:00 PM',
    weekend: '9:00 AM - 10:00 PM',
  },
  social: {
    instagram: 'https://instagram.com',
    facebook: 'https://facebook.com',
    twitter: 'https://x.com',
    youtube: 'https://youtube.com',
  },
};

export const MENU_CATEGORIES = [
  { id: 'all', label: 'All', icon: 'utensils' },
  { id: 'bread-toast', label: 'Bread Toast', icon: 'bread-slice' },
  { id: 'espresso', label: 'Espresso & Coffee', icon: 'mug-hot' },
  { id: 'matcha', label: 'Matcha & Brews', icon: 'leaf' },
  { id: 'bakery', label: 'Bakery & Pastries', icon: 'cookie-bite' },
  { id: 'sides', label: 'Sides', icon: 'ice-cream' },
];

export const MENU_FILTERS = [
  { id: 'veg', label: 'Veg', icon: 'leaf' },
  { id: 'vegan', label: 'Vegan', icon: 'seedling' },
  { id: 'bestseller', label: 'Bestseller', icon: 'star' },
  { id: 'spicy', label: 'Spicy', icon: 'fire' },
];
