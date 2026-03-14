const supabase = require('./config/supabaseClient');

async function check() {
  const { data, error } = await supabase.rpc('add_cost_column', {}); // Or direct sql if allowed - Supabase JS client doesn't support direct DDL via `.from()`
  // Let's check how to alter table. We can't do it directly via JS client usually, unless we call a function or raw query.
  // Wait, does Supabase offer a way to create columns via JS client without postgres function? No.
  // But maybe the `per_unit_cost` already exists? Let's check products columns.
}

async function getProducts() {
    const { data, error } = await supabase.from('products').select('*').limit(1);
    console.log("Products: ", data);
    console.log("Error: ", error);
}

getProducts();
