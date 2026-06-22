import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../../hooks/useApi';
import { useToast } from '../common/Toast';
import {
  ArrowLeft,
  BarChart3,
  Table2,
  Clock,
  MessageSquare,
  FileText,
  Download,
} from 'lucide-react';
import './Dashboard.css';

export default function ResponsesView() {
  const { id } = useParams();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('table'); // 'table' | 'summary'

  useEffect(() => {
    api.getSubmissions(id)
      .then((res) => setData(res.data))
      .catch(() => toast.error('Failed to load responses'))
      .finally(() => setLoading(false));
  }, [id]);

  const exportCSV = () => {
    if (!data || !data.submissions.length) return;

    const fields = data.form.fields;
    const headers = ['#', 'Submitted At', ...fields.map((f) => f.label)];
    const rows = data.submissions.map((sub, i) => {
      const responses = sub.responses instanceof Map
        ? Object.fromEntries(sub.responses)
        : (sub.responses || {});

      return [
        i + 1,
        new Date(sub.submittedAt).toLocaleString(),
        ...fields.map((f) => {
          const val = responses[f.id];
          if (Array.isArray(val)) return val.join(', ');
          return val ?? '';
        }),
      ];
    });

    const csvContent = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${data.form.title || 'responses'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('CSV exported!');
  };

  if (loading) {
    return (
      <div className="page-loader">
        <div className="spinner spinner-lg" />
        <p>Loading responses...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="container" style={{ paddingTop: 'var(--space-xl)' }}>
        <p className="text-secondary">Form not found</p>
      </div>
    );
  }

  const { form, submissions, totalCount } = data;

  const getSummary = (field) => {
    const counts = {};
    submissions.forEach((sub) => {
      const responses = sub.responses instanceof Map
        ? Object.fromEntries(sub.responses)
        : (sub.responses || {});
      const val = responses[field.id];

      if (Array.isArray(val)) {
        val.forEach((v) => {
          counts[v] = (counts[v] || 0) + 1;
        });
      } else if (val !== undefined && val !== null && val !== '') {
        counts[val] = (counts[val] || 0) + 1;
      }
    });
    return counts;
  };

  return (
    <div className="responses-container container animate-fade-in">
      {/* Header */}
      <div className="responses-header">
        <div className="responses-header-left">
          <Link to="/" className="btn btn-icon">
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="responses-title">{form.title}</h1>
            <div className="responses-meta">
              <span>
                <MessageSquare size={14} />
                {totalCount} response{totalCount !== 1 ? 's' : ''}
              </span>
              <span>
                <FileText size={14} />
                {form.fields.length} fields
              </span>
            </div>
          </div>
        </div>

        <div className="responses-header-actions">
          {/* View toggle */}
          <div className="view-toggle">
            <button
              className={`view-toggle-btn ${view === 'summary' ? 'active' : ''}`}
              onClick={() => setView('summary')}
            >
              <BarChart3 size={15} />
              Summary
            </button>
            <button
              className={`view-toggle-btn ${view === 'table' ? 'active' : ''}`}
              onClick={() => setView('table')}
            >
              <Table2 size={15} />
              Table
            </button>
          </div>

          <button className="btn" onClick={exportCSV} disabled={submissions.length === 0}>
            <Download size={16} />
            Export CSV
          </button>
        </div>
      </div>

      {submissions.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <MessageSquare size={36} />
          </div>
          <h3>No responses yet</h3>
          <p>Share your form to start collecting responses</p>
          <button
            className="btn btn-primary"
            onClick={() => {
              navigator.clipboard.writeText(`${window.location.origin}/form/${id}`);
              toast.success('Form link copied!');
            }}
          >
            Copy form link
          </button>
        </div>
      ) : view === 'table' ? (
        /* Table View */
        <div className="responses-table-wrapper glass-card">
          <table className="responses-table">
            <thead>
              <tr>
                <th>#</th>
                <th>
                  <Clock size={13} /> Submitted
                </th>
                {form.fields.map((field) => (
                  <th key={field.id}>{field.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {submissions.map((sub, i) => {
                const responses = sub.responses instanceof Map
                  ? Object.fromEntries(sub.responses)
                  : (sub.responses || {});

                return (
                  <tr key={sub._id}>
                    <td className="text-tertiary">{i + 1}</td>
                    <td className="text-secondary text-sm">
                      {new Date(sub.submittedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    {form.fields.map((field) => {
                      const val = responses[field.id];
                      return (
                        <td key={field.id}>
                          {Array.isArray(val) ? val.join(', ') : (val ?? '—')}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        /* Summary View */
        <div className="responses-summary stagger-children">
          {form.fields.map((field) => {
            const summary = getSummary(field);
            const entries = Object.entries(summary).sort((a, b) => b[1] - a[1]);
            const maxCount = Math.max(...Object.values(summary), 1);

            return (
              <div key={field.id} className="summary-card glass-card">
                <h3 className="summary-card-title">{field.label}</h3>
                <p className="text-xs text-secondary mb-md">
                  {totalCount} response{totalCount !== 1 ? 's' : ''}
                </p>

                {entries.length === 0 ? (
                  <p className="text-tertiary text-sm">No responses for this field</p>
                ) : ['multiple_choice', 'checkbox', 'dropdown', 'linear_scale'].includes(field.type) ? (
                  <div className="summary-bars">
                    {entries.map(([value, count]) => (
                      <div key={value} className="summary-bar-row">
                        <div className="summary-bar-label">
                          <span>{value}</span>
                          <span className="text-secondary">{count} ({Math.round((count / totalCount) * 100)}%)</span>
                        </div>
                        <div className="summary-bar-track">
                          <div
                            className="summary-bar-fill"
                            style={{ width: `${(count / maxCount) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="summary-text-responses">
                    {entries.slice(0, 10).map(([value, count]) => (
                      <div key={value} className="summary-text-item">
                        <span>{value}</span>
                        {count > 1 && <span className="badge badge-accent">{count}x</span>}
                      </div>
                    ))}
                    {entries.length > 10 && (
                      <p className="text-tertiary text-sm">
                        + {entries.length - 10} more responses
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
