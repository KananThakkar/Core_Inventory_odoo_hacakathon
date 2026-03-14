// Warehouse Controller — CRUD operations for warehouses + locations
const supabase = require('../config/supabaseClient');

/**
 * GET /api/warehouses
 */
async function listWarehouses(req, res, next) {
  try {
    const { data, error } = await supabase
      .from('warehouses')
      .select('*, locations(id, name, location_type)')
      .order('name');

    if (error) throw error;
    res.json(data || []);
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/warehouses
 * Creates warehouse + a default internal location
 */
async function createWarehouse(req, res, next) {
  try {
    const { name, short_code, address } = req.body;
    if (!name) return res.status(400).json({ error: 'Warehouse name is required' });

    const { data: warehouse, error } = await supabase
      .from('warehouses')
      .insert({ name, short_code: short_code || '', address: address || '' })
      .select()
      .single();

    if (error) throw error;

    // Create a default location for this warehouse
    await supabase.from('locations').insert({
      warehouse_id: warehouse.id,
      name: `${name}/Stock`,
      location_type: 'internal',
    });

    // Re-fetch with locations
    const { data: full } = await supabase
      .from('warehouses')
      .select('*, locations(id, name, location_type)')
      .eq('id', warehouse.id)
      .single();

    res.status(201).json(full);
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/warehouses/:id
 */
async function updateWarehouse(req, res, next) {
  try {
    const { name, short_code, address } = req.body;

    const { data, error } = await supabase
      .from('warehouses')
      .update({ name, short_code, address })
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) throw error;
    res.json(data);
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/warehouses/:id
 */
async function deleteWarehouse(req, res, next) {
  try {
    // Delete locations first
    await supabase.from('locations').delete().eq('warehouse_id', req.params.id);

    const { error } = await supabase
      .from('warehouses')
      .delete()
      .eq('id', req.params.id);

    if (error) throw error;
    res.json({ success: true, message: 'Warehouse deleted' });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/locations
 */
async function listLocations(req, res, next) {
  try {
    let query = supabase
      .from('locations')
      .select('*, warehouses(id, name)')
      .order('name');

    if (req.query.warehouse_id) {
      query = query.eq('warehouse_id', req.query.warehouse_id);
    }

    const { data, error } = await query;
    if (error) throw error;
    res.json(data || []);
  } catch (err) {
    next(err);
  }
}

module.exports = { listWarehouses, createWarehouse, updateWarehouse, deleteWarehouse, listLocations };
