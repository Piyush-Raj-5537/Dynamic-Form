import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useForm } from '../../context/FormContext';
import { getFieldType } from '../../utils/fieldTypes';
import { GripVertical, Trash2, Copy } from 'lucide-react';

export default function FieldCard({ field }) {
  const { selectedFieldId, selectField, removeField, duplicateField } = useForm();
  const isSelected = selectedFieldId === field.id;

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: field.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 10 : 'auto',
  };

  const fieldType = getFieldType(field.type);
  const Icon = fieldType?.icon;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`field-card ${isSelected ? 'field-card-selected' : ''}`}
      onClick={() => selectField(field.id)}
      id={`field-card-${field.id}`}
    >
      {/* Drag handle */}
      <div className="field-card-drag" {...attributes} {...listeners}>
        <GripVertical size={16} />
      </div>

      {/* Content */}
      <div className="field-card-content">
        <div className="field-card-header">
          <div className="field-card-type">
            {Icon && <Icon size={14} />}
            <span>{fieldType?.label}</span>
          </div>
          <div className="field-card-actions">
            <button
              className="btn btn-icon-sm"
              onClick={(e) => {
                e.stopPropagation();
                duplicateField(field.id);
              }}
              title="Duplicate field"
            >
              <Copy size={13} />
            </button>
            <button
              className="btn btn-icon-sm btn-danger"
              onClick={(e) => {
                e.stopPropagation();
                removeField(field.id);
              }}
              title="Delete field"
            >
              <Trash2 size={13} />
            </button>
          </div>
        </div>

        <div className="field-card-label">
          {field.label}
          {field.required && <span className="field-required">*</span>}
        </div>

        {/* Field preview */}
        <div className="field-card-preview">
          {renderFieldPreview(field)}
        </div>
      </div>

      {/* Selection indicator */}
      {isSelected && <div className="field-card-indicator" />}
    </div>
  );
}

function renderFieldPreview(field) {
  switch (field.type) {
    case 'short_text':
      return (
        <div className="preview-input">
          {field.placeholder || 'Short answer text'}
        </div>
      );

    case 'long_text':
      return (
        <div className="preview-textarea">
          {field.placeholder || 'Long answer text'}
        </div>
      );

    case 'multiple_choice':
      return (
        <div className="preview-options">
          {(field.options || []).map((opt, i) => (
            <div key={i} className="preview-radio">
              <span className="preview-radio-dot" />
              <span>{opt}</span>
            </div>
          ))}
        </div>
      );

    case 'checkbox':
      return (
        <div className="preview-options">
          {(field.options || []).map((opt, i) => (
            <div key={i} className="preview-check">
              <span className="preview-check-box" />
              <span>{opt}</span>
            </div>
          ))}
        </div>
      );

    case 'dropdown':
      return (
        <div className="preview-input">
          Choose ▾
        </div>
      );

    case 'date':
      return (
        <div className="preview-input">
          Month / Day / Year
        </div>
      );

    case 'linear_scale':
      return (
        <div className="preview-scale">
          {field.scaleMinLabel && <span className="text-xs text-secondary">{field.scaleMinLabel}</span>}
          <div className="preview-scale-dots">
            {Array.from({ length: (field.scaleMax || 5) - (field.scaleMin || 1) + 1 }, (_, i) => (
              <div key={i} className="preview-scale-dot">
                {(field.scaleMin || 1) + i}
              </div>
            ))}
          </div>
          {field.scaleMaxLabel && <span className="text-xs text-secondary">{field.scaleMaxLabel}</span>}
        </div>
      );

    default:
      return null;
  }
}
