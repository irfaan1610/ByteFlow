import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { Plus, MoreHorizontal, Calendar, User, CheckCircle2, Circle } from 'lucide-react';
import { Task, PRIORITY_META, CATEGORY_META, useApp } from '../App';

interface KanbanViewProps {
  onEditTask: (task: Task) => void;
  onNewTask: () => void;
}

type Column = 'backlog' | 'inprogress' | 'done';

const COLUMNS: { id: Column; label: string; color: string; description: string }[] = [
  { id: 'backlog',    label: 'Backlog',     color: '#818cf8', description: 'Not started' },
  { id: 'inprogress', label: 'In Progress', color: '#f59e0b', description: 'Being worked on' },
  { id: 'done',       label: 'Done',        color: '#10b981', description: 'Completed' },
];

const DRAG_TYPE = 'KANBAN_CARD';

interface DragItem { taskId: number; fromColumn: Column }

// ── Kanban Card ───────────────────────────────────────────────────────────────

function KanbanCard({ task, column, onEdit, onMove }: {
  task: Task;
  column: Column;
  onEdit: () => void;
  onMove: (taskId: number, from: Column, to: Column) => void;
}) {
  const { toggleComplete } = useApp();
  const p = PRIORITY_META[task.priority] || PRIORITY_META.MEDIUM;
  const c = CATEGORY_META[task.category] || CATEGORY_META.OTHER;

  const [{ isDragging }, drag] = useDrag<DragItem, void, { isDragging: boolean }>({
    type: DRAG_TYPE,
    item: { taskId: task.id, fromColumn: column },
    collect: (monitor) => ({ isDragging: monitor.isDragging() }),
  });

  const isOverdue = !task.completed && task.dueDate && new Date(task.dueDate) < new Date();

  return (
    <motion.div
      ref={(el) => { drag(el as any); }}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: isDragging ? 0.4 : 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ y: -2, boxShadow: '0 8px 24px rgba(0,0,0,0.2)' }}
      onClick={onEdit}
      style={{
        background: 'var(--bf-surface1)',
        border: '1px solid var(--bf-border)',
        borderLeft: `3px solid ${p.border}`,
        borderRadius: 10,
        padding: '12px',
        cursor: isDragging ? 'grabbing' : 'grab',
        userSelect: 'none',
        transition: 'border-color 0.15s',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 8 }}>
        <motion.button
          whileHover={{ scale: 1.15 }}
          whileTap={{ scale: 0.9 }}
          onClick={(e) => { e.stopPropagation(); toggleComplete(task.id, !task.completed); }}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: 0,
            flexShrink: 0,
            color: task.completed ? 'var(--bf-success)' : 'var(--bf-text3)',
            marginTop: 1,
          }}
        >
          {task.completed ? <CheckCircle2 size={16} /> : <Circle size={16} />}
        </motion.button>
        <p style={{
          fontSize: 13,
          fontWeight: 600,
          color: task.completed ? 'var(--bf-text3)' : 'var(--bf-text1)',
          textDecoration: task.completed ? 'line-through' : 'none',
          lineHeight: 1.4,
          flex: 1,
        }}>
          {task.title}
        </p>
      </div>

      {task.description && (
        <p style={{
          fontSize: 11,
          color: 'var(--bf-text3)',
          lineHeight: 1.5,
          marginBottom: 8,
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}>
          {task.description}
        </p>
      )}

      <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginBottom: 8 }}>
        <span style={{
          fontSize: 9,
          fontWeight: 700,
          padding: '2px 6px',
          borderRadius: 4,
          background: p.bg,
          color: p.color,
          textTransform: 'uppercase',
          letterSpacing: '0.04em',
        }}>
          {p.label}
        </span>
        <span style={{
          fontSize: 9,
          fontWeight: 600,
          padding: '2px 6px',
          borderRadius: 4,
          background: c.bg,
          color: c.color,
          textTransform: 'uppercase',
          letterSpacing: '0.04em',
        }}>
          {c.label}
        </span>
      </div>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        {task.dueDate && (
          <span style={{
            display: 'flex',
            alignItems: 'center',
            gap: 3,
            fontSize: 10,
            color: isOverdue ? '#ef4444' : 'var(--bf-text3)',
            fontFamily: "'JetBrains Mono', monospace",
          }}>
            <Calendar size={9} />
            {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </span>
        )}
        {task.assignee && (
          <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 10, color: 'var(--bf-text3)', fontFamily: "'JetBrains Mono', monospace" }}>
            <User size={9} />
            {task.assignee}
          </span>
        )}
      </div>
    </motion.div>
  );
}

// ── Drop Column ───────────────────────────────────────────────────────────────

