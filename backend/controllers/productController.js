// Product Controller — CRUD operations for products
const supabase = require('../config/supabaseClient');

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
    res.json(data || []);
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
    res.json(data);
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
    const { name, sku, category_id, uom_id, reorder_level, initial_stock, location_id } = req.body;

    if (!name || !sku) {
      return res.status(400).json({ error: 'Product name and SKU are required' });
    }

    const { data: product, error } = await supabase
      .from('products')
      .insert({ name, sku, category_id: category_id || null, uom_id: uom_id || null, reorder_level: reorder_level || 0 })
      .select()
      .single();

    if (error) {
      if (error.code === '23505') return res.status(400).json({ error: 'SKU already exists' });
      throw error;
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
    const { name, sku, category_id, uom_id, reorder_level } = req.body;

    const { data, error } = await supabase
      .from('products')
      .update({ name, sku, category_id, uom_id, reorder_level })
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) {
      if (error.code === '23505') return res.status(400).json({ error: 'SKU already exists' });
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
