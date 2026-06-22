import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';
import { useForm, FormProvider } from '../../context/FormContext';
import { useToast } from '../common/Toast';
import { api } from '../../hooks/useApi';
import FieldPalette from './FieldPalette';
import FieldCard from './FieldCard';
import FieldConfigurator from './FieldConfigurator';
import { Save, Eye, Send, Loader, Link as LinkIcon, FileText } from 'lucide-react';
import './FormBuilder.css';

function FormBuilderInner() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const form = useForm();
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(!!id);
  const [formId, setFormId] = useState(id || null);
  const [showShareModal, setShowShareModal] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Load existing form
  useEffect(() => {
    if (id) {
      setLoading(true);
      api.getForm(id)
        .then((res) => {
          form.setForm({
            title: res.data.title,
            description: res.data.description,
            fields: res.data.fields,
            isPublished: res.data.isPublished,
            headerColor: res.data.headerColor,
          });
          setFormId(res.data._id);
        })
        .catch((err) => {
          toast.error('Failed to load form');
          console.error(err);
        })
        .finally(() => setLoading(false));
    }
  }, [id]);

  const handleSave = useCallback(async () => {
    if (saving) return;
    setSaving(true);

    const payload = {
      title: form.title,
      description: form.description,
      fields: form.fields,
      isPublished: form.isPublished,
      headerColor: form.headerColor,
    };

    try {
      let res;
      if (formId) {
        res = await api.updateForm(formId, payload);
        toast.success('Form saved successfully!');
      } else {
        res = await api.createForm(payload);
        setFormId(res.data._id);
        navigate(`/builder/${res.data._id}`, { replace: true });
        toast.success('Form created successfully!');
      }
      form.markSaved();
    } catch (err) {
      toast.error(err.message || 'Failed to save form');
    } finally {
      setSaving(false);
    }
  }, [formId, form.title, form.description, form.fields, form.isPublished, saving]);

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (active.id !== over?.id) {
      const oldIndex = form.fields.findIndex((f) => f.id === active.id);
      const newIndex = form.fields.findIndex((f) => f.id === over.id);
      form.reorderFields(arrayMove(form.fields, oldIndex, newIndex));
    }
  };

  const shareUrl = formId ? `${window.location.origin}/form/${formId}` : '';

  const copyShareLink = () => {
    navigator.clipboard.writeText(shareUrl).then(() => {
      toast.success('Link copied to clipboard!');
    });
  };

  if (loading) {
    return (
      <div className="page-loader">
        <div className="spinner spinner-lg" />
        <p>Loading form...</p>
      </div>
    );
  }

  return (
    <div className="form-builder">
      {/* Builder Header */}
      <div className="builder-header">
        <div className="builder-header-left">
          <FileText size={20} className="text-accent" />
          <input
            type="text"
            className="builder-title-input"
            value={form.title}
            onChange={(e) => form.setTitle(e.target.value)}
            placeholder="Untitled Form"
            id="form-title-input"
          />
          {form.isDirty && <span className="badge badge-warning">Unsaved</span>}
        </div>
        <div className="builder-header-actions">
          {formId && (
            <>
              <button
                className="btn"
                onClick={() => window.open(`/form/${formId}`, '_blank')}
                title="Preview form"
              >
                <Eye size={16} />
                <span className="hide-mobile">Preview</span>
              </button>
              <button className="btn btn-success" onClick={() => setShowShareModal(true)}>
                <LinkIcon size={16} />
                <span className="hide-mobile">Share</span>
              </button>
            </>
          )}
          <button
            className="btn btn-primary"
            onClick={handleSave}
            disabled={saving}
            id="save-form-btn"
          >
            {saving ? <Loader size={16} className="spinning" /> : <Save size={16} />}
            <span>{saving ? 'Saving...' : 'Save'}</span>
          </button>
        </div>
      </div>

      {/* Form description */}
      <div className="builder-description">
        <input
          type="text"
          className="builder-desc-input"
          value={form.description}
          onChange={(e) => form.setDescription(e.target.value)}
          placeholder="Form description (optional)"
          id="form-description-input"
        />
      </div>

      {/* Builder Content: Palette | Canvas | Configurator */}
      <div className="builder-content">
        <FieldPalette />

        <div className="builder-canvas" onClick={(e) => {
          if (e.target === e.currentTarget) form.selectField(null);
        }}>
          {form.fields.length === 0 ? (
            <div className="canvas-empty">
              <div className="canvas-empty-icon">
                <Send size={32} />
              </div>
              <h3>Start building your form</h3>
              <p className="text-secondary">
                Click a field type from the left panel to add questions
              </p>
            </div>
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={form.fields.map((f) => f.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="canvas-fields stagger-children">
                  {form.fields.map((field) => (
                    <FieldCard key={field.id} field={field} />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          )}
        </div>

        <FieldConfigurator />
      </div>

      {/* Share Modal */}
      {showShareModal && (
        <div className="modal-overlay" onClick={() => setShowShareModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Share Form</h3>
              <button className="btn btn-icon-sm" onClick={() => setShowShareModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <p className="text-secondary mb-md">Share this link with respondents:</p>
              <div className="share-link-box">
                <input type="text" value={shareUrl} readOnly id="share-url" />
                <button className="btn btn-primary btn-sm" onClick={copyShareLink}>
                  Copy
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function FormBuilder() {
  return (
    <FormProvider>
      <FormBuilderInner />
    </FormProvider>
  );
}
