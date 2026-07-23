// Polyfill WebSocket for Node <= 20
global.WebSocket = require('ws');

const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.warn('[Supabase CONFIG Warnings]: Missing SUPABASE_URL or SUPABASE_KEY in .env file. Falling back to local offline sandbox.');
}

const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co', 
  supabaseKey || 'placeholder'
);

module.exports = supabase;
