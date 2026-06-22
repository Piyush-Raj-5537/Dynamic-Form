const express = require('express');
const Submission = require('../models/Submission');
const Form = require('../models/Form');

const router = express.Router();

// Submit a response to a form
router.post('/:formId/submit', async (req, res, next) => {
  try {
    const form = await Form.findById(req.params.formId);

    if (!form) {
      return res.status(404).json({ success: false, error: 'Form not found' });
    }

    // Validate required fields
    const errors = [];
    for (const field of form.fields) {
      if (field.required) {
        const value = req.body.responses?.[field.id];
        if (value === undefined || value === null || value === '' ||
            (Array.isArray(value) && value.length === 0)) {
          errors.push(`"${field.label}" is required`);
        }
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors,
      });
    }

    const submission = await Submission.create({
      formId: req.params.formId,
      responses: req.body.responses || {},
    });

    res.status(201).json({ success: true, data: submission });
  } catch (error) {
    next(error);
  }
});

// Get all submissions for a form
router.get('/:formId/submissions', async (req, res, next) => {
  try {
    const form = await Form.findById(req.params.formId);

    if (!form) {
      return res.status(404).json({ success: false, error: 'Form not found' });
    }

    const submissions = await Submission.find({ formId: req.params.formId })
      .sort({ submittedAt: -1 });

    res.json({
      success: true,
      data: {
        form,
        submissions,
        totalCount: submissions.length,
      },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
