import { useState } from 'react';
import { motion } from 'motion/react';
import { Command } from 'cmdk';
import {
  Plus, LayoutDashboard, CheckSquare, Columns3,
  Search, Zap, Sun, Moon, ArrowRight
} from 'lucide-react';
import { useApp, useTheme, PRIORITY_META, CATEGORY_META, ViewType } from '../App';

interface CommandPaletteProps {
  onClose: () => void;
  onNewTask: () => void;
  onViewChange: (v: ViewType) => void;
}

export function CommandPalette({ onClose, onNewTask, onViewChange }: CommandPaletteProps) {
  const { tasks } = useApp();
  const { theme, toggleTheme } = useTheme();
  const [query, setQuery] = useState('');

  const matchedTasks = query.trim().length > 1
    ? tasks.filter(t =>
        t.title.toLowerCase().includes(query.toLowerCase()) ||
        (t.description || '').toLowerCase().includes(query.toLowerCase())
      ).slice(0, 6)
    : [];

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
          background: 'rgba(0,0,0,0.5)',
          backdropFilter: 'blur(8px)',
          zIndex: 60,
        }}
      />

      {/* Palette */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: -20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: -20 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        style={{
          position: 'fixed',
          top: '18%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '100%',
          maxWidth: 560,
          zIndex: 61,
        }}
      >
        <Command
          style={{
            background: 'var(--bf-surface1)',
            border: '1px solid var(--bf-border-strong)',
            borderRadius: 16,
            overflow: 'hidden',
            boxShadow: '0 24px 80px rgba(0,0,0,0.5)',
            fontFamily: "'Inter', system-ui, sans-serif",
          }}
          shouldFilter={false}
        >
          {/* Search Input */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '14px 18px',
            borderBottom: '1px solid var(--bf-border)',
          }}>
            <Search size={16} color="var(--bf-text3)" style={{ flexShrink: 0 }} />
            <Command.Input
              value={query}
              onValueChange={setQuery}
              placeholder="Search tasks or type a command..."
              style={{
                flex: 1,
                background: 'none',
                border: 'none',
                outline: 'none',
                color: 'var(--bf-text1)',
                fontSize: 15,
                fontFamily: "'Inter', system-ui, sans-serif",
                caretColor: 'var(--bf-accent)',
              }}
              autoFocus
            />
            <kbd style={{
              fontSize: 11,
              padding: '2px 6px',
              borderRadius: 5,
              background: 'var(--bf-surface3)',
              border: '1px solid var(--bf-border-strong)',
              color: 'var(--bf-text3)',
            }}>
              ESC
            </kbd>
          </div>

          <Command.List style={{ maxHeight: 420, overflow: 'auto', padding: '8px' }}>
            <Command.Empty style={{ padding: '24px', textAlign: 'center', color: 'var(--bf-text3)', fontSize: 13 }}>
              No results found
            </Command.Empty>

            {/* Task Search Results */}
            {matchedTasks.length > 0 && (
              <Command.Group
                heading={
                  <span style={{ fontSize: 10, fontWeight: 600, color: 'var(--bf-text3)', textTransform: 'uppercase', letterSpacing: '0.08em', padding: '4px 10px', display: 'block' }}>
                    Tasks
                  </span>
                }
              >
                {matchedTasks.map(task => {
                  const p = PRIORITY_META[task.priority] || PRIORITY_META.MEDIUM;
                  return (
                    <Command.Item
                      key={task.id}
                      value={`task-${task.id}`}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        padding: '10px 12px',
                        borderRadius: 9,
                        cursor: 'pointer',
                        color: 'var(--bf-text1)',
                        fontSize: 13,
                        outline: 'none',
                      }}
                      onSelect={onClose}
                    >
                      <div style={{ width: 6, height: 6, borderRadius: '50%', background: p.color, flexShrink: 0 }} />
                      <span style={{
                        flex: 1,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        textDecoration: task.completed ? 'line-through' : 'none',
                        color: task.completed ? 'var(--bf-text3)' : 'var(--bf-text1)',
                      }}>
                        {task.title}
                      </span>
                      <span style={{ fontSize: 10, color: 'var(--bf-text3)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                        {task.priority}
                      </span>
                      <ArrowRight size={12} color="var(--bf-text3)" />
                    </Command.Item>
                  );
                })}
              </Command.Group>
            )}

            {/* Quick Actions */}
            <Command.Group
              heading={
                <span style={{ fontSize: 10, fontWeight: 600, color: 'var(--bf-text3)', textTransform: 'uppercase', letterSpacing: '0.08em', padding: '4px 10px', display: 'block' }}>
                  Actions
                </span>
              }
            >
              {[
                {
                  label: 'Create new task',
                  icon: Plus,
                  shortcut: 'N',
                  action: onNewTask,
                },
                {
                  label: 'Go to Dashboard',
                  icon: LayoutDashboard,
                  shortcut: '1',
                  action: () => onViewChange('dashboard'),
                },
                {
                  label: 'Go to My Tasks',
                  icon: CheckSquare,
                  shortcut: '2',
                  action: () => onViewChange('list'),
                },
                {
                  label: 'Go to Kanban Board',
                  icon: Columns3,
                  shortcut: '3',
                  action: () => onViewChange('kanban'),
                },
                {
                  label: theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode',
                  icon: theme === 'dark' ? Sun : Moon,
                  shortcut: 'T',
                  action: () => { toggleTheme(); onClose(); },
                },
              ].map(item => {
                const Icon = item.icon;
                return (
                  <Command.Item
                    key={item.label}
                    value={item.label}
                    onSelect={item.action}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: '10px 12px',
                      borderRadius: 9,
                      cursor: 'pointer',
                      color: 'var(--bf-text1)',
                      fontSize: 13,
                      fontWeight: 500,
                      outline: 'none',
                    }}
                  >
                    <div style={{
                      width: 30,
                      height: 30,
                      borderRadius: 8,
                      background: 'var(--bf-surface2)',
                      border: '1px solid var(--bf-border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}>
                      <Icon size={14} color="var(--bf-text2)" />
                    </div>
                    <span style={{ flex: 1 }}>{item.label}</span>
                    <kbd style={{
                      fontSize: 10,
                      padding: '2px 6px',
                      borderRadius: 4,
                      background: 'var(--bf-surface3)',
                      border: '1px solid var(--bf-border-strong)',
                      color: 'var(--bf-text3)',
                      fontFamily: "'JetBrains Mono', monospace",
                    }}>
                      {item.shortcut}
                    </kbd>
                  </Command.Item>
                );
              })}
            </Command.Group>
          </Command.List>

          {/* Footer */}
          <div style={{
            padding: '10px 18px',
            borderTop: '1px solid var(--bf-border)',
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            justifyContent: 'flex-end',
          }}>
            {[
              { key: '↑↓', label: 'Navigate' },
              { key: '↵', label: 'Select' },
              { key: 'ESC', label: 'Close' },
            ].map(hint => (
              <span key={hint.key} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--bf-text3)' }}>
                <kbd style={{
                  padding: '1px 5px',
                  borderRadius: 4,
                  background: 'var(--bf-surface3)',
                  border: '1px solid var(--bf-border-strong)',
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 10,
                }}>
                  {hint.key}
                </kbd>
                {hint.label}
              </span>
            ))}
          </div>
        </Command>
      </motion.div>

      <style>{`
        [cmdk-item][aria-selected="true"] {
          background: var(--bf-surface2) !important;
        }
        [cmdk-item]:hover {
          background: var(--bf-surface2) !important;
        }
        [cmdk-group-heading] {
          pointer-events: none;
        }
      `}</style>
    </>
  );
}
