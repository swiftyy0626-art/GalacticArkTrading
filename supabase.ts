import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type CreatureStat = {
  label: string;
  value: string | number | null;
};

export type SurvivalTip = {
  id: string;
  title: string;
  content: string;
  image: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type Creature = {
  id: string;
  name: string;
  category: string;
  level: number | null;
  gender: string | null;
  mutations: string | null;
  price: number;
  image: string | null;
  stats: CreatureStat[];
  notes: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export const CATEGORIES = [
  'All',
  'Aquatic',
  'Gliders',
  'Fighters',
  'Shiny Dinos',
  'Shiny Essence',
  'Utility',
  'Flyers',
  'Boss fighters',
  'Breeding Pairs',
] as const;

export const SORT_OPTIONS = [
  { id: 'name-asc', label: 'Name A-Z' },
  { id: 'price-asc', label: 'Price: low to high' },
  { id: 'price-desc', label: 'Price: high to low' },
  { id: 'level-asc', label: 'Level: low to high' },
  { id: 'level-desc', label: 'Level: high to low' },
] as const;

export type SortId = (typeof SORT_OPTIONS)[number]['id'];
