// supabaseClient.js
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL; // Reemplaza con tu URL de Supabase
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_KEY; // Reemplaza con tu clave API
export const supabase = createClient(supabaseUrl, supabaseKey);
