import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Filter, X, ClipboardList, Plus } from 'lucide-react';
import { useApp, Task, PRIORITY_META, CATEGORY_META } from '../App';
import { TaskCard } from './TaskCard';

interface TaskListViewProps {
  onEditTask: (task: Task) => void;
  statusFilter: 'all' | 'pending' | 'completed' | 'overdue';
  setStatusFilter: (f: 'all' | 'pending' | 'completed' | 'overdue') => void;
  priorityFilters: string[];
  setPriorityFilters: (f: string[]) => void;
  categoryFilters: string[];
  setCategoryFilters: (f: string[]) => void;
  onNewTask: () => void;
}

const STATUS_OPTIONS = [
  { id: 'all', label: 'All Tasks' },
  { id: 'pending', label: 'Pending' },
  { id: 'completed', label: 'Completed' },
  { id: 'overdue', label: 'Overdue' },
] as const;

type SortOption = 'created' | 'priority' | 'dueDate' | 'title';

const PRIORITY_ORDER = { URGENT: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };

function FilterChip({
  label,
  active,
  color,
  onClick,
}: {
  label: string;
  active: boolean;
  color?: string;
  onClick: () => void;
}) {
  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      style={{
        height: 30,
        padding: '0 12px',
        borderRadius: 7,
        border: active ? `1px solid ${color || 'var(--bf-accent)'}` : '1px solid var(--bf-border)',
        background: active ? (color ? `${color}18` : 'var(--bf-accent-glow)') : 'var(--bf-surface2)',
        color: active ? (color || 'var(--bf-accent)') : 'var(--bf-text2)',
        cursor: 'pointer',
        fontSize: 12,
        fontWeight: active ? 600 : 500,
        fontFamily: "'Inter', system-ui, sans-serif",
        transition: 'all 0.15s',
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </motion.button>
  );
}

export function TaskListView({
  onEditTask,
  statusFilter,
  setStatusFilter,
  priorityFilters,
  setPriorityFilters,
  categoryFilters,
  setCategoryFilters,
  onNewTask,
}: TaskListViewProps) {
  const { tasks } = useApp();
  const [sortBy, setSortBy] = useState<SortOption>('created');
  const [searchQuery, setSearchQuery] = useState('');

  const togglePriority = (p: string) => {
    setPriorityFilters(
      priorityFilters.includes(p) ? priorityFilters.filter(x => x !== p) : [...priorityFilters, p]
    );
  };

  const toggleCategory = (c: string) => {
    setCategoryFilters(
      categoryFilters.includes(c) ? categoryFilters.filter(x => x !== c) : [...categoryFilters, c]
    );
  };

  const clearAll = () => {
    setStatusFilter('all');
    setPriorityFilters([]);
    setCategoryFilters([]);
    setSearchQuery('');
  };

  const now = new Date();

  let filtered = tasks.filter(t => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      if (!t.title.toLowerCase().includes(q) &&
          !(t.description || '').toLowerCase().includes(q) &&
          !(t.assignee || '').toLowerCase().includes(q)) return false;
    }
    if (statusFilter === 'pending') return !t.completed;
    if (statusFilter === 'completed') return t.completed;
    if (statusFilter === 'overdue') return !t.completed && !!t.dueDate && new Date(t.dueDate) < now;
    return true;
  });

  if (priorityFilters.length > 0) {
    filtered = filtered.filter(t => priorityFilters.includes(t.priority));
  }
  if (categoryFilters.length > 0) {
    filtered = filtered.filter(t => categoryFilters.includes(t.category));
  }

  // Sort
  filtered = [...filtered].sort((a, b) => {
    if (sortBy === 'priority') return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
    if (sortBy === 'title') return a.title.localeCompare(b.title);
    if (sortBy === 'dueDate') {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    }
    return (b.id || 0) - (a.id || 0);
  });

  const hasActiveFilters = statusFilter !== 'all' || priorityFilters.length > 0 || categoryFilters.length > 0 || searchQuery;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      {/* Filter Bar */}
      <div style={{
        background: 'var(--bf-sidebar)',
        borderBottom: '1px solid var(--bf-border)',
        padding: '12px 24px',
        flexShrink: 0,
      }}>
        {/* Search + Sort row */}
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10 }}>
          <div style={{ position: 'relative', flex: 1, maxWidth: 320 }}>
            <svg
              width="14" height="14"
              viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
              style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--bf-text3)', pointerEvents: 'none' }}
            >
              <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
            </svg>
            <input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search tasks..."
              style={{
                width: '100%',
                height: 34,
                paddingLeft: 32,
                paddingRight: 12,
                borderRadius: 8,
                border: '1px solid var(--bf-border)',
                background: 'var(--bf-surface2)',
                color: 'var(--bf-text1)',
                fontSize: 13,
                fontFamily: "'Inter', system-ui, sans-serif",
                outline: 'none',
              }}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 11, color: 'var(--bf-text3)', whiteSpace: 'nowrap' }}>Sort:</span>
            {(['created', 'priority', 'dueDate', 'title'] as SortOption[]).map(opt => (
              <motion.button
                key={opt}
                whileTap={{ scale: 0.96 }}
                onClick={() => setSortBy(opt)}
                style={{
                  height: 28,
                  padding: '0 10px',
                  borderRadius: 6,
                  border: sortBy === opt ? '1px solid var(--bf-accent)' : '1px solid var(--bf-border)',
                  background: sortBy === opt ? 'var(--bf-accent-glow)' : 'transparent',
                  color: sortBy === opt ? 'var(--bf-accent)' : 'var(--bf-text3)',
                  fontSize: 11,
                  fontWeight: sortBy === opt ? 600 : 500,
                  cursor: 'pointer',
                  fontFamily: "'Inter', system-ui, sans-serif",
                  whiteSpace: 'nowrap',
                }}
              >
                {opt === 'created' ? 'Newest' : opt === 'dueDate' ? 'Due Date' : opt.charAt(0).toUpperCase() + opt.slice(1)}
              </motion.button>
            ))}
          </div>

          {hasActiveFilters && (
            <motion.button
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              whileTap={{ scale: 0.95 }}
              onClick={clearAll}
              style={{
                height: 30,
                padding: '0 10px',
                borderRadius: 7,
                border: '1px solid rgba(239,68,68,0.3)',
                background: 'rgba(239,68,68,0.08)',
                color: '#ef4444',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                fontSize: 12,
                fontWeight: 500,
                fontFamily: "'Inter', system-ui, sans-serif",
                whiteSpace: 'nowrap',
              }}
            >
              <X size={12} /> Clear
            </motion.button>
          )}
        </div>

        {/* Filter chips */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: 10, color: 'var(--bf-text3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginRight: 2 }}>
            Status:
          </span>
          {STATUS_OPTIONS.map(opt => (
            <FilterChip
              key={opt.id}
              label={opt.label}
              active={statusFilter === opt.id}
              onClick={() => setStatusFilter(opt.id)}
            />
          ))}

          <div style={{ width: 1, height: 20, background: 'var(--bf-border)', margin: '0 4px' }} />

          <span style={{ fontSize: 10, color: 'var(--bf-text3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginRight: 2 }}>
            Priority:
          </span>
          {(['URGENT', 'HIGH', 'MEDIUM', 'LOW'] as const).map(p => (
            <FilterChip
              key={p}
              label={PRIORITY_META[p].label}
              active={priorityFilters.includes(p)}
              color={PRIORITY_META[p].color}
              onClick={() => togglePriority(p)}
            />
          ))}

          <div style={{ width: 1, height: 20, background: 'var(--bf-border)', margin: '0 4px' }} />

          <span style={{ fontSize: 10, color: 'var(--bf-text3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginRight: 2 }}>
            Category:
          </span>
          {(['WORK', 'PERSONAL', 'SHOPPING', 'HEALTH', 'OTHER'] as const).map(cat => (
            <FilterChip
              key={cat}
              label={CATEGORY_META[cat].label}
              active={categoryFilters.includes(cat)}
              color={CATEGORY_META[cat].color}
              onClick={() => toggleCategory(cat)}
            />
          ))}
        </div>
      </div>

      {/* Task List */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ClipboardList size={16} color="var(--bf-text3)" />
            <h2 style={{ fontSize: 14, fontWeight: 700, color: 'var(--bf-text1)' }}>
              Tasks
            </h2>
            <span style={{
              height: 20,
              padding: '0 7px',
              borderRadius: 10,
              background: 'var(--bf-surface2)',
              border: '1px solid var(--bf-border)',
              fontSize: 11,
              fontWeight: 600,
              color: 'var(--bf-text2)',
              display: 'flex',
              alignItems: 'center',
            }}>
              {filtered.length}
            </span>
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={onNewTask}
            style={{
              height: 32,
              padding: '0 12px',
              borderRadius: 8,
              border: 'none',
              background: 'linear-gradient(135deg, #7c3aed, #6366f1)',
              color: 'white',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 12,
              fontWeight: 600,
              fontFamily: "'Inter', system-ui, sans-serif",
              boxShadow: '0 2px 8px rgba(124,58,237,0.3)',
            }}
          >
            <Plus size={14} /> New Task
          </motion.button>
        </div>

        {filtered.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ textAlign: 'center', padding: '80px 20px', color: 'var(--bf-text3)' }}
          >
            <ClipboardList size={48} style={{ marginBottom: 16, opacity: 0.3 }} />
            <p style={{ fontSize: 16, fontWeight: 600, color: 'var(--bf-text2)', marginBottom: 8 }}>
              {hasActiveFilters ? 'No tasks match your filters' : 'No tasks yet'}
            </p>
            <p style={{ fontSize: 13, marginBottom: 20 }}>
              {hasActiveFilters ? 'Try adjusting or clearing your filters' : 'Create your first task to get started'}
            </p>
            {!hasActiveFilters && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onNewTask}
                style={{
                  padding: '10px 20px',
                  borderRadius: 9,
                  border: 'none',
                  background: 'linear-gradient(135deg, #7c3aed, #6366f1)',
                  color: 'white',
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontFamily: "'Inter', system-ui, sans-serif",
                  boxShadow: '0 4px 12px rgba(124,58,237,0.3)',
                }}
              >
                Create Task
              </motion.button>
            )}
          </motion.div>
        ) : (
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{ visible: { transition: { staggerChildren: 0.04 } } }}
            style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
          >
            <AnimatePresence mode="popLayout">
              {filtered.map(task => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onEdit={() => onEditTask(task)}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </div>
  );
}
