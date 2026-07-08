// supabaseClient.js
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
// Preferir la ANON key para el cliente público; caer a NEXT_PUBLIC_SUPABASE_KEY si hace falta
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_KEY;

const keySource = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
	? 'NEXT_PUBLIC_SUPABASE_ANON_KEY'
	: process.env.NEXT_PUBLIC_SUPABASE_KEY
	? 'NEXT_PUBLIC_SUPABASE_KEY'
	: null;

if (!supabaseUrl || !supabaseKey) {
	// Mensaje en tiempo de ejecución para ayudar a depurar sin revelar claves
	// eslint-disable-next-line no-console
	console.warn('Supabase: faltan variables de entorno NEXT_PUBLIC_SUPABASE_URL o clave pública (anon).');
} else {
	// eslint-disable-next-line no-console
	console.info(`Supabase: usando clave desde la variable ${keySource}`);
}

export const supabase = createClient(supabaseUrl, supabaseKey);
