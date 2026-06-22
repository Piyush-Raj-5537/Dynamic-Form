export default function FieldRenderer({ field, value, onChange, error }) {
  const handleChange = (val) => onChange(field.id, val);

  switch (field.type) {
    case 'short_text':
      return (
        <input
          id={`field-${field.id}`}
          type="text"
          value={value || ''}
          onChange={(e) => handleChange(e.target.value)}
          placeholder={field.placeholder || 'Your answer'}
        />
      );

    case 'long_text':
      return (
        <textarea
          id={`field-${field.id}`}
          value={value || ''}
          onChange={(e) => handleChange(e.target.value)}
          placeholder={field.placeholder || 'Your answer'}
          rows={4}
        />
      );

    case 'multiple_choice':
      return (
        <div className="renderer-options">
          {(field.options || []).map((option, i) => (
            <label key={i} className="custom-radio">
              <input
                type="radio"
                name={`field-${field.id}`}
                value={option}
                checked={value === option}
                onChange={() => handleChange(option)}
              />
              <span>{option}</span>
            </label>
          ))}
        </div>
      );

    case 'checkbox':
      return (
        <div className="renderer-options">
          {(field.options || []).map((option, i) => (
            <label key={i} className="custom-checkbox">
              <input
                type="checkbox"
                checked={(value || []).includes(option)}
                onChange={(e) => {
                  const current = value || [];
                  if (e.target.checked) {
                    handleChange([...current, option]);
                  } else {
                    handleChange(current.filter((v) => v !== option));
                  }
                }}
              />
              <span>{option}</span>
            </label>
          ))}
        </div>
      );

    case 'dropdown':
      return (
        <select
          id={`field-${field.id}`}
          value={value || ''}
          onChange={(e) => handleChange(e.target.value)}
        >
          <option value="">Choose</option>
          {(field.options || []).map((option, i) => (
            <option key={i} value={option}>{option}</option>
          ))}
        </select>
      );

    case 'date':
      return (
        <input
          id={`field-${field.id}`}
          type="date"
          value={value || ''}
          onChange={(e) => handleChange(e.target.value)}
        />
      );

    case 'linear_scale': {
      const min = field.scaleMin ?? 1;
      const max = field.scaleMax ?? 5;
      return (
        <div className="renderer-scale">
          {field.scaleMinLabel && (
            <span className="scale-label">{field.scaleMinLabel}</span>
          )}
          <div className="scale-options">
            {Array.from({ length: max - min + 1 }, (_, i) => {
              const num = min + i;
              return (
                <label key={num} className="scale-option">
                  <input
                    type="radio"
                    name={`field-${field.id}`}
                    value={num}
                    checked={value === num || value === String(num)}
                    onChange={() => handleChange(num)}
                  />
                  <span className="scale-number">{num}</span>
                </label>
              );
            })}
          </div>
          {field.scaleMaxLabel && (
            <span className="scale-label">{field.scaleMaxLabel}</span>
          )}
        </div>
      );
    }

    default:
      return <p className="text-secondary">Unsupported field type</p>;
  }
}
