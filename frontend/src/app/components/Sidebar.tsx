import { motion, AnimatePresence } from 'motion/react';
import { LayoutDashboard, CheckSquare, Columns3, Plus, ChevronLeft, Zap, Sun, Moon } from 'lucide-react';
import { useTheme, useApp, ViewType } from '../App';

interface SidebarProps {
  collapsed: boolean;
  onCollapse: () => void;
  view: ViewType;
  onViewChange: (v: ViewType) => void;
  onNewTask: () => void;
}

const navItems: { id: ViewType; label: string; icon: React.ElementType; description: string }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, description: 'Overview & insights' },
  { id: 'list',      label: 'My Tasks',  icon: CheckSquare,     description: 'List view' },
  { id: 'kanban',    label: 'Board',     icon: Columns3,        description: 'Kanban board' },
];

export function Sidebar({ collapsed, onCollapse, view, onViewChange, onNewTask }: SidebarProps) {
  const { theme, toggleTheme } = useTheme();
  const { statistics } = useApp();

  const sidebarW = collapsed ? 72 : 240;

  return (
    <motion.aside
      animate={{ width: sidebarW }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      style={{
        background: 'var(--bf-sidebar)',
        borderRight: '1px solid var(--bf-border)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        flexShrink: 0,
        zIndex: 10,
      }}
    >
      {/* Logo */}
      <div style={{
        height: 64,
        display: 'flex',
        alignItems: 'center',
        padding: collapsed ? '0 20px' : '0 20px',
        borderBottom: '1px solid var(--bf-border)',
        gap: 10,
        flexShrink: 0,
      }}>
        <div style={{
          width: 32,
          height: 32,
          borderRadius: 8,
          background: 'linear-gradient(135deg, #7c3aed, #6366f1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          boxShadow: '0 4px 12px rgba(124,58,237,0.4)',
        }}>
          <Zap size={18} color="white" fill="white" />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.span
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              style={{
                fontWeight: 700,
                fontSize: 17,
                letterSpacing: '-0.02em',
                color: 'var(--bf-text1)',
                whiteSpace: 'nowrap',
              }}
            >
              ByteFlow
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* New Task Button */}
      <div style={{ padding: collapsed ? '12px 16px' : '12px 16px', flexShrink: 0 }}>
        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          onClick={onNewTask}
          style={{
            width: '100%',
            height: 38,
            borderRadius: 8,
            background: 'linear-gradient(135deg, #7c3aed, #6366f1)',
            border: 'none',
            color: 'white',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: collapsed ? 'center' : 'flex-start',
            gap: 8,
            padding: collapsed ? 0 : '0 12px',
            fontFamily: "'Inter', system-ui, sans-serif",
            fontSize: 13,
            fontWeight: 600,
            boxShadow: '0 4px 12px rgba(124,58,237,0.3)',
          }}
        >
          <Plus size={16} />
          <AnimatePresence>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                style={{ whiteSpace: 'nowrap' }}
              >
                New Task
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, padding: '4px 12px', display: 'flex', flexDirection: 'column', gap: 2 }}>
        {!collapsed && (
          <p style={{
            fontSize: 10,
            fontWeight: 600,
            color: 'var(--bf-text3)',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            padding: '8px 8px 4px',
          }}>
            Navigation
          </p>
        )}
        {navItems.map(item => {
          const Icon = item.icon;
          const active = view === item.id;
          return (
            <motion.button
              key={item.id}
              whileHover={{ x: collapsed ? 0 : 2 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onViewChange(item.id)}
              title={collapsed ? item.label : undefined}
              style={{
                width: '100%',
                height: 40,
                borderRadius: 8,
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: collapsed ? '0 10px' : '0 10px',
                justifyContent: collapsed ? 'center' : 'flex-start',
                background: active ? 'var(--bf-accent-glow)' : 'transparent',
                color: active ? 'var(--bf-accent)' : 'var(--bf-text2)',
                fontFamily: "'Inter', system-ui, sans-serif",
                fontSize: 13,
                fontWeight: active ? 600 : 500,
                transition: 'background 0.15s, color 0.15s',
                position: 'relative',
              }}
            >
              {active && (
                <motion.div
                  layoutId="nav-active"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    borderRadius: 8,
                    background: 'var(--bf-accent-glow)',
                    border: '1px solid rgba(124,58,237,0.2)',
                  }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                />
              )}
              <Icon size={17} style={{ flexShrink: 0, position: 'relative', zIndex: 1 }} />
              <AnimatePresence>
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    style={{ position: 'relative', zIndex: 1, whiteSpace: 'nowrap' }}
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </nav>

      {/* Stats (only when expanded) */}
      <AnimatePresence>
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              margin: '0 16px 12px',
              padding: '12px',
              borderRadius: 10,
              background: 'var(--bf-surface2)',
              border: '1px solid var(--bf-border)',
            }}
          >
            <p style={{ fontSize: 10, fontWeight: 600, color: 'var(--bf-text3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>
              Today's Progress
            </p>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontSize: 12, color: 'var(--bf-text2)' }}>Completion</span>
              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--bf-text1)' }}>
                {Math.round(statistics.completionRate)}%
              </span>
            </div>
            <div style={{ height: 4, borderRadius: 2, background: 'var(--bf-surface3)', overflow: 'hidden' }}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(statistics.completionRate, 100)}%` }}
                transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
                style={{
                  height: '100%',
                  borderRadius: 2,
                  background: 'linear-gradient(90deg, #7c3aed, #818cf8)',
                }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
              <span style={{ fontSize: 11, color: 'var(--bf-text3)' }}>{statistics.completedTasks} done</span>
              <span style={{ fontSize: 11, color: 'var(--bf-text3)' }}>{statistics.pendingTasks} pending</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Controls */}
      <div style={{
        borderTop: '1px solid var(--bf-border)',
        padding: collapsed ? '12px 16px' : '12px 16px',
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        justifyContent: collapsed ? 'center' : 'space-between',
        flexShrink: 0,
      }}>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={toggleTheme}
          title="Toggle theme"
          style={{
            width: 34,
            height: 34,
            borderRadius: 8,
            border: '1px solid var(--bf-border)',
            background: 'var(--bf-surface2)',
            color: 'var(--bf-text2)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
        </motion.button>

        <AnimatePresence>
          {!collapsed && (
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onCollapse}
              style={{
                width: 34,
                height: 34,
                borderRadius: 8,
                border: '1px solid var(--bf-border)',
                background: 'var(--bf-surface2)',
                color: 'var(--bf-text2)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ChevronLeft size={15} />
            </motion.button>
          )}
        </AnimatePresence>

        {collapsed && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onCollapse}
            style={{
              width: 34,
              height: 34,
              borderRadius: 8,
              border: '1px solid var(--bf-border)',
              background: 'var(--bf-surface2)',
              color: 'var(--bf-text2)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ChevronLeft size={15} style={{ transform: 'rotate(180deg)' }} />
          </motion.button>
        )}
      </div>
    </motion.aside>
  );
}