function KanbanColumn({ column, tasks, onEditTask, onMove, onNewTask }: {
  column: typeof COLUMNS[0];
  tasks: Task[];
  onEditTask: (task: Task) => void;
  onMove: (taskId: number, from: Column, to: Column) => void;
  onNewTask: () => void;
}) {
  const [{ isOver, canDrop }, drop] = useDrop<DragItem, void, { isOver: boolean; canDrop: boolean }>({
    accept: DRAG_TYPE,
    drop: (item) => {
      if (item.fromColumn !== column.id) {
        onMove(item.taskId, item.fromColumn, column.id);
      }
    },
    canDrop: (item) => item.fromColumn !== column.id,
    collect: (monitor) => ({
      isOver: monitor.isOver(),
      canDrop: monitor.canDrop(),
    }),
  });

  const isActive = isOver && canDrop;

  return (
    <div
      ref={(el) => { drop(el as any); }}
      style={{
        width: 300,
        minWidth: 280,
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        maxHeight: '100%',
      }}
    >
      {/* Column Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '12px 0 10px',
        marginBottom: 10,
      }}>
        <div style={{
          width: 10,
          height: 10,
          borderRadius: '50%',
          background: column.color,
          flexShrink: 0,
        }} />
        <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--bf-text1)' }}>
          {column.label}
        </span>
        <span style={{
          height: 20,
          minWidth: 20,
          padding: '0 6px',
          borderRadius: 10,
          background: `${column.color}18`,
          border: `1px solid ${column.color}30`,
          fontSize: 11,
          fontWeight: 700,
          color: column.color,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          {tasks.length}
        </span>
        <div style={{ flex: 1 }} />
        {column.id !== 'done' && (
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onNewTask}
            style={{
              width: 26,
              height: 26,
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
            <Plus size={13} />
          </motion.button>
        )}
      </div>

      {/* Drop Zone */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          padding: '8px',
          borderRadius: 12,
          border: isActive ? `2px dashed ${column.color}` : '2px solid transparent',
          background: isActive ? `${column.color}08` : 'var(--bf-surface2)',
          transition: 'all 0.2s',
          minHeight: 200,
        }}
      >
        <AnimatePresence mode="popLayout">
          {tasks.map(task => (
            <KanbanCard
              key={task.id}
              task={task}
              column={column.id}
              onEdit={() => onEditTask(task)}
              onMove={onMove}
            />
          ))}
        </AnimatePresence>

        {tasks.length === 0 && !isActive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{
              textAlign: 'center',
              padding: '32px 16px',
              color: 'var(--bf-text3)',
              pointerEvents: 'none',
            }}
          >
            <p style={{ fontSize: 12, lineHeight: 1.5 }}>
              {column.description}
            </p>
            <p style={{ fontSize: 11, marginTop: 4 }}>Drop cards here</p>
          </motion.div>
        )}

        {isActive && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{
              border: `2px dashed ${column.color}`,
              borderRadius: 8,
              height: 80,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: column.color,
              fontSize: 12,
              fontWeight: 600,
              pointerEvents: 'none',
            }}
          >
            Drop here
          </motion.div>
        )}
      </div>
    </div>
  );
}

// ── Main Kanban View ──────────────────────────────────────────────────────────

function KanbanBoard({ onEditTask, onNewTask }: KanbanViewProps) {
  const { tasks, toggleComplete } = useApp();

  // localStorage-backed "in progress" set
  const [inProgressIds, setInProgressIds] = useState<Set<number>>(() => {
    try {
      const saved = localStorage.getItem('bf-inprogress');
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch { return new Set(); }
  });

  const saveInProgress = (ids: Set<number>) => {
    localStorage.setItem('bf-inprogress', JSON.stringify([...ids]));
    setInProgressIds(ids);
  };

  const getColumn = (task: Task): Column => {
    if (task.completed) return 'done';
    if (inProgressIds.has(task.id)) return 'inprogress';
    return 'backlog';
  };

  const handleMove = useCallback(async (taskId: number, from: Column, to: Column) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    const newIds = new Set(inProgressIds);

    if (to === 'done') {
      newIds.delete(taskId);
      await toggleComplete(taskId, true);
    } else if (from === 'done' && to === 'inprogress') {
      newIds.add(taskId);
      await toggleComplete(taskId, false);
    } else if (from === 'done' && to === 'backlog') {
      newIds.delete(taskId);
      await toggleComplete(taskId, false);
    } else if (to === 'inprogress') {
      newIds.add(taskId);
    } else if (to === 'backlog') {
      newIds.delete(taskId);
    }

    saveInProgress(newIds);
  }, [tasks, inProgressIds, toggleComplete]);

  const columnTasks = COLUMNS.map(col => ({
    ...col,
    tasks: tasks.filter(t => getColumn(t) === col.id),
  }));

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{
        padding: '20px 28px 16px',
        borderBottom: '1px solid var(--bf-border)',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        flexShrink: 0,
      }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, color: 'var(--bf-text1)', letterSpacing: '-0.02em' }}>
          Kanban Board
        </h2>
        <span style={{ fontSize: 12, color: 'var(--bf-text3)' }}>
          Drag cards between columns to update status
        </span>
        <div style={{ flex: 1 }} />
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={onNewTask}
          style={{
            height: 34,
            padding: '0 14px',
            borderRadius: 8,
            border: 'none',
            background: 'linear-gradient(135deg, #7c3aed, #6366f1)',
            color: 'white',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 13,
            fontWeight: 600,
            fontFamily: "'Inter', system-ui, sans-serif",
            boxShadow: '0 2px 8px rgba(124,58,237,0.3)',
          }}
        >
          <Plus size={14} /> New Task
        </motion.button>
      </div>

      {/* Board */}
      <div style={{
        flex: 1,
        overflowX: 'auto',
        overflowY: 'hidden',
        padding: '20px 28px',
      }}>
        <div style={{
          display: 'flex',
          gap: 20,
          height: '100%',
          alignItems: 'flex-start',
          minWidth: 'fit-content',
        }}>
          {columnTasks.map(col => (
            <KanbanColumn
              key={col.id}
              column={col}
              tasks={col.tasks}
              onEditTask={onEditTask}
              onMove={handleMove}
              onNewTask={onNewTask}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export function KanbanView(props: KanbanViewProps) {
  return (
    <DndProvider backend={HTML5Backend}>
      <KanbanBoard {...props} />
    </DndProvider>
  );
}
