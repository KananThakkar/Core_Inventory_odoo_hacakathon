// Ledger Controller — Stock move history
const supabase = require('../config/supabaseClient');

/**
 * GET /api/ledger/moves
 * Returns stock movement history with product and location details
 * Query params: product_id, operation_type, page, limit
 */
async function getMoveHistory(req, res, next) {
  try {
    const { product_id, page = 1, limit = 50 } = req.query;
    const offset = (page - 1) * limit;

    let query = supabase
      .from('stock_moves')
      .select(`
        *,
        products(id, name, sku),
        operation:inventory_operations!stock_moves_operation_id_fkey(id, operation_type, status, reference)
      `, { count: 'exact' })
      .order('move_date', { ascending: false })
      .range(offset, offset + parseInt(limit) - 1);

    if (product_id) query = query.eq('product_id', product_id);

    const { data, count, error } = await query;

    // If the foreign key join fails, fall back to a simpler query
    if (error) {
      let simpleQuery = supabase
        .from('stock_moves')
        .select('*, products(id, name, sku)', { count: 'exact' })
        .order('move_date', { ascending: false })
        .range(offset, offset + parseInt(limit) - 1);

      if (product_id) simpleQuery = simpleQuery.eq('product_id', product_id);

      const { data: simpleData, count: simpleCount, error: simpleError } = await simpleQuery;
      if (simpleError) throw simpleError;

      return res.json({
        moves: simpleData || [],
        total: simpleCount || 0,
        page: parseInt(page),
        limit: parseInt(limit),
      });
    }

    res.json({
      moves: data || [],
      total: count || 0,
      page: parseInt(page),
      limit: parseInt(limit),
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getMoveHistory };
