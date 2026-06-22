import { useForm } from '../../context/FormContext';
import { getFieldType } from '../../utils/fieldTypes';
import { X, Plus, Trash2 } from 'lucide-react';

export default function FieldConfigurator() {
  const { fields, selectedFieldId, updateField, selectField } = useForm();
  const field = fields.find((f) => f.id === selectedFieldId);

  if (!field) {
    return (
      <aside className="field-configurator field-configurator-empty">
        <div className="configurator-empty-state">
          <p className="text-secondary text-sm">Select a field to configure its properties</p>
        </div>
      </aside>
    );
  }

  const fieldType = getFieldType(field.type);
  const Icon = fieldType?.icon;
  const hasOptions = ['multiple_choice', 'checkbox', 'dropdown'].includes(field.type);
  const isScale = field.type === 'linear_scale';

  const handleChange = (key, value) => {
    updateField(field.id, { [key]: value });
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...(field.options || [])];
    newOptions[index] = value;
    updateField(field.id, { options: newOptions });
  };

  const addOption = () => {
    const newOptions = [...(field.options || []), `Option ${(field.options?.length || 0) + 1}`];
    updateField(field.id, { options: newOptions });
  };

  const removeOption = (index) => {
    const newOptions = (field.options || []).filter((_, i) => i !== index);
    updateField(field.id, { options: newOptions });
  };

  return (
    <aside className="field-configurator animate-slide-in-right" key={field.id}>
      <div className="configurator-header">
        <div className="configurator-title">
          {Icon && <Icon size={16} />}
          <span>{fieldType?.label}</span>
        </div>
        <button className="btn btn-icon-sm" onClick={() => selectField(null)} title="Close">
          <X size={14} />
        </button>
      </div>

      <div className="configurator-body">
        {/* Label */}
        <div className="config-group">
          <label htmlFor="field-label">Question</label>
          <input
            id="field-label"
            type="text"
            value={field.label}
            onChange={(e) => handleChange('label', e.target.value)}
            placeholder="Enter your question"
          />
        </div>

        {/* Placeholder (for text fields) */}
        {(field.type === 'short_text' || field.type === 'long_text') && (
          <div className="config-group">
            <label htmlFor="field-placeholder">Placeholder</label>
            <input
              id="field-placeholder"
              type="text"
              value={field.placeholder || ''}
              onChange={(e) => handleChange('placeholder', e.target.value)}
              placeholder="Placeholder text"
            />
          </div>
        )}

        {/* Options (for choice fields) */}
        {hasOptions && (
          <div className="config-group">
            <label>Options</label>
            <div className="config-options">
              {(field.options || []).map((opt, i) => (
                <div key={i} className="config-option-row">
                  <span className="config-option-number">{i + 1}</span>
                  <input
                    type="text"
                    value={opt}
                    onChange={(e) => handleOptionChange(i, e.target.value)}
                    placeholder={`Option ${i + 1}`}
                  />
                  {(field.options?.length || 0) > 1 && (
                    <button
                      className="btn btn-icon-sm btn-danger"
                      onClick={() => removeOption(i)}
                      title="Remove option"
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>
              ))}
              <button className="btn btn-sm" onClick={addOption}>
                <Plus size={14} />
                Add option
              </button>
            </div>
          </div>
        )}

        {/* Scale config */}
        {isScale && (
          <>
            <div className="config-group">
              <label htmlFor="scale-min">Scale minimum</label>
              <select
                id="scale-min"
                value={field.scaleMin || 0}
                onChange={(e) => handleChange('scaleMin', parseInt(e.target.value))}
              >
                <option value={0}>0</option>
                <option value={1}>1</option>
              </select>
            </div>
            <div className="config-group">
              <label htmlFor="scale-max">Scale maximum</label>
              <select
                id="scale-max"
                value={field.scaleMax || 5}
                onChange={(e) => handleChange('scaleMax', parseInt(e.target.value))}
              >
                {[2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </div>
            <div className="config-group">
              <label htmlFor="scale-min-label">Min label (optional)</label>
              <input
                id="scale-min-label"
                type="text"
                value={field.scaleMinLabel || ''}
                onChange={(e) => handleChange('scaleMinLabel', e.target.value)}
                placeholder="e.g. Not at all"
              />
            </div>
            <div className="config-group">
              <label htmlFor="scale-max-label">Max label (optional)</label>
              <input
                id="scale-max-label"
                type="text"
                value={field.scaleMaxLabel || ''}
                onChange={(e) => handleChange('scaleMaxLabel', e.target.value)}
                placeholder="e.g. Very much"
              />
            </div>
          </>
        )}

        {/* Required toggle */}
        <div className="config-group config-toggle-group">
          <label htmlFor="field-required">Required</label>
          <button
            id="field-required"
            className={`toggle ${field.required ? 'toggle-active' : ''}`}
            onClick={() => handleChange('required', !field.required)}
            role="switch"
            aria-checked={field.required}
          >
            <span className="toggle-thumb" />
          </button>
        </div>
      </div>
    </aside>
  );
}
