import {
  Type,
  AlignLeft,
  CircleDot,
  CheckSquare,
  ChevronDown,
  Calendar,
  SlidersHorizontal,
} from 'lucide-react';

export const FIELD_TYPES = [
  {
    type: 'short_text',
    label: 'Short Answer',
    icon: Type,
    description: 'Single line text input',
    defaultConfig: {
      label: 'Short Answer',
      placeholder: 'Your answer',
      required: false,
    },
  },
  {
    type: 'long_text',
    label: 'Paragraph',
    icon: AlignLeft,
    description: 'Multi-line text input',
    defaultConfig: {
      label: 'Paragraph',
      placeholder: 'Your answer',
      required: false,
    },
  },
  {
    type: 'multiple_choice',
    label: 'Multiple Choice',
    icon: CircleDot,
    description: 'Select one option',
    defaultConfig: {
      label: 'Multiple Choice',
      required: false,
      options: ['Option 1', 'Option 2', 'Option 3'],
    },
  },
  {
    type: 'checkbox',
    label: 'Checkboxes',
    icon: CheckSquare,
    description: 'Select multiple options',
    defaultConfig: {
      label: 'Checkboxes',
      required: false,
      options: ['Option 1', 'Option 2', 'Option 3'],
    },
  },
  {
    type: 'dropdown',
    label: 'Dropdown',
    icon: ChevronDown,
    description: 'Dropdown selection',
    defaultConfig: {
      label: 'Dropdown',
      required: false,
      options: ['Option 1', 'Option 2', 'Option 3'],
    },
  },
  {
    type: 'date',
    label: 'Date',
    icon: Calendar,
    description: 'Date picker',
    defaultConfig: {
      label: 'Date',
      required: false,
    },
  },
  {
    type: 'linear_scale',
    label: 'Linear Scale',
    icon: SlidersHorizontal,
    description: 'Numeric rating scale',
    defaultConfig: {
      label: 'Linear Scale',
      required: false,
      scaleMin: 1,
      scaleMax: 5,
      scaleMinLabel: '',
      scaleMaxLabel: '',
    },
  },
];

export const getFieldType = (type) => FIELD_TYPES.find((f) => f.type === type);
