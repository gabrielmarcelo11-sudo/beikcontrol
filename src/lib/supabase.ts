import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://omvmakysmdylzjuzbrnm.supabase.co';
const supabaseAnonKey = 'sb_publishable_GRSz8KDKbKpsmRHFQdiOFg_j_nDFDjG';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
