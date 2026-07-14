import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { X, Plus, Save, AlertCircle } from 'lucide-react';
import { Task, useApp } from '../App';
import { toast } from 'sonner';

interface TaskFormProps {
  task: Task | null;
  onClose: () => void;
}

const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'] as const;
const CATEGORIES = ['WORK', 'PERSONAL', 'SHOPPING', 'HEALTH', 'OTHER'] as const;

const PRIORITY_STYLE: Record<string, { color: string; bg: string; border: string }> = {
  LOW:    { color: '#6b7280', bg: 'rgba(107,114,128,0.12)', border: '1px solid rgba(107,114,128,0.3)' },
  MEDIUM: { color: '#818cf8', bg: 'rgba(129,140,248,0.12)', border: '1px solid rgba(129,140,248,0.3)' },
  HIGH:   { color: '#f97316', bg: 'rgba(249,115,22,0.12)',  border: '1px solid rgba(249,115,22,0.3)' },
  URGENT: { color: '#ef4444', bg: 'rgba(239,68,68,0.12)',   border: '1px solid rgba(239,68,68,0.3)' },
};

const CATEGORY_STYLE: Record<string, { color: string; bg: string; border: string }> = {
  WORK:     { color: '#60a5fa', bg: 'rgba(96,165,250,0.12)',  border: '1px solid rgba(96,165,250,0.3)' },
  PERSONAL: { color: '#c084fc', bg: 'rgba(192,132,252,0.12)', border: '1px solid rgba(192,132,252,0.3)' },
  SHOPPING: { color: '#34d399', bg: 'rgba(52,211,153,0.12)',  border: '1px solid rgba(52,211,153,0.3)' },
  HEALTH:   { color: '#fb7185', bg: 'rgba(251,113,133,0.12)', border: '1px solid rgba(251,113,133,0.3)' },
  OTHER:    { color: '#94a3b8', bg: 'rgba(148,163,184,0.12)', border: '1px solid rgba(148,163,184,0.3)' },
};

function FormField({ label, children, required }: { label: string; children: React.ReactNode; required?: boolean }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--bf-text2)', letterSpacing: '0.01em' }}>
        {label}{required && <span style={{ color: '#ef4444', marginLeft: 2 }}>*</span>}
      </label>
      {children}
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  height: 40,
  padding: '0 12px',
  borderRadius: 9,
  border: '1px solid var(--bf-border)',
  background: 'var(--bf-surface2)',
  color: 'var(--bf-text1)',
  fontSize: 13,
  fontFamily: "'Inter', system-ui, sans-serif",
  outline: 'none',
  transition: 'border-color 0.15s',
};

