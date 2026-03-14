// Inventory Controller — Receipts, Deliveries, Transfers, Adjustments
const supabase = require('../config/supabaseClient');

// ─── Helper: ensure value is always an array (handles UNIQUE FK → object) ──
function toArray(val) {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  return [val];
}

// ─── Helper: normalize an operation so `lines` is always an array ──────────
function normalizeOperation(op) {
  if (!op) return op;
  op.lines = toArray(op.lines);
  return op;
}

// ─── Helper: upsert stock row ───────────────────────────────────────────────
async function upsertStock(product_id, location_id, delta) {
  // Try to find existing stock row
  const { data: existing } = await supabase
    .from('stock')
    .select('id, quantity')
    .eq('product_id', product_id)
    .eq('location_id', location_id)
    .maybeSingle();

  if (existing) {
    const newQty = Number(existing.quantity) + delta;
    await supabase
      .from('stock')
      .update({ quantity: Math.max(0, newQty) })
      .eq('id', existing.id);
  } else if (delta > 0) {
    await supabase.from('stock').insert({
      product_id,
      location_id,
      quantity: delta,
    });
  }
}

// ─── Helper: record stock move ──────────────────────────────────────────────
async function recordStockMove(product_id, source_location_id, destination_location_id, quantity, operation_id) {
  await supabase.from('stock_moves').insert({
    product_id,
    source_location_id: source_location_id || null,
    destination_loaction_id: destination_location_id || null,
    quantity,
    operation_id,
    move_date: new Date().toISOString(),
  });
}

// ─── LIST ALL OPERATIONS ────────────────────────────────────────────────────
async function listOperations(req, res, next) {
  try {
    const { type, status } = req.query;
    let query = supabase
      .from('inventory_operations')
      .select(`
        *,
        source_location:locations!inventory_operations_source_location_id_fkey(id, name, warehouses(name)),
        destination_location:locations!inventory_operations_destination_location_id_fkey(id, name, warehouses(name)),
        lines:inventory_operation_lines(id, quantity, product_id, products(id, name, sku))
      `)
      .order('created_at', { ascending: false });

    if (type) query = query.eq('operation_type', type);
    if (status) query = query.eq('status', status);

    const { data, error } = await query;
    if (error) throw error;
    res.json((data || []).map(normalizeOperation));
  } catch (err) {
    next(err);
  }
}

// ─── GET SINGLE OPERATION ───────────────────────────────────────────────────
async function getOperation(req, res, next) {
  try {
    const { data, error } = await supabase
      .from('inventory_operations')
      .select(`
        *,
        source_location:locations!inventory_operations_source_location_id_fkey(id, name, warehouses(name)),
        destination_location:locations!inventory_operations_destination_location_id_fkey(id, name, warehouses(name)),
        lines:inventory_operation_lines(id, quantity, product_id, products(id, name, sku))
      `)
      .eq('id', req.params.id)
      .single();

    if (error) throw error;
    res.json(normalizeOperation(data));
  } catch (err) {
    next(err);
  }
}

// ─── CREATE RECEIPT ─────────────────────────────────────────────────────────
async function createReceipt(req, res, next) {
  try {
    const { destination_location_id, reference, lines: lineItems } = req.body;
    if (!destination_location_id || !lineItems || lineItems.length === 0) {
      return res.status(400).json({ error: 'Destination location and at least one product line are required' });
    }

    const { data: op, error: opError } = await supabase
      .from('inventory_operations')
      .insert({
        operation_type: 'receipt',
        status: 'draft',
        destination_location_id: parseInt(destination_location_id),
        reference: reference || null,
        created_by: req.user.id,
      })
      .select()
      .single();

    if (opError) throw opError;

    // Insert operation lines
    for (const line of lineItems) {
      await supabase.from('inventory_operation_lines').insert({
        operation_id: op.id,
        product_id: parseInt(line.product_id),
        quantity: parseFloat(line.quantity),
      });
    }

    // Fetch the complete operation
    const { data: full } = await supabase
      .from('inventory_operations')
      .select(`*, lines:inventory_operation_lines(id, quantity, product_id, products(name, sku))`)
      .eq('id', op.id)
      .single();

    res.status(201).json(normalizeOperation(full));
  } catch (err) {
    next(err);
  }
}

