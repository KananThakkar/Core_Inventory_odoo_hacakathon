// Product Controller — CRUD operations for products
const supabase = require('../config/supabaseClient');

// Helper: ensure value is always an array (UNIQUE FK → object workaround)
function toArray(val) {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  return [val];
}

// Normalize a product so `stock` is always an array
function normalizeProduct(p) {
  if (!p) return p;
  p.stock = toArray(p.stock);
  return p;
}

/**
 * GET /api/products
 * List all products with category, UOM, and stock info
 */
async function listProducts(req, res, next) {
  try {
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        categories(id, name),
        unit_of_measure(id, name, symbol),
        stock(id, quantity, location_id, locations(id, name, warehouse_id, warehouses(name)))
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json((data || []).map(normalizeProduct));
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/products/:id
 */
async function getProduct(req, res, next) {
  try {
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        categories(id, name),
        unit_of_measure(id, name, symbol),
        stock(id, quantity, location_id, locations(id, name, warehouse_id, warehouses(name)))
      `)
      .eq('id', req.params.id)
      .single();

    if (error) throw error;
    res.json(normalizeProduct(data));
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/products
 * Create a new product. If initial_stock and location_id are provided, create stock entry.
 */
async function createProduct(req, res, next) {
  try {
    const { name, sku, category_id, uom_id, reorder_level, initial_stock, location_id, unit_price } = req.body;

    if (!name || !sku) {
      return res.status(400).json({ error: 'Product name and SKU are required' });
    }

    // Build insert payload
    const insertPayload = {
      name,
      sku,
      category_id: category_id || null,
      uom_id: uom_id || null,
      reorder_level: reorder_level || 0,
    };
    if (unit_price !== undefined && unit_price !== '') {
      insertPayload.unit_price = parseFloat(unit_price) || 0;
    }

    let product;
    const { data, error } = await supabase
      .from('products')
      .insert(insertPayload)
      .select()
      .single();

    if (error) {
      if (error.code === '23505') return res.status(400).json({ error: 'SKU already exists' });
      // If unit_price column doesn't exist yet, retry without it
      if (error.message && error.message.includes('unit_price')) {
        delete insertPayload.unit_price;
        const { data: retryData, error: retryError } = await supabase
          .from('products')
          .insert(insertPayload)
          .select()
          .single();
        if (retryError) {
          if (retryError.code === '23505') return res.status(400).json({ error: 'SKU already exists' });
          throw retryError;
        }
        product = retryData;
      } else {
        throw error;
      }
    } else {
      product = data;
    }

    // If initial stock is provided, create stock entry
    if (initial_stock && location_id) {
      await supabase.from('stock').insert({
        product_id: product.id,
        location_id: parseInt(location_id),
        quantity: parseFloat(initial_stock),
      });

      // Record initial stock in stock_moves
      await supabase.from('stock_moves').insert({
        product_id: product.id,
        destination_loaction_id: parseInt(location_id),
        quantity: parseFloat(initial_stock),
        move_date: new Date().toISOString(),
      });
    }

    res.status(201).json(product);
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/products/:id
 */
async function updateProduct(req, res, next) {
  try {
    // Build update payload dynamically — only include fields that are provided
    const allowedFields = ['name', 'sku', 'category_id', 'uom_id', 'reorder_level', 'unit_price'];
    const updatePayload = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updatePayload[field] = req.body[field];
      }
    }

    // Ensure nulls for optional FK fields when empty string is sent
    if (updatePayload.category_id === '') updatePayload.category_id = null;
    if (updatePayload.uom_id === '') updatePayload.uom_id = null;

    const { data, error } = await supabase
      .from('products')
      .update(updatePayload)
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) {
      if (error.code === '23505') return res.status(400).json({ error: 'SKU already exists' });
      // If unit_price column doesn't exist yet, retry without it
      if (error.message && error.message.includes('unit_price')) {
        delete updatePayload.unit_price;
        const { data: retryData, error: retryError } = await supabase
          .from('products')
          .update(updatePayload)
          .eq('id', req.params.id)
          .select()
          .single();
        if (retryError) throw retryError;
        return res.json(retryData);
      }
      throw error;
    }

    res.json(data);
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/products/:id
 */
async function deleteProduct(req, res, next) {
  try {
    // Delete associated stock entries first
    await supabase.from('stock').delete().eq('product_id', req.params.id);

    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', req.params.id);

    if (error) throw error;
    res.json({ success: true, message: 'Product deleted' });
  } catch (err) {
    next(err);
  }
}

module.exports = { listProducts, getProduct, createProduct, updateProduct, deleteProduct };
