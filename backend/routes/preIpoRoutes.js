const express = require('express');
const router = express.Router();
const { canAccessUser } = require('../utils/accessScope');
const PreIPO = require('../models/PreIPO');
const PreIPOAllocation = require('../models/PreIPOAllocation');
const { protect, admin, adminOrSuperPartner } = require('../middleware/authMiddleware');

// Get all Pre-IPOs
router.get('/', protect, async (req, res) => {
  try {
    const preIpos = await PreIPO.find({}).sort('-createdAt');
    res.json(preIpos);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create new Pre-IPO (Admin Only)
router.post('/', protect, admin, async (req, res) => {
  try {
    const { name, subCategory, price, totalEquity, description, code } = req.body;
    
    // Generate a code if none provided
    const ipoCode = code || `STR-${name.substring(0, 3).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const preIpo = await PreIPO.create({
      code: ipoCode,
      name,
      subCategory,
      price,
      totalEquity,
      availableEquity: totalEquity, // initially full amount is available
      description,
      tracking: ['Order Placed', 'Payment Verified', 'Transfer Initiated', 'Shares Credited'],
      createdBy: req.user._id
    });
    
    res.status(201).json(preIpo);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update Pre-IPO (Admin Only)
router.put('/:id', protect, admin, async (req, res) => {
  try {
    const preIpo = await PreIPO.findById(req.params.id);
    if (!preIpo) return res.status(404).json({ message: 'Pre-IPO not found' });

    const { price, totalEquity, status } = req.body;

    if (price !== undefined) preIpo.price = price;
    if (status !== undefined) preIpo.status = status;
    
    if (totalEquity !== undefined) {
      // Adjust available equity based on the change in total equity
      const difference = Number(totalEquity) - preIpo.totalEquity;
      preIpo.totalEquity = totalEquity;
      preIpo.availableEquity += difference;
    }

    const updatedPreIpo = await preIpo.save();
    res.json(updatedPreIpo);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete Pre-IPO (Admin Only)
router.delete('/:id', protect, admin, async (req, res) => {
  try {
    const preIpo = await PreIPO.findById(req.params.id);
    if (!preIpo) return res.status(404).json({ message: 'Pre-IPO not found' });
    
    await preIpo.deleteOne();
    res.json({ message: 'Pre-IPO removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Allocate shares to a client (Admin, Partner, Super Partner)
router.post('/:id/allocate', protect, adminOrSuperPartner, async (req, res) => {
  try {
    const { clientId, clientName = 'Client', quantity } = req.body;
    const qty = Number(quantity);
    
    if (!qty || qty <= 0) {
      return res.status(400).json({ message: 'Valid quantity is required' });
    }

    if (!Number.isInteger(qty)) return res.status(400).json({ message: 'Quantity must be a whole number' });
    if (!clientId || !(await canAccessUser(req.user, clientId))) {
      return res.status(403).json({ message: 'Not authorized for this client' });
    }

    // One step, so two people can never sell the same shares
    const preIpo = await PreIPO.findOneAndUpdate(
      { _id: req.params.id, status: { $ne: false }, availableEquity: { $gte: qty } },
      { $inc: { availableEquity: -qty } },
      { new: true }
    );
    if (!preIpo) {
      const current = await PreIPO.findById(req.params.id);
      if (!current) return res.status(404).json({ message: 'Pre-IPO not found' });
      return res.status(400).json({
        message: current.status === false ? 'This share is not on sale now.' : `Insufficient shares available. Only ${current.availableEquity} left.`
      });
    }

    // the price is saved as text and may hold a rupee sign or commas
    const price = Number(String(preIpo.price).replace(/[^0-9.]/g, '')) || 0;
    let allocation;
    try {
      allocation = await PreIPOAllocation.create({
        preIpo: preIpo._id,
        client: clientId,
        clientName,
        quantity: qty,
        priceAtAllocation: price,
        totalAmount: price * qty,
        allocatedBy: req.user._id
      });
    } catch (error) {
      await PreIPO.updateOne({ _id: preIpo._id }, { $inc: { availableEquity: qty } });
      throw error;
    }

    res.status(201).json({ preIpo, allocation });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
