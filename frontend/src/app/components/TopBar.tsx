import { motion } from 'motion/react';
import { Plus, Command } from 'lucide-react';
import { useApp } from '../App';

interface TopBarProps {
  onCommandPalette: () => void;
  onNewTask: () => void;
}

export function TopBar({ onCommandPalette, onNewTask }: TopBarProps) {
  const { statistics } = useApp();

  return (
    <header style={{
      height: 64,
      borderBottom: '1px solid var(--bf-border)',
      background: 'var(--bf-sidebar)',
      display: 'flex',
      alignItems: 'center',
      padding: '0 24px',
      gap: 12,
      flexShrink: 0,
    }}>
      {/* ⌘K Search Trigger */}
      <motion.button
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
        onClick={onCommandPalette}
        style={{
          flex: 1,
          maxWidth: 400,
          height: 38,
          borderRadius: 10,
          border: '1px solid var(--bf-border)',
          background: 'var(--bf-surface2)',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '0 14px',
          cursor: 'pointer',
          color: 'var(--bf-text3)',
          fontFamily: "'Inter', system-ui, sans-serif",
          fontSize: 13,
          textAlign: 'left',
          transition: 'border-color 0.15s',
        }}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
        </svg>
        <span style={{ flex: 1 }}>Search tasks...</span>
        <span style={{
          display: 'flex',
          alignItems: 'center',
          gap: 3,
          fontSize: 11,
          background: 'var(--bf-surface3)',
          border: '1px solid var(--bf-border-strong)',
          borderRadius: 5,
          padding: '1px 5px',
          color: 'var(--bf-text3)',
        }}>
          <Command size={10} />K
        </span>
      </motion.button>

      <div style={{ flex: 1 }} />

      {/* Header stats */}
      {[
        { label: 'Total', value: statistics.totalTasks },
        { label: 'Done', value: statistics.completedTasks },
        { label: 'Pending', value: statistics.pendingTasks },
      ].map(({ label, value }) => (
        <div key={label} style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          padding: '0 12px',
          borderLeft: '1px solid var(--bf-border)',
        }}>
          <span style={{ fontSize: 18, fontWeight: 700, color: 'var(--bf-text1)', lineHeight: 1 }}>
            {value}
          </span>
          <span style={{ fontSize: 10, color: 'var(--bf-text3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: 2 }}>
            {label}
          </span>
        </div>
      ))}

      {/* New Task */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.97 }}
        onClick={onNewTask}
        style={{
          height: 38,
          borderRadius: 9,
          border: 'none',
          background: 'linear-gradient(135deg, #7c3aed, #6366f1)',
          color: 'white',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          padding: '0 14px',
          fontSize: 13,
          fontWeight: 600,
          fontFamily: "'Inter', system-ui, sans-serif",
          boxShadow: '0 4px 12px rgba(124,58,237,0.3)',
          whiteSpace: 'nowrap',
        }}
      >
        <Plus size={15} />
        New Task
      </motion.button>
    </header>
  );
}
