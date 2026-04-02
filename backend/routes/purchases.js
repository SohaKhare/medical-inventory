const express = require('express');
const router = express.Router();
const pool = require('../db');
const auth = require('../middleware/auth');

// @route   GET api/purchases
// @desc    Get all purchases with supplier info
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const purchases = await pool.query(`
      SELECT p.*, s.name as supplier_name 
      FROM purchases p 
      LEFT JOIN suppliers s ON p.supplier_id = s.id 
      ORDER BY p.purchase_date DESC
    `);
    
    // For now we don't eager load details for the list, can do it if needed
    // But since it's a simple CRUD let's return it as is.
    res.json(purchases.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/purchases/:id
// @desc    Get a specific purchase with its details
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const purchaseInfo = await pool.query(`
      SELECT p.*, s.name as supplier_name 
      FROM purchases p 
      LEFT JOIN suppliers s ON p.supplier_id = s.id 
      WHERE p.id = $1
    `, [id]);

    if (purchaseInfo.rows.length === 0) {
      return res.status(404).json({ msg: 'Purchase not found' });
    }

    const details = await pool.query(`
      SELECT pd.*, m.name as medicine_name 
      FROM purchase_details pd 
      LEFT JOIN medicines m ON pd.medicine_id = m.id 
      WHERE pd.purchase_id = $1
    `, [id]);

    const result = {
      ...purchaseInfo.rows[0],
      details: details.rows
    };
    res.json(result);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   POST api/purchases
// @desc    Create a new purchase and update stock
// @access  Private
router.post('/', auth, async (req, res) => {
  // details is an array: [{ medicine_id, quantity, price }]
  const { supplier_id, purchase_date, total_amount, details } = req.body;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    // Insert purchase record
    const pDate = purchase_date || new Date();
    const newPurchase = await client.query(
      'INSERT INTO purchases (supplier_id, purchase_date, total_amount) VALUES ($1, $2, $3) RETURNING *',
      [supplier_id, pDate, total_amount]
    );
    const purchaseId = newPurchase.rows[0].id;

    // Insert details and update stock
    if (details && details.length > 0) {
      for (let item of details) {
        await client.query(
          'INSERT INTO purchase_details (purchase_id, medicine_id, quantity, price) VALUES ($1, $2, $3, $4)',
          [purchaseId, item.medicine_id, item.quantity, item.price]
        );

        // Update stock (add quantity to existing stock)
        await client.query(
          'UPDATE stock SET quantity_available = quantity_available + $1, last_updated = CURRENT_TIMESTAMP WHERE medicine_id = $2',
          [item.quantity, item.medicine_id]
        );
      }
    }

    await client.query('COMMIT');
    res.json({ msg: 'Purchase created successfully', purchase_id: purchaseId });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err.message);
    res.status(500).send('Server Error');
  } finally {
    client.release();
  }
});

// @route   DELETE api/purchases/:id
// @desc    Delete purchase (note: doesn't subtract stock back to keep it simple, but normally you should)
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  const { id } = req.params;

  try {
    const deleteResult = await pool.query('DELETE FROM purchases WHERE id = $1 RETURNING *', [id]);
    
    if (deleteResult.rows.length === 0) {
      return res.status(404).json({ msg: 'Purchase not found' });
    }
    res.json({ msg: 'Purchase removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
