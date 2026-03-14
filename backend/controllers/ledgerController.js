// Ledger Controller — Stock move history
const supabase = require('../config/supabaseClient');

// Helper: ensure value is always an array (UNIQUE FK → object workaround)
function toArray(val) {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  return [val];
}

/**
 * GET /api/ledger/moves
 * Returns stock movement history with product and location details.
 * Since stock_moves has no FK for locations, we manually join location + warehouse names.
 * Query params: product_id, page, limit
 */
async function getMoveHistory(req, res, next) {
  try {
    const { product_id, page = 1, limit = 50 } = req.query;
    const offset = (page - 1) * limit;

    // Query stock_moves with products join only (locations have no FK on stock_moves)
    let query = supabase
      .from('stock_moves')
      .select('*, products(id, name, sku)', { count: 'exact' })
      .order('move_date', { ascending: false })
      .range(offset, offset + parseInt(limit) - 1);

    if (product_id) query = query.eq('product_id', product_id);

    const { data, count, error } = await query;
    if (error) throw error;

    const moves = data || [];

    // Collect all unique location IDs from source and destination
    const locationIds = new Set();
    for (const m of moves) {
      if (m.source_location_id) locationIds.add(m.source_location_id);
      if (m.destination_loaction_id) locationIds.add(m.destination_loaction_id);
    }

    // Batch-fetch locations with warehouse names
    let locationMap = {};
    if (locationIds.size > 0) {
      const { data: locs } = await supabase
        .from('locations')
        .select('id, name, warehouses(id, name)')
        .in('id', Array.from(locationIds));

      if (locs) {
        for (const loc of locs) {
          locationMap[loc.id] = loc;
        }
      }
    }

    // Attach location objects to each move and normalize products
    const enrichedMoves = moves.map(m => {
      // Normalize products from possible object (UNIQUE FK)
      const prod = m.products;
      return {
        ...m,
        products: prod && !Array.isArray(prod) ? prod : (Array.isArray(prod) ? prod[0] : null),
        source_location: m.source_location_id ? (locationMap[m.source_location_id] || null) : null,
        destination_location: m.destination_loaction_id ? (locationMap[m.destination_loaction_id] || null) : null,
      };
    });

    res.json({
      moves: enrichedMoves,
      total: count || 0,
      page: parseInt(page),
      limit: parseInt(limit),
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getMoveHistory };