// ─── VALIDATE RECEIPT ───────────────────────────────────────────────────────
async function validateReceipt(req, res, next) {
  try {
    const opId = req.params.id;

    const { data: op } = await supabase
      .from('inventory_operations')
      .select('*, lines:inventory_operation_lines(id, quantity, product_id)')
      .eq('id', opId)
      .single();

    if (!op) return res.status(404).json({ error: 'Receipt not found' });
    if (op.status === 'done') return res.status(400).json({ error: 'Receipt already validated' });
    if (op.status === 'cancelled') return res.status(400).json({ error: 'Receipt is cancelled' });

    // Increase stock for each line — normalize lines from possible object
    const opLines = toArray(op.lines);
    for (const line of opLines) {
      await upsertStock(line.product_id, op.destination_location_id, parseFloat(line.quantity));
      await recordStockMove(line.product_id, null, op.destination_location_id, parseFloat(line.quantity), op.id);
    }

    // Update status to done
    await supabase.from('inventory_operations').update({ status: 'done' }).eq('id', opId);

    res.json({ success: true, message: 'Receipt validated — stock increased' });
  } catch (err) {
    next(err);
  }
}

// ─── CREATE DELIVERY ORDER ─────────────────────────────────────────────────
async function createDelivery(req, res, next) {
  try {
    const { source_location_id, reference, lines: lineItems } = req.body;
    if (!source_location_id || !lineItems || lineItems.length === 0) {
      return res.status(400).json({ error: 'Source location and at least one product line are required' });
    }

    const { data: op, error: opError } = await supabase
      .from('inventory_operations')
      .insert({
        operation_type: 'delivery',
        status: 'draft',
        source_location_id: parseInt(source_location_id),
        reference: reference || null,
        created_by: req.user.id,
      })
      .select()
      .single();

    if (opError) throw opError;

    for (const line of lineItems) {
      await supabase.from('inventory_operation_lines').insert({
        operation_id: op.id,
        product_id: parseInt(line.product_id),
        quantity: parseFloat(line.quantity),
      });
    }

    const { data: full } = await supabase
      .from('inventory_operations')
      .select(`*, lines:inventory_operation_lines(id, quantity, product_id, products(name, sku))`)
      .eq('id', op.id)
      .single();

    res.status(201).json(normalizeOperation(full));
  } catch (err) {
    next(err);
  }
}

// ─── VALIDATE DELIVERY ─────────────────────────────────────────────────────
async function validateDelivery(req, res, next) {
  try {
    const opId = req.params.id;

    const { data: op } = await supabase
      .from('inventory_operations')
      .select('*, lines:inventory_operation_lines(id, quantity, product_id)')
      .eq('id', opId)
      .single();

    if (!op) return res.status(404).json({ error: 'Delivery not found' });
    if (op.status === 'done') return res.status(400).json({ error: 'Delivery already validated' });
    if (op.status === 'cancelled') return res.status(400).json({ error: 'Delivery is cancelled' });

    // Decrease stock for each line — normalize lines from possible object
    const opLines = toArray(op.lines);
    for (const line of opLines) {
      await upsertStock(line.product_id, op.source_location_id, -parseFloat(line.quantity));
      await recordStockMove(line.product_id, op.source_location_id, null, parseFloat(line.quantity), op.id);
    }

    await supabase.from('inventory_operations').update({ status: 'done' }).eq('id', opId);

    res.json({ success: true, message: 'Delivery validated — stock decreased' });
  } catch (err) {
    next(err);
  }
}

// ─── CREATE INTERNAL TRANSFER ───────────────────────────────────────────────
async function createTransfer(req, res, next) {
  try {
    const { source_location_id, destination_location_id, reference, lines: lineItems } = req.body;
    if (!source_location_id || !destination_location_id || !lineItems || lineItems.length === 0) {
      return res.status(400).json({ error: 'Source, destination, and at least one product line are required' });
    }

    const { data: op, error: opError } = await supabase
      .from('inventory_operations')
      .insert({
        operation_type: 'transfer',
        status: 'draft',
        source_location_id: parseInt(source_location_id),
        destination_location_id: parseInt(destination_location_id),
        reference: reference || null,
        created_by: req.user.id,
      })
      .select()
      .single();

    if (opError) throw opError;

    for (const line of lineItems) {
      await supabase.from('inventory_operation_lines').insert({
        operation_id: op.id,
        product_id: parseInt(line.product_id),
        quantity: parseFloat(line.quantity),
      });
    }

    const { data: full } = await supabase
      .from('inventory_operations')
      .select(`*, lines:inventory_operation_lines(id, quantity, product_id, products(name, sku))`)
      .eq('id', op.id)
      .single();

    res.status(201).json(normalizeOperation(full));
  } catch (err) {
    next(err);
  }
}

