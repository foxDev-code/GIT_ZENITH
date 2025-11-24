

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

export type Screen = 'splash' | 'onboarding' | 'signup' | 'home' | 'map' | 'chat' | 'discover' | 'sos-active' | 'profile' | 'monitor' | 'settings';

export interface UserProfile {
  name: string;
  phone: string;
  email?: string;
  photoUrl?: string;
}

export interface EmergencyContact {
  id: string;
  name: string;
  number: string; // Changed from 'phone' to 'number' to match App.tsx usage
  type: string; // 'Family' | 'Friend' | 'Authority'
}

export interface Tutorial {
  id: string;
  title: string;
  category: 'Medical' | 'Defense' | 'Legal';
  duration: string;
  thumbnail: string;
  videoUrl?: string; // URL for actual video playback
  steps: string[];
}

export interface DiscoverItem {
  id: string;
  title: string;
  summary: string;
  source: string;
  timeAgo: string;
  imageUrl: string;
  category: 'Cyber' | 'Global' | 'Alert' | 'Tech';
  url?: string; // New field for opening the news item
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  groundingChunks?: any[]; // For Google Search and Maps citations
}

export interface GeoLocation {
  lat: number;
  lng: number;
  address?: string;
}

export interface Artist {
  name: string;
  image: string;
  day: string;
  genre: string;
}

// --- NEW MAP TYPES ---
export interface MapPlace {
  id: string;
  name: string;
  type: 'hospital' | 'police' | 'safe_zone' | 'user' | 'search_result';
  lat: number;
  lng: number;
  address?: string;
  distance?: string; // e.g. "1.2 km"
  rating?: number;
}

export type MapLayer = 'dark' | 'light' | 'googleStreet' | 'googleHybrid' | 'googleSat' | 'googleTerrain';