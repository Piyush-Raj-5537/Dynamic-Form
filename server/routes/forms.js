const express = require('express');
const Form = require('../models/Form');

const router = express.Router();

// Create a new form
router.post('/', async (req, res, next) => {
  try {
    const form = await Form.create({
      title: req.body.title || 'Untitled Form',
      description: req.body.description || '',
      fields: req.body.fields || [],
      isPublished: req.body.isPublished || false,
      headerColor: req.body.headerColor || '#7c3aed',
    });

    res.status(201).json({ success: true, data: form });
  } catch (error) {
    next(error);
  }
});

// Get all forms
router.get('/', async (req, res, next) => {
  try {
    const forms = await Form.find().sort({ updatedAt: -1 }).lean();

    // Attach submission count to each form
    const Submission = require('../models/Submission');
    const formsWithCount = await Promise.all(
      forms.map(async (form) => {
        const responseCount = await Submission.countDocuments({ formId: form._id });
        return { ...form, responseCount };
      })
    );

    res.json({ success: true, data: formsWithCount });
  } catch (error) {
    next(error);
  }
});

// Get a single form by ID
router.get('/:id', async (req, res, next) => {
  try {
    const form = await Form.findById(req.params.id);

    if (!form) {
      return res.status(404).json({ success: false, error: 'Form not found' });
    }

    res.json({ success: true, data: form });
  } catch (error) {
    next(error);
  }
});

// Update a form
router.put('/:id', async (req, res, next) => {
  try {
    const form = await Form.findByIdAndUpdate(
      req.params.id,
      {
        title: req.body.title,
        description: req.body.description,
        fields: req.body.fields,
        isPublished: req.body.isPublished,
        headerColor: req.body.headerColor,
      },
      { new: true, runValidators: true }
    );

    if (!form) {
      return res.status(404).json({ success: false, error: 'Form not found' });
    }

    res.json({ success: true, data: form });
  } catch (error) {
    next(error);
  }
});

// Delete a form
router.delete('/:id', async (req, res, next) => {
  try {
    const form = await Form.findByIdAndDelete(req.params.id);

    if (!form) {
      return res.status(404).json({ success: false, error: 'Form not found' });
    }

    // Also delete associated submissions
    const Submission = require('../models/Submission');
    await Submission.deleteMany({ formId: req.params.id });

    res.json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