export function TaskForm({ task, onClose }: TaskFormProps) {
  const { addTask, updateTask } = useApp();
  const isEdit = !!task;

  const [form, setForm] = useState({
    title: task?.title || '',
    description: task?.description || '',
    priority: task?.priority || 'MEDIUM',
    category: task?.category || 'WORK',
    assignee: task?.assignee || '',
    dueDate: task?.dueDate ? task.dueDate.substring(0, 16) : '',
    estimatedHours: task?.estimatedHours?.toString() || '',
    actualHours: task?.actualHours?.toString() || '',
    completed: task?.completed || false,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  // Lock body scroll while the modal is open so background content can't
  // scroll behind it, and restore the previous value on close/unmount.
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  const setField = (k: string, v: string | boolean) =>
    setForm(prev => ({ ...prev, [k]: v }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.title.trim()) e.title = 'Title is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description || undefined,
        priority: form.priority as Task['priority'],
        category: form.category as Task['category'],
        assignee: form.assignee || undefined,
        dueDate: form.dueDate || null,
        estimatedHours: form.estimatedHours ? parseFloat(form.estimatedHours) : null,
        actualHours: form.actualHours ? parseFloat(form.actualHours) : null,
        completed: form.completed,
      };
      if (isEdit) {
        await updateTask(task!.id, payload);
      } else {
        await addTask(payload);
      }
      onClose();
    } catch (err) {
      const message = err instanceof Error ? err.message : (isEdit ? 'Failed to update task' : 'Failed to create task');
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(4px)',
          zIndex: 50,
        }}
      />

      {/*
        Centering wrapper: a fixed, full-viewport flex container that centers
        the dialog and is itself the scroll container. This (instead of the
        previous top:50%/left:50% + translate(-50%,-50%) approach) guarantees
        the dialog can never be clipped or pushed off-screen -- if the dialog
        content is taller than the viewport, the wrapper scrolls so every
        part of it (including the header/close button) stays reachable.
        Padding accounts for mobile safe areas (notches / home indicator).
      */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 51,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflowY: 'auto',
          padding:
            'max(16px, env(safe-area-inset-top)) max(16px, env(safe-area-inset-right)) max(16px, env(safe-area-inset-bottom)) max(16px, env(safe-area-inset-left))',
        }}
      >
      {/* Modal */}
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-form-title"
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        onClick={e => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 540,
          maxHeight: '100%',
          margin: 'auto',
          background: 'var(--bf-surface1)',
          border: '1px solid var(--bf-border-strong)',
          borderRadius: 18,
          boxShadow: '0 24px 80px rgba(0,0,0,0.4)',
        }}
      >
        {/* Header */}
        <div style={{
          padding: '24px 28px 20px',
          borderBottom: '1px solid var(--bf-border)',
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
        }}>
          <div>
            <h2 id="task-form-title" style={{
              fontSize: 18,
              fontWeight: 700,
              letterSpacing: '-0.02em',
              color: 'var(--bf-text1)',
              marginBottom: 4,
            }}>
              {isEdit ? 'Edit Task' : 'Create New Task'}
            </h2>
            <p style={{ fontSize: 13, color: 'var(--bf-text3)' }}>
              {isEdit ? 'Update task details below' : 'Fill in the details for your new task'}
            </p>
          </div>
          <motion.button
            whileHover={{ scale: 1.1, rotate: 90 }}
            whileTap={{ scale: 0.9 }}
            onClick={onClose}
            style={{
              width: 34,
              height: 34,
              borderRadius: 9,
              border: '1px solid var(--bf-border)',
              background: 'var(--bf-surface2)',
              color: 'var(--bf-text2)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'color 0.15s',
            }}
          >
            <X size={16} />
          </motion.button>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Title */}
          <FormField label="Task Title" required>
            <input
              value={form.title}
              onChange={e => setField('title', e.target.value)}
              placeholder="Enter task title..."
              style={{
                ...inputStyle,
                borderColor: errors.title ? '#ef4444' : 'var(--bf-border)',
              }}
              autoFocus
            />
            {errors.title && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ fontSize: 12, color: '#ef4444', display: 'flex', alignItems: 'center', gap: 4 }}
              >
                <AlertCircle size={11} /> {errors.title}
              </motion.p>
            )}
          </FormField>

          {/* Description */}
          <FormField label="Description">
            <textarea
              value={form.description}
              onChange={e => setField('description', e.target.value)}
              placeholder="Add task details, context, or notes..."
              rows={3}
              style={{
                ...inputStyle,
                height: 'auto',
                padding: '10px 12px',
                resize: 'vertical',
                minHeight: 80,
              }}
            />
          </FormField>

          {/* Priority */}
          <FormField label="Priority">
            <div style={{ display: 'flex', gap: 8 }}>
              {PRIORITIES.map(p => {
                const s = PRIORITY_STYLE[p];
                const active = form.priority === p;
                return (
                  <motion.button
                    key={p}
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setField('priority', p)}
                    style={{
                      flex: 1,
                      height: 34,
                      borderRadius: 8,
                      border: active ? s.border : '1px solid var(--bf-border)',
                      background: active ? s.bg : 'var(--bf-surface2)',
                      color: active ? s.color : 'var(--bf-text3)',
                      cursor: 'pointer',
                      fontSize: 11,
                      fontWeight: active ? 700 : 500,
                      fontFamily: "'Inter', system-ui, sans-serif",
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                      transition: 'all 0.15s',
                    }}
                  >
                    {p}
                  </motion.button>
                );
              })}
            </div>
          </FormField>

          {/* Category */}
          <FormField label="Category">
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {CATEGORIES.map(cat => {
                const s = CATEGORY_STYLE[cat];
                const active = form.category === cat;
                return (
                  <motion.button
                    key={cat}
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setField('category', cat)}
                    style={{
                      height: 32,
                      padding: '0 12px',
                      borderRadius: 7,
                      border: active ? s.border : '1px solid var(--bf-border)',
                      background: active ? s.bg : 'var(--bf-surface2)',
                      color: active ? s.color : 'var(--bf-text3)',
                      cursor: 'pointer',
                      fontSize: 11,
                      fontWeight: active ? 700 : 500,
                      fontFamily: "'Inter', system-ui, sans-serif",
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                      transition: 'all 0.15s',
                    }}
                  >
                    {cat}
                  </motion.button>
                );
              })}
            </div>
          </FormField>

          {/* Assignee + Due Date */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <FormField label="Assignee">
              <input
                value={form.assignee}
                onChange={e => setField('assignee', e.target.value)}
                placeholder="Assign to..."
                style={inputStyle}
              />
            </FormField>
            <FormField label="Due Date">
              <input
                type="datetime-local"
                value={form.dueDate}
                onChange={e => setField('dueDate', e.target.value)}
                style={inputStyle}
              />
            </FormField>
          </div>

          {/* Hours */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <FormField label="Estimated Hours">
              <input
                type="number"
                min="0"
                step="0.5"
                value={form.estimatedHours}
                onChange={e => setField('estimatedHours', e.target.value)}
                placeholder="0"
                style={inputStyle}
              />
            </FormField>
            <FormField label="Actual Hours">
              <input
                type="number"
                min="0"
                step="0.5"
                value={form.actualHours}
                onChange={e => setField('actualHours', e.target.value)}
                placeholder="0"
                style={inputStyle}
              />
            </FormField>
          </div>

          {/* Footer */}
          <div style={{ display: 'flex', gap: 10, paddingTop: 6 }}>
            <motion.button
              type="button"
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              onClick={onClose}
              style={{
                flex: 1,
                height: 44,
                borderRadius: 10,
                border: '1px solid var(--bf-border)',
                background: 'var(--bf-surface2)',
                color: 'var(--bf-text2)',
                cursor: 'pointer',
                fontSize: 14,
                fontWeight: 600,
                fontFamily: "'Inter', system-ui, sans-serif",
              }}
            >
              Cancel
            </motion.button>
            <motion.button
              type="submit"
              disabled={saving}
              whileHover={{ scale: saving ? 1 : 1.01 }}
              whileTap={{ scale: saving ? 1 : 0.98 }}
              style={{
                flex: 2,
                height: 44,
                borderRadius: 10,
                border: 'none',
                background: saving ? 'rgba(124,58,237,0.5)' : 'linear-gradient(135deg, #7c3aed, #6366f1)',
                color: 'white',
                cursor: saving ? 'not-allowed' : 'pointer',
                fontSize: 14,
                fontWeight: 600,
                fontFamily: "'Inter', system-ui, sans-serif",
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                boxShadow: saving ? 'none' : '0 4px 14px rgba(124,58,237,0.35)',
              }}
            >
              {saving ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
                  style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%' }}
                />
              ) : (
                <>
                  {isEdit ? <Save size={16} /> : <Plus size={16} />}
                  {isEdit ? 'Save Changes' : 'Create Task'}
                </>
              )}
            </motion.button>
          </div>
        </form>
      </motion.div>
      </div>
    </>
  );
}
