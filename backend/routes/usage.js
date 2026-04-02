const express = require('express');
const router = express.Router();
const pool = require('../db');
const auth = require('../middleware/auth');

// @route   GET api/usage
// @desc    Get all medicine usage records
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const usage = await pool.query(`
      SELECT u.*, m.name as medicine_name 
      FROM medicine_usage u 
      LEFT JOIN medicines m ON u.medicine_id = m.id 
      ORDER BY u.usage_date DESC, u.id DESC
    `);
    res.json(usage.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   POST api/usage
// @desc    Record medicine usage and deduct from stock
// @access  Private
router.post('/', auth, async (req, res) => {
  const { medicine_id, quantity_used, department, usage_date } = req.body;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Check current stock
    const stockCheck = await client.query('SELECT quantity_available FROM stock WHERE medicine_id = $1', [medicine_id]);
    
    if (stockCheck.rows.length === 0) {
       await client.query('ROLLBACK');
       return res.status(400).json({ msg: 'Medicine stock record not found' });
    }

    if (stockCheck.rows[0].quantity_available < quantity_used) {
       await client.query('ROLLBACK');
       return res.status(400).json({ msg: 'Not enough stock available for this usage' });
    }

    // Insert usage record
    const uDate = usage_date || new Date();
    const newUsage = await client.query(
      'INSERT INTO medicine_usage (medicine_id, quantity_used, department, usage_date) VALUES ($1, $2, $3, $4) RETURNING *',
      [medicine_id, quantity_used, department, uDate]
    );

    // Update stock (deduct quantity)
    await client.query(
      'UPDATE stock SET quantity_available = quantity_available - $1, last_updated = CURRENT_TIMESTAMP WHERE medicine_id = $2',
      [quantity_used, medicine_id]
    );

    await client.query('COMMIT');
    res.json(newUsage.rows[0]);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err.message);
    res.status(500).send('Server Error');
  } finally {
    client.release();
  }
});

module.exports = router;
