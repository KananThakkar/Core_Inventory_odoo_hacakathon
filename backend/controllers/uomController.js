// Unit of Measure Controller
const supabase = require('../config/supabaseClient');

async function listUom(req, res, next) {
  try {
    const { data, error } = await supabase
      .from('unit_of_measure')
      .select('*')
      .order('name');
    if (error) throw error;
    res.json(data || []);
  } catch (err) {
    next(err);
  }
}

async function createUom(req, res, next) {
  try {
    const { name, symbol } = req.body;
    if (!name) return res.status(400).json({ error: 'UOM name is required' });

    const { data, error } = await supabase
      .from('unit_of_measure')
      .insert({ name, symbol: symbol || '' })
      .select()
      .single();

    if (error) throw error;
    res.status(201).json(data);
  } catch (err) {
    next(err);
  }
}

module.exports = { listUom, createUom };