// ─── VALIDATE TRANSFER ─────────────────────────────────────────────────────
async function validateTransfer(req, res, next) {
  try {
    const opId = req.params.id;

    const { data: op } = await supabase
      .from('inventory_operations')
      .select('*, lines:inventory_operation_lines(id, quantity, product_id)')
      .eq('id', opId)
      .single();

    if (!op) return res.status(404).json({ error: 'Transfer not found' });
    if (op.status === 'done') return res.status(400).json({ error: 'Transfer already validated' });
    if (op.status === 'cancelled') return res.status(400).json({ error: 'Transfer is cancelled' });

    const opLines = toArray(op.lines);
    for (const line of opLines) {
      const qty = parseFloat(line.quantity);
      // Decrease source
      await upsertStock(line.product_id, op.source_location_id, -qty);
      // Increase destination
      await upsertStock(line.product_id, op.destination_location_id, qty);
      // Record move
      await recordStockMove(line.product_id, op.source_location_id, op.destination_location_id, qty, op.id);
    }

    await supabase.from('inventory_operations').update({ status: 'done' }).eq('id', opId);

    res.json({ success: true, message: 'Transfer validated — stock moved between locations' });
  } catch (err) {
    next(err);
  }
}

// ─── CREATE INVENTORY ADJUSTMENT ────────────────────────────────────────────
async function createAdjustment(req, res, next) {
  try {
    const { product_id, location_id, counted_quantity, reference } = req.body;
    if (!product_id || !location_id || counted_quantity === undefined) {
      return res.status(400).json({ error: 'Product, location, and counted quantity are required' });
    }

    // Get current stock
    const { data: currentStock } = await supabase
      .from('stock')
      .select('id, quantity')
      .eq('product_id', product_id)
      .eq('location_id', location_id)
      .maybeSingle();

    const currentQty = currentStock ? Number(currentStock.quantity) : 0;
    const adjustmentQty = parseFloat(counted_quantity) - currentQty;

    // Create the operation
    const { data: op, error: opError } = await supabase
      .from('inventory_operations')
      .insert({
        operation_type: 'adjustment',
        status: 'done', // Adjustments apply immediately
        source_location_id: adjustmentQty < 0 ? parseInt(location_id) : null,
        destination_location_id: adjustmentQty > 0 ? parseInt(location_id) : null,
        reference: reference || `Adjustment: ${currentQty} → ${counted_quantity}`,
        created_by: req.user.id,
      })
      .select()
      .single();

    if (opError) throw opError;

    // Insert the line
    await supabase.from('inventory_operation_lines').insert({
      operation_id: op.id,
      product_id: parseInt(product_id),
      quantity: Math.abs(adjustmentQty),
    });

    // Update stock
    await upsertStock(parseInt(product_id), parseInt(location_id), adjustmentQty);

    // Record stock move
    await recordStockMove(
      parseInt(product_id),
      adjustmentQty < 0 ? parseInt(location_id) : null,
      adjustmentQty > 0 ? parseInt(location_id) : null,
      Math.abs(adjustmentQty),
      op.id
    );

    res.status(201).json({
      success: true,
      operation: op,
      previous_quantity: currentQty,
      counted_quantity: parseFloat(counted_quantity),
      adjustment: adjustmentQty,
    });
  } catch (err) {
    next(err);
  }
}

// ─── CANCEL OPERATION ───────────────────────────────────────────────────────
async function cancelOperation(req, res, next) {
  try {
    const { data: op } = await supabase
      .from('inventory_operations')
      .select('status')
      .eq('id', req.params.id)
      .single();

    if (!op) return res.status(404).json({ error: 'Operation not found' });
    if (op.status === 'done') return res.status(400).json({ error: 'Cannot cancel a completed operation' });

    await supabase
      .from('inventory_operations')
      .update({ status: 'cancelled' })
      .eq('id', req.params.id);

    res.json({ success: true, message: 'Operation cancelled' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listOperations,
  getOperation,
  createReceipt,
  validateReceipt,
  createDelivery,
  validateDelivery,
  createTransfer,
  validateTransfer,
  createAdjustment,
  cancelOperation,
};
