import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../hooks/useApi';
import { useToast } from '../common/Toast';
import {
  Plus,
  FileText,
  BarChart3,
  Pencil,
  Trash2,
  ExternalLink,
  Clock,
  MessageSquare,
  Loader,
} from 'lucide-react';
import './Dashboard.css';

export default function Dashboard() {
  const [forms, setForms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);
  const toast = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    loadForms();
  }, []);

  const loadForms = async () => {
    try {
      const res = await api.getForms();
      setForms(res.data);
    } catch (err) {
      toast.error('Failed to load forms');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"? This will also delete all responses.`)) return;

    setDeleting(id);
    try {
      await api.deleteForm(id);
      setForms((prev) => prev.filter((f) => f._id !== id));
      toast.success('Form deleted');
    } catch (err) {
      toast.error('Failed to delete form');
    } finally {
      setDeleting(null);
    }
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="page-loader">
        <div className="spinner spinner-lg" />
        <p>Loading your forms...</p>
      </div>
    );
  }

  return (
    <div className="dashboard container animate-fade-in">
      {/* Header */}
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-title">My Forms</h1>
          <p className="text-secondary">Create, manage, and analyze your forms</p>
        </div>
        <Link to="/builder" className="btn btn-primary btn-lg" id="create-form-btn">
          <Plus size={18} />
          Create Form
        </Link>
      </div>

      {/* Forms grid */}
      {forms.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <FileText size={36} />
          </div>
          <h3>No forms yet</h3>
          <p>Create your first form to get started collecting responses</p>
          <Link to="/builder" className="btn btn-primary">
            <Plus size={16} /> Create your first form
          </Link>
        </div>
      ) : (
        <div className="dashboard-grid stagger-children">
          {forms.map((form) => (
            <div key={form._id} className="form-card glass-card" id={`form-card-${form._id}`}>
              {/* Card accent bar */}
              <div
                className="form-card-accent"
                style={{ background: form.headerColor || 'var(--accent-gradient)' }}
              />

              <div className="form-card-body">
                <div className="form-card-header">
                  <h3 className="form-card-title">{form.title || 'Untitled Form'}</h3>
                  {form.isPublished && (
                    <span className="badge badge-success">Published</span>
                  )}
                </div>

                {form.description && (
                  <p className="form-card-desc">{form.description}</p>
                )}

                <div className="form-card-meta">
                  <span className="form-card-meta-item">
                    <Clock size={13} />
                    {formatDate(form.updatedAt)}
                  </span>
                  <span className="form-card-meta-item">
                    <MessageSquare size={13} />
                    {form.responseCount || 0} responses
                  </span>
                  <span className="form-card-meta-item">
                    <FileText size={13} />
                    {form.fields?.length || 0} fields
                  </span>
                </div>
              </div>

              <div className="form-card-actions">
                <button
                  className="btn btn-sm"
                  onClick={() => navigate(`/builder/${form._id}`)}
                  title="Edit form"
                >
                  <Pencil size={14} />
                  Edit
                </button>
                <button
                  className="btn btn-sm"
                  onClick={() => navigate(`/form/${form._id}/responses`)}
                  title="View responses"
                >
                  <BarChart3 size={14} />
                  Responses
                </button>
                <button
                  className="btn btn-sm"
                  onClick={() => window.open(`/form/${form._id}`, '_blank')}
                  title="Open form"
                >
                  <ExternalLink size={14} />
                </button>
                <button
                  className="btn btn-sm btn-danger"
                  onClick={() => handleDelete(form._id, form.title)}
                  disabled={deleting === form._id}
                  title="Delete form"
                >
                  {deleting === form._id ? (
                    <Loader size={14} className="spinning" />
                  ) : (
                    <Trash2 size={14} />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
