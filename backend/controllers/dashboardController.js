// Dashboard Controller — KPI summary and filtered operations
const supabase = require('../config/supabaseClient');

/**
 * GET /api/dashboard/summary
 * Returns KPI counts: total products, low stock, pending receipts/deliveries/transfers
 */
async function getSummary(req, res, next) {
  try {
    // Total products
    const { count: totalProducts } = await supabase
      .from('products')
      .select('*', { count: 'exact', head: true });

    // Low stock items (stock quantity <= reorder_level)
    const { data: stockData } = await supabase
      .from('stock')
      .select('quantity, product_id, products!inner(reorder_level)')
    const lowStockCount = (stockData || []).filter(
      s => s.products && s.quantity <= (s.products.reorder_level || 0)
    ).length;

    // Pending receipts
    const { count: pendingReceipts } = await supabase
      .from('inventory_operations')
      .select('*', { count: 'exact', head: true })
      .eq('operation_type', 'receipt')
      .in('status', ['draft', 'waiting', 'ready']);

    // Pending deliveries
    const { count: pendingDeliveries } = await supabase
      .from('inventory_operations')
      .select('*', { count: 'exact', head: true })
      .eq('operation_type', 'delivery')
      .in('status', ['draft', 'waiting', 'ready']);

    // Scheduled internal transfers
    const { count: scheduledTransfers } = await supabase
      .from('inventory_operations')
      .select('*', { count: 'exact', head: true })
      .eq('operation_type', 'transfer')
      .in('status', ['draft', 'waiting', 'ready']);

    // Recent alerts: low stock products
    const { data: alertProducts } = await supabase
      .from('stock')
      .select('quantity, product_id, products!inner(name, reorder_level)')
      .limit(10);
    const alerts = (alertProducts || [])
      .filter(s => s.products && s.quantity <= (s.products.reorder_level || 0))
      .map(s => ({
        type: s.quantity === 0 ? 'out_of_stock' : 'low_stock',
        message: s.quantity === 0
          ? `${s.products.name} is out of stock`
          : `${s.products.name} is low on stock (${s.quantity} remaining)`,
        product_id: s.product_id,
        quantity: s.quantity,
      }));

    res.json({
      totalProducts: totalProducts || 0,
      lowStockCount: lowStockCount || 0,
      pendingReceipts: pendingReceipts || 0,
      pendingDeliveries: pendingDeliveries || 0,
      scheduledTransfers: scheduledTransfers || 0,
      alerts,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/dashboard/operations
 * Returns filtered operations for the main dashboard table
 * Query params: type, status, warehouse_id, category_id, sku, page, limit
 */
async function getFilteredOperations(req, res, next) {
  try {
    const { type, status, warehouse_id, sku, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    let query = supabase
      .from('inventory_operations')
      .select(`
        *,
        source_location:locations!inventory_operations_source_location_id_fkey(id, name, warehouse_id, warehouses(name)),
        destination_location:locations!inventory_operations_destination_location_id_fkey(id, name, warehouse_id, warehouses(name)),
        lines:inventory_operation_lines(id, quantity, product_id, products(name, sku))
      `, { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + parseInt(limit) - 1);

    if (type) query = query.eq('operation_type', type);
    if (status) query = query.eq('status', status);

    const { data, count, error } = await query;
    if (error) throw error;

    // Post-filter by warehouse_id if provided
    let filtered = data || [];
    if (warehouse_id) {
      filtered = filtered.filter(op =>
        (op.source_location?.warehouse_id == warehouse_id) ||
        (op.destination_location?.warehouse_id == warehouse_id)
      );
    }

    // Post-filter by SKU if provided
    if (sku) {
      const skuLower = sku.toLowerCase();
      filtered = filtered.filter(op =>
        op.lines?.some(l => l.products?.sku?.toLowerCase().includes(skuLower) ||
          l.products?.name?.toLowerCase().includes(skuLower))
      );
    }

    res.json({
      operations: filtered,
      total: count || 0,
      page: parseInt(page),
      limit: parseInt(limit),
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/dashboard/analytics
 * Returns analytics data for charts
 */
async function getAnalytics(req, res, next) {
  try {
    // Stock moves over time (last 30 days grouped by date)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const { data: recentMoves } = await supabase
      .from('stock_moves')
      .select('id, quantity, move_date, product_id, operation_id')
      .gte('move_date', thirtyDaysAgo.toISOString())
      .order('move_date', { ascending: true });

    // Warehouse stock distribution
    const { data: warehouseStock } = await supabase
      .from('stock')
      .select('quantity, location_id, locations!inner(name, warehouse_id, warehouses(name))');

    const warehouseDistribution = {};
    (warehouseStock || []).forEach(s => {
      const whName = s.locations?.warehouses?.name || 'Unknown';
      warehouseDistribution[whName] = (warehouseDistribution[whName] || 0) + Number(s.quantity || 0);
    });

    // Incoming vs outgoing counts
    const { count: incomingCount } = await supabase
      .from('inventory_operations')
      .select('*', { count: 'exact', head: true })
      .eq('operation_type', 'receipt')
      .eq('status', 'done');

    const { count: outgoingCount } = await supabase
      .from('inventory_operations')
      .select('*', { count: 'exact', head: true })
      .eq('operation_type', 'delivery')
      .eq('status', 'done');

    res.json({
      stockTrend: recentMoves || [],
      warehouseDistribution: Object.entries(warehouseDistribution).map(([name, total]) => ({ name, total })),
      incomingVsOutgoing: { incoming: incomingCount || 0, outgoing: outgoingCount || 0 },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getSummary, getFilteredOperations, getAnalytics };
