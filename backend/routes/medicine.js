const express = require('express');
const router = express.Router();
const pool = require('../db');
const auth = require('../middleware/auth');

// @route   GET api/medicines
// @desc    Get all medicines
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const medicines = await pool.query('SELECT * FROM medicines ORDER BY created_at DESC');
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

  try {
    const newMedicine = await pool.query(
      'INSERT INTO medicines (name, category, manufacturer, expiry, stock, price, user_id) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
      [name, category, manufacturer, expiry, stock, price, user_id]
    );

    res.json(newMedicine.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   PUT api/medicines/:id
// @desc    Update medicine
// @access  Private
router.put('/:id', auth, async (req, res) => {
  const { id } = req.params;
  const { name, category, manufacturer, expiry, stock, price } = req.body;

  try {
    // Check if medicine exists
    const medicineItem = await pool.query('SELECT * FROM medicines WHERE id = $1', [id]);
    if (medicineItem.rows.length === 0) {
      return res.status(404).json({ msg: 'Medicine not found' });
    }

    const updatedMedicine = await pool.query(
      'UPDATE medicines SET name=$1, category=$2, manufacturer=$3, expiry=$4, stock=$5, price=$6 WHERE id=$7 RETURNING *',
      [name, category, manufacturer, expiry, stock, price, id]
    );
    res.json(updatedMedicine.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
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

// @route   GET api/medicines/search
// @desc    Search medicines
// @access  Private
router.get('/search/:query', auth, async (req, res) => {
  try {
    const { query } = req.params;
    const medicines = await pool.query(
      'SELECT * FROM medicines WHERE name ILIKE $1 OR category ILIKE $1 OR manufacturer ILIKE $1 ORDER BY name ASC',
      [`%${query}%`]
    );
    res.json(medicines.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});


module.exports = router;
