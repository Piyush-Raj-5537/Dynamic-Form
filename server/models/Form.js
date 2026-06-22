const mongoose = require('mongoose');

const fieldSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    required: true,
    enum: ['short_text', 'long_text', 'multiple_choice', 'checkbox', 'dropdown', 'date', 'linear_scale'],
  },
  label: {
    type: String,
    required: true,
    default: 'Untitled Question',
  },
  required: {
    type: Boolean,
    default: false,
  },
  placeholder: {
    type: String,
    default: '',
  },
  options: {
    type: [String],
    default: [],
  },
  scaleMin: {
    type: Number,
    default: 1,
  },
  scaleMax: {
    type: Number,
    default: 5,
  },
  scaleMinLabel: {
    type: String,
    default: '',
  },
  scaleMaxLabel: {
    type: String,
    default: '',
  },
}, { _id: false });

const formSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    default: 'Untitled Form',
  },
  description: {
    type: String,
    default: '',
  },
  fields: {
    type: [fieldSchema],
    default: [],
  },
  isPublished: {
    type: Boolean,
    default: false,
  },
  headerColor: {
    type: String,
    default: '#7c3aed',
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Form', formSchema);
