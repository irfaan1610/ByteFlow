import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Pencil, Trash2, Calendar, User, Clock, CheckCircle2, Circle } from 'lucide-react';
import { Task, PRIORITY_META, CATEGORY_META, useApp } from '../App';
import { toast } from 'sonner';

interface TaskCardProps {
  task: Task;
  onEdit: () => void;
}

export function TaskCard({ task, onEdit }: TaskCardProps) {
  const { toggleComplete, deleteTask } = useApp();
  const [deleting, setDeleting] = useState(false);
  const [completing, setCompleting] = useState(false);

  const p = PRIORITY_META[task.priority] || PRIORITY_META.MEDIUM;
  const c = CATEGORY_META[task.category] || CATEGORY_META.OTHER;

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Delete this task?')) return;
    setDeleting(true);
    await deleteTask(task.id);
  };

  const handleToggle = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setCompleting(true);
    await toggleComplete(task.id, !task.completed);
    setCompleting(false);
  };

  const isOverdue = !task.completed && task.dueDate && new Date(task.dueDate) < new Date();

  const formatDate = (dateString: string) => {
    const d = new Date(dateString);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: deleting ? 0 : 1, y: deleting ? -10 : 0, scale: deleting ? 0.95 : 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.95 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      style={{
        background: 'var(--bf-surface1)',
        border: '1px solid var(--bf-border)',
        borderLeft: `3px solid ${p.border}`,
        borderRadius: 12,
        padding: '14px 16px',
        display: 'flex',
        gap: 12,
        alignItems: 'flex-start',
        opacity: task.completed ? 0.7 : 1,
        cursor: 'pointer',
        position: 'relative',
        overflow: 'hidden',
      }}
      onClick={onEdit}
    >
      {/* Completion toggle */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={handleToggle}
        style={{
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          padding: 0,
          marginTop: 1,
          flexShrink: 0,
          color: task.completed ? 'var(--bf-success)' : 'var(--bf-text3)',
          transition: 'color 0.2s',
        }}
      >
        {task.completed
          ? <CheckCircle2 size={19} />
          : <Circle size={19} />
        }
      </motion.button>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: 14,
          fontWeight: 600,
          color: task.completed ? 'var(--bf-text3)' : 'var(--bf-text1)',
          textDecoration: task.completed ? 'line-through' : 'none',
          marginBottom: task.description ? 4 : 8,
          lineHeight: 1.4,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}>
          {task.title}
        </div>

        {task.description && (
          <p style={{
            fontSize: 12,
            color: 'var(--bf-text3)',
            lineHeight: 1.5,
            marginBottom: 10,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}>
            {task.description}
          </p>
        )}

        {/* Badges */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
          <span style={{
            fontSize: 10,
            fontWeight: 700,
            padding: '2px 8px',
            borderRadius: 5,
            background: p.bg,
            color: p.color,
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
          }}>
            {p.label}
          </span>
          <span style={{
            fontSize: 10,
            fontWeight: 600,
            padding: '2px 8px',
            borderRadius: 5,
            background: c.bg,
            color: c.color,
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
          }}>
            {c.label}
          </span>
        </div>

        {/* Metadata */}
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
          {task.dueDate && (
            <span style={{
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              fontSize: 11,
              color: isOverdue ? '#ef4444' : 'var(--bf-text3)',
              fontFamily: "'JetBrains Mono', monospace",
            }}>
              <Calendar size={10} />
              {formatDate(task.dueDate)}
            </span>
          )}
          {task.assignee && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--bf-text3)', fontFamily: "'JetBrains Mono', monospace" }}>
              <User size={10} />
              {task.assignee}
            </span>
          )}
          {task.estimatedHours && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--bf-text3)', fontFamily: "'JetBrains Mono', monospace" }}>
              <Clock size={10} />
              {task.estimatedHours}h est
              {task.actualHours ? ` / ${task.actualHours}h actual` : ''}
            </span>
          )}
        </div>
      </div>

      {/* Action buttons (visible on hover via CSS) */}
      <div
        className="task-actions"
        style={{ display: 'flex', gap: 4, flexShrink: 0 }}
        onClick={e => e.stopPropagation()}
      >
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={e => { e.stopPropagation(); onEdit(); }}
          style={{
            width: 30,
            height: 30,
            borderRadius: 7,
            border: '1px solid var(--bf-border)',
            background: 'var(--bf-surface2)',
            color: 'var(--bf-text2)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Pencil size={13} />
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.1, background: 'rgba(239,68,68,0.1)' } as any}
          whileTap={{ scale: 0.9 }}
          onClick={handleDelete}
          style={{
            width: 30,
            height: 30,
            borderRadius: 7,
            border: '1px solid var(--bf-border)',
            background: 'var(--bf-surface2)',
            color: '#ef4444',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Trash2 size={13} />
        </motion.button>
      </div>

      {/* Completion overlay effect */}
      <AnimatePresence>
        {completing && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1.5, opacity: [0, 0.3, 0] }}
            exit={{ opacity: 0 }}
            style={{
              position: 'absolute',
              inset: 0,
              background: 'var(--bf-success)',
              borderRadius: 12,
              pointerEvents: 'none',
            }}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
