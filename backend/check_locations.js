const supabase = require('./config/supabaseClient');

async function check() {
  const { data: locs, error: e1 } = await supabase.from('locations').select('*');
  console.log("LOCATIONS:", locs, e1);
  const { data: whs, error: e2 } = await supabase.from('warehouses').select('*');
  console.log("WAREHOUSES:", whs, e2);
}

check();
