const express = require('express');
const router = express.Router();
const pool = require('../db');
const auth = require('../middleware/auth');

// @route   GET api/medicines
// @desc    Get all medicines with their stock
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const medicines = await pool.query(`
      SELECT m.*, COALESCE(s.quantity_available, 0) as stock 
      FROM medicines m 
      LEFT JOIN stock s ON m.id = s.medicine_id 
      ORDER BY m.created_at DESC
    `);
    res.json(medicines.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   POST api/medicines
// @desc    Add new medicine
// @access  Private
router.post('/', auth, async (req, res) => {
  const { name, category, manufacturer, expiry, stock, price } = req.body;
  const user_id = req.user.id;

  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    const newMedicine = await client.query(
      'INSERT INTO medicines (name, category, manufacturer, expiry, price, user_id) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [name, category, manufacturer, expiry, price, user_id]
    );

    const medicineId = newMedicine.rows[0].id;

    await client.query(
      'INSERT INTO stock (medicine_id, quantity_available) VALUES ($1, $2)',
      [medicineId, stock || 0]
    );

    await client.query('COMMIT');
    
    // Return combined object
    const result = { ...newMedicine.rows[0], stock: stock || 0 };
    res.json(result);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err.message);
    res.status(500).send('Server Error');
  } finally {
    client.release();
  }
});

// @route   PUT api/medicines/:id
// @desc    Update medicine
// @access  Private
router.put('/:id', auth, async (req, res) => {
  const { id } = req.params;
  const { name, category, manufacturer, expiry, stock, price } = req.body;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    // Check if medicine exists
    const medicineItem = await client.query('SELECT * FROM medicines WHERE id = $1', [id]);
    if (medicineItem.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ msg: 'Medicine not found' });
    }

    const updatedMedicine = await client.query(
      'UPDATE medicines SET name=$1, category=$2, manufacturer=$3, expiry=$4, price=$5 WHERE id=$6 RETURNING *',
      [name, category, manufacturer, expiry, price, id]
    );

    // Update stock if present
    if (stock !== undefined) {
       await client.query(
         'UPDATE stock SET quantity_available=$1, last_updated=CURRENT_TIMESTAMP WHERE medicine_id=$2',
         [stock, id]
       );
    }

    await client.query('COMMIT');
    
    const result = { ...updatedMedicine.rows[0], stock: stock !== undefined ? stock : 0 }; // Approx
    res.json(result);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err.message);
    res.status(500).send('Server Error');
  } finally {
    client.release();
  }
});

// @route   DELETE api/medicines/:id
// @desc    Delete medicine
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  const { id } = req.params;

  try {
    const deleteResult = await pool.query('DELETE FROM medicines WHERE id = $1 RETURNING *', [id]);
    
    if (deleteResult.rows.length === 0) {
      return res.status(404).json({ msg: 'Medicine not found' });
    }

    res.json({ msg: 'Medicine removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/medicines/search/:query
// @desc    Search medicines
// @access  Private
router.get('/search/:query', auth, async (req, res) => {
  try {
    const { query } = req.params;
    const medicines = await pool.query(`
      SELECT m.*, COALESCE(s.quantity_available, 0) as stock 
      FROM medicines m 
      LEFT JOIN stock s ON m.id = s.medicine_id 
      WHERE m.name ILIKE $1 OR m.category ILIKE $1 OR m.manufacturer ILIKE $1 
      ORDER BY m.name ASC
    `, [`%${query}%`]);
    res.json(medicines.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
