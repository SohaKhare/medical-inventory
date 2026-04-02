const express = require('express');
const router = express.Router();
const pool = require('../db');
const auth = require('../middleware/auth');

// @route   GET api/suppliers
// @desc    Get all suppliers
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const suppliers = await pool.query('SELECT * FROM suppliers ORDER BY name ASC');
    res.json(suppliers.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   POST api/suppliers
// @desc    Add new supplier
// @access  Private
router.post('/', auth, async (req, res) => {
  const { name, email, contact_no, street, city, state, pincode } = req.body;

  try {
    const newSupplier = await pool.query(
      'INSERT INTO suppliers (name, email, contact_no, street, city, state, pincode) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
      [name, email, contact_no, street, city, state, pincode]
    );
    res.json(newSupplier.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   PUT api/suppliers/:id
// @desc    Update supplier
// @access  Private
router.put('/:id', auth, async (req, res) => {
  const { id } = req.params;
  const { name, email, contact_no, street, city, state, pincode } = req.body;

  try {
    const supplierItem = await pool.query('SELECT * FROM suppliers WHERE id = $1', [id]);
    if (supplierItem.rows.length === 0) {
      return res.status(404).json({ msg: 'Supplier not found' });
    }

    const updatedSupplier = await pool.query(
      'UPDATE suppliers SET name=$1, email=$2, contact_no=$3, street=$4, city=$5, state=$6, pincode=$7 WHERE id=$8 RETURNING *',
      [name, email, contact_no, street, city, state, pincode, id]
    );
    res.json(updatedSupplier.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   DELETE api/suppliers/:id
// @desc    Delete supplier
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  const { id } = req.params;

  try {
    const deleteResult = await pool.query('DELETE FROM suppliers WHERE id = $1 RETURNING *', [id]);
    
    if (deleteResult.rows.length === 0) {
      return res.status(404).json({ msg: 'Supplier not found' });
    }
    res.json({ msg: 'Supplier removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
