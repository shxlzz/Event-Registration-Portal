const express = require('express');
const router = express.Router();
const Participant = require('../models/Participant');

// POST - Register a new participant
router.post('/register', async (req, res) => {
  try {
    const { fullName, email, phone, eventName, organization } = req.body;

    // Backend validation
    if (!fullName || !email || !phone || !eventName) {
      return res.status(400).json({
        success: false,
        message: 'All required fields must be filled'
      });
    }

    // Check for duplicate registration (same email + same event)
    const existing = await Participant.findOne({ email, eventName });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'You are already registered for this event!'
      });
    }

    // Save to database
    const participant = new Participant({
      fullName,
      email,
      phone,
      eventName,
      organization
    });

    await participant.save();

    res.status(201).json({
      success: true,
      message: `🎉 Registration successful! Welcome ${fullName}, you are registered for ${eventName}.`,
      data: participant
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Email already registered'
      });
    }
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// GET - Fetch all participants (Admin view)
router.get('/participants', async (req, res) => {
  try {
    const participants = await Participant.find().sort({ registeredAt: -1 });
    res.status(200).json({
      success: true,
      count: participants.length,
      data: participants
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE - Remove a participant (Admin)
router.delete('/participants/:id', async (req, res) => {
  try {
    await Participant.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Participant removed' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST - Admin login
router.post('/admin/login', (req, res) => {
  const { username, password } = req.body;
  if (username === 'admin' && password === 'admin123') {
    res.status(200).json({ success: true, message: 'Login successful' });
  } else {
    res.status(401).json({ success: false, message: 'Invalid credentials' });
  }
});

module.exports = router;