import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../../hooks/useApi';
import { useToast } from '../common/Toast';
import FieldRenderer from './FieldRenderer';
import { Send, CheckCircle, ArrowLeft, Loader, FileText } from 'lucide-react';
import './FormRenderer.css';

export default function FormRenderer() {
  const { id } = useParams();
  const toast = useToast();
  const [form, setForm] = useState(null);
  const [responses, setResponses] = useState({});
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    api.getForm(id)
      .then((res) => setForm(res.data))
      .catch(() => toast.error('Form not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleFieldChange = (fieldId, value) => {
    setResponses((prev) => ({ ...prev, [fieldId]: value }));
    // Clear error on change
    if (errors[fieldId]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[fieldId];
        return next;
      });
    }
  };

  const validate = () => {
    const newErrors = {};
    for (const field of form.fields) {
      if (field.required) {
        const val = responses[field.id];
        if (val === undefined || val === null || val === '' ||
            (Array.isArray(val) && val.length === 0)) {
          newErrors[field.id] = 'This field is required';
        }
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error('Please fill in all required fields');
      return;
    }

    setSubmitting(true);
    try {
      await api.submitForm(id, responses);
      setSubmitted(true);
    } catch (err) {
      toast.error(err.message || 'Failed to submit');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setResponses({});
    setErrors({});
    setSubmitted(false);
  };

  if (loading) {
    return (
      <div className="page-loader">
        <div className="spinner spinner-lg" />
        <p>Loading form...</p>
      </div>
    );
  }

  if (!form) {
    return (
      <div className="renderer-container">
        <div className="renderer-error">
          <h2>Form not found</h2>
          <p className="text-secondary">This form may have been deleted or the link is incorrect.</p>
          <Link to="/" className="btn btn-primary mt-lg">
            <ArrowLeft size={16} /> Go Home
          </Link>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="renderer-container">
        <div className="renderer-success animate-scale-in">
          <div className="success-icon">
            <CheckCircle size={48} />
          </div>
          <h2>Response submitted!</h2>
          <p className="text-secondary">Thank you for filling out <strong>{form.title}</strong></p>
          <div className="success-actions">
            <button className="btn" onClick={handleReset}>
              Submit another response
            </button>
            <Link to="/" className="btn btn-primary">
              Go Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="renderer-container">
      <form onSubmit={handleSubmit} className="renderer-form animate-fade-in-up">
        {/* Form header */}
        <div className="renderer-header" style={{ borderTopColor: form.headerColor || '#7c3aed' }}>
          <div className="renderer-header-icon">
            <FileText size={24} />
          </div>
          <h1 className="renderer-title">{form.title}</h1>
          {form.description && (
            <p className="renderer-description">{form.description}</p>
          )}
          {form.fields.some((f) => f.required) && (
            <p className="renderer-required-note">
              <span className="text-danger">*</span> Indicates required question
            </p>
          )}
        </div>

        {/* Fields */}
        <div className="renderer-fields stagger-children">
          {form.fields.map((field) => (
            <div
              key={field.id}
              className={`renderer-field ${errors[field.id] ? 'renderer-field-error' : ''}`}
              id={`renderer-field-${field.id}`}
            >
              <label className="renderer-field-label" htmlFor={`field-${field.id}`}>
                {field.label}
                {field.required && <span className="text-danger"> *</span>}
              </label>

              <FieldRenderer
                field={field}
                value={responses[field.id]}
                onChange={handleFieldChange}
                error={errors[field.id]}
              />

              {errors[field.id] && (
                <span className="renderer-field-error-msg">{errors[field.id]}</span>
              )}
            </div>
          ))}
        </div>

        {/* Submit */}
        <div className="renderer-footer">
          <button
            type="submit"
            className="btn btn-primary btn-lg"
            disabled={submitting}
            id="submit-form-btn"
          >
            {submitting ? (
              <>
                <Loader size={18} className="spinning" /> Submitting...
              </>
            ) : (
              <>
                <Send size={18} /> Submit
              </>
            )}
          </button>
          <button type="button" className="btn" onClick={handleReset}>
            Clear form
          </button>
        </div>
      </form>
    </div>
  );
}
