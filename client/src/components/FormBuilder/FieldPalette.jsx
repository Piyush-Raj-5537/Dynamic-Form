import { FIELD_TYPES } from '../../utils/fieldTypes';
import { useForm } from '../../context/FormContext';
import { Plus } from 'lucide-react';

export default function FieldPalette() {
  const { addField } = useForm();

  return (
    <aside className="field-palette">
      <div className="palette-header">
        <h3>Add Fields</h3>
        <p className="text-secondary text-sm">Click to add a field</p>
      </div>

      <div className="palette-items stagger-children">
        {FIELD_TYPES.map((fieldType) => {
          const Icon = fieldType.icon;
          return (
            <button
              key={fieldType.type}
              className="palette-item"
              onClick={() => addField(fieldType.type)}
              title={fieldType.description}
              id={`palette-${fieldType.type}`}
            >
              <div className="palette-item-icon">
                <Icon size={18} />
              </div>
              <div className="palette-item-info">
                <span className="palette-item-label">{fieldType.label}</span>
                <span className="palette-item-desc">{fieldType.description}</span>
              </div>
              <Plus size={14} className="palette-item-add" />
            </button>
          );
        })}
      </div>
    </aside>
  );
}
