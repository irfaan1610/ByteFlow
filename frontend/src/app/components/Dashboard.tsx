import { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { animate } from 'motion/react';
import { CheckCircle2, Clock, TrendingUp, ListTodo, ArrowRight, Zap, AlertCircle, Calendar } from 'lucide-react';
import { ResponsiveContainer, Cell, PieChart, Pie, Tooltip } from 'recharts';
import { useApp, ViewType, PRIORITY_META, CATEGORY_META } from '../App';

interface DashboardProps {
  onViewChange: (v: ViewType) => void;
  onNewTask: () => void;
  onEditTask: (task: any) => void;
}

function AnimatedNumber({ to, suffix = '' }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const controls = animate(0, to, {
      duration: 1.2,
      ease: [0.16, 1, 0.3, 1],
      onUpdate(val) { node.textContent = Math.round(val) + suffix; },
    });
    return () => controls.stop();
  }, [to, suffix]);
  return <span ref={ref}>0{suffix}</span>;
}

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07 } },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } },
};

export function Dashboard({ onViewChange, onNewTask, onEditTask }: DashboardProps) {
  const { tasks, statistics } = useApp();

  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  const overdueTasks = tasks.filter(t => !t.completed && t.dueDate && new Date(t.dueDate) < now);
  const upcoming = tasks
    .filter(t => !t.completed && t.dueDate && new Date(t.dueDate) >= now)
    .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime())
    .slice(0, 3);

  const recentTasks = [...tasks].reverse().slice(0, 5);

  // Category chart data
  const cats = ['WORK', 'PERSONAL', 'SHOPPING', 'HEALTH', 'OTHER'] as const;
  const catData = cats
    .map(cat => ({
      name: CATEGORY_META[cat].label,
      value: tasks.filter(t => t.category === cat).length,
      color: CATEGORY_META[cat].color,
    }))
    .filter(d => d.value > 0);

  const statCards = [
    {
      label: 'Total Tasks',
      value: statistics.totalTasks,
      icon: ListTodo,
      color: '#818cf8',
      bg: 'rgba(129,140,248,0.1)',
      suffix: '',
    },
    {
      label: 'Completed',
      value: statistics.completedTasks,
      icon: CheckCircle2,
      color: '#34d399',
      bg: 'rgba(52,211,153,0.1)',
      suffix: '',
    },
    {
      label: 'Pending',
      value: statistics.pendingTasks,
      icon: Clock,
      color: '#f59e0b',
      bg: 'rgba(245,158,11,0.1)',
      suffix: '',
    },
    {
      label: 'Completion',
      value: Math.round(statistics.completionRate),
      icon: TrendingUp,
      color: '#a78bfa',
      bg: 'rgba(167,139,250,0.1)',
      suffix: '%',
    },
  ];

  return (
    <div style={{ padding: '32px 28px', maxWidth: 1100, margin: '0 auto' }}>
      {/* Greeting */}
      <motion.div variants={item} initial="hidden" animate="visible" style={{ marginBottom: 32 }}>
        <h1 style={{
          fontSize: 28,
          fontWeight: 700,
          letterSpacing: '-0.03em',
          color: 'var(--bf-text1)',
          marginBottom: 6,
        }}>
          {greeting} 👋
        </h1>
        <p style={{ fontSize: 14, color: 'var(--bf-text2)' }}>
          You have <strong style={{ color: 'var(--bf-text1)' }}>{statistics.pendingTasks}</strong> pending tasks
          {overdueTasks.length > 0 && (
            <> and <strong style={{ color: '#ef4444' }}>{overdueTasks.length}</strong> overdue</>
          )}
          . Let's get things done.
        </p>
      </motion.div>

      {/* Stat Cards */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="visible"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 16,
          marginBottom: 28,
        }}
      >
        {statCards.map(card => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              variants={item}
              whileHover={{ y: -3, scale: 1.01, boxShadow: `0 8px 30px ${card.bg}` } as any}
              style={{
                background: 'var(--bf-surface1)',
                border: '1px solid var(--bf-border)',
                borderRadius: 14,
                padding: '20px 20px',
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
                cursor: 'default',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 12, color: 'var(--bf-text3)', fontWeight: 500, letterSpacing: '0.02em' }}>
                  {card.label}
                </span>
                <div style={{
                  width: 34,
                  height: 34,
                  borderRadius: 9,
                  background: card.bg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                  <Icon size={16} color={card.color} />
                </div>
              </div>
              <span style={{ fontSize: 36, fontWeight: 700, letterSpacing: '-0.03em', color: 'var(--bf-text1)', lineHeight: 1 }}>
                <AnimatedNumber to={card.value} suffix={card.suffix} />
              </span>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Main grid: charts + recent tasks */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: 20, marginBottom: 24 }}>
        {/* Category Chart */}
        <motion.div
          variants={item}
          initial="hidden"
          animate="visible"
          style={{
            background: 'var(--bf-surface1)',
            border: '1px solid var(--bf-border)',
            borderRadius: 14,
            padding: '24px',
          }}
        >
          <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--bf-text1)', marginBottom: 4 }}>
            By Category
          </h3>
          <p style={{ fontSize: 12, color: 'var(--bf-text3)', marginBottom: 20 }}>
            Task distribution across categories
          </p>

          {catData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie
                    data={catData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={70}
                    paddingAngle={3}
                    dataKey="value"
                    animationBegin={200}
                    animationDuration={800}
                  >
                    {catData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} opacity={0.9} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: 'var(--bf-surface2)',
                      border: '1px solid var(--bf-border)',
                      borderRadius: 8,
                      fontSize: 12,
                      color: 'var(--bf-text1)',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {catData.map(d => (
                  <div key={d.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: d.color }} />
                      <span style={{ fontSize: 12, color: 'var(--bf-text2)' }}>{d.name}</span>
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--bf-text1)' }}>{d.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--bf-text3)' }}>
              <Zap size={28} style={{ marginBottom: 8, opacity: 0.4 }} />
              <p style={{ fontSize: 13 }}>No tasks yet</p>
            </div>
          )}
        </motion.div>

        {/* Recent Tasks */}
        <motion.div
          variants={item}
          initial="hidden"
          animate="visible"
          style={{
            background: 'var(--bf-surface1)',
            border: '1px solid var(--bf-border)',
            borderRadius: 14,
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--bf-text1)' }}>Recent Tasks</h3>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onViewChange('list')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                fontSize: 12,
                color: 'var(--bf-accent2)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                fontFamily: "'Inter', system-ui, sans-serif",
              }}
            >
              View all <ArrowRight size={12} />
            </motion.button>
          </div>
          <p style={{ fontSize: 12, color: 'var(--bf-text3)', marginBottom: 16 }}>Latest activity</p>

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {recentTasks.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--bf-text3)' }}>
                <ListTodo size={28} style={{ marginBottom: 8, opacity: 0.4 }} />
                <p style={{ fontSize: 13 }}>No tasks yet. Create your first task!</p>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onNewTask}
                  style={{
                    marginTop: 12,
                    padding: '8px 16px',
                    borderRadius: 8,
                    border: 'none',
                    background: 'linear-gradient(135deg, #7c3aed, #6366f1)',
                    color: 'white',
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: 'pointer',
                    fontFamily: "'Inter', system-ui, sans-serif",
                  }}
                >
                  Create Task
                </motion.button>
              </div>
            ) : (
              recentTasks.map(task => {
                const p = PRIORITY_META[task.priority] || PRIORITY_META.MEDIUM;
                const c = CATEGORY_META[task.category] || CATEGORY_META.OTHER;
                return (
                  <motion.div
                    key={task.id}
                    whileHover={{ x: 2 }}
                    onClick={() => onEditTask(task)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '10px 12px',
                      borderRadius: 9,
                      cursor: 'pointer',
                      background: 'var(--bf-surface2)',
                      border: '1px solid var(--bf-border)',
                      borderLeft: `3px solid ${p.border}`,
                    }}
                  >
                    <div style={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      background: task.completed ? 'var(--bf-success)' : p.color,
                      flexShrink: 0,
                    }} />
                    <span style={{
                      flex: 1,
                      fontSize: 13,
                      color: task.completed ? 'var(--bf-text3)' : 'var(--bf-text1)',
                      textDecoration: task.completed ? 'line-through' : 'none',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      fontWeight: 500,
                    }}>
                      {task.title}
                    </span>
                    <span style={{
                      fontSize: 10,
                      fontWeight: 600,
                      padding: '2px 6px',
                      borderRadius: 4,
                      background: c.bg,
                      color: c.color,
                    }}>
                      {c.label}
                    </span>
                  </motion.div>
                );
              })
            )}
          </div>
        </motion.div>
      </div>

      {/* Overdue + Upcoming row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Overdue */}
        {overdueTasks.length > 0 && (
          <motion.div
            variants={item}
            initial="hidden"
            animate="visible"
            style={{
              background: 'rgba(239,68,68,0.05)',
              border: '1px solid rgba(239,68,68,0.2)',
              borderRadius: 14,
              padding: '20px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <AlertCircle size={16} color="#ef4444" />
              <h3 style={{ fontSize: 14, fontWeight: 600, color: '#ef4444' }}>Overdue ({overdueTasks.length})</h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {overdueTasks.slice(0, 3).map(task => (
                <div key={task.id} onClick={() => onEditTask(task)} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 10px',
                  borderRadius: 8,
                  background: 'rgba(239,68,68,0.08)',
                  cursor: 'pointer',
                }}>
                  <div style={{ width: 5, height: 5, borderRadius: '50%', background: '#ef4444', flexShrink: 0 }} />
                  <span style={{ fontSize: 13, color: 'var(--bf-text1)', fontWeight: 500, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {task.title}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Upcoming */}
        {upcoming.length > 0 && (
          <motion.div
            variants={item}
            initial="hidden"
            animate="visible"
            style={{
              background: 'var(--bf-surface1)',
              border: '1px solid var(--bf-border)',
              borderRadius: 14,
              padding: '20px',
              gridColumn: overdueTasks.length === 0 ? '1 / -1' : 'auto',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <Calendar size={16} color="var(--bf-accent2)" />
              <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--bf-text1)' }}>Upcoming</h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {upcoming.map(task => {
                const due = new Date(task.dueDate!);
                const diff = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
                return (
                  <div key={task.id} onClick={() => onEditTask(task)} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '8px 10px',
                    borderRadius: 8,
                    background: 'var(--bf-surface2)',
                    cursor: 'pointer',
                  }}>
                    <div style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--bf-accent2)', flexShrink: 0 }} />
                    <span style={{ fontSize: 13, color: 'var(--bf-text1)', fontWeight: 500, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {task.title}
                    </span>
                    <span style={{ fontSize: 11, color: diff <= 1 ? '#f59e0b' : 'var(--bf-text3)', whiteSpace: 'nowrap', fontFamily: "'JetBrains Mono', monospace" }}>
                      {diff === 0 ? 'Today' : diff === 1 ? 'Tomorrow' : `${diff}d`}
                    </span>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </div>

      {/* Quick Actions */}
      <motion.div
        variants={item}
        initial="hidden"
        animate="visible"
        style={{ marginTop: 24, display: 'flex', gap: 12, flexWrap: 'wrap' }}
      >
        {[
          { label: 'Create Task', icon: Zap, onClick: onNewTask, primary: true },
          { label: 'View All Tasks', icon: ListTodo, onClick: () => onViewChange('list'), primary: false },
          { label: 'Kanban Board', icon: CheckCircle2, onClick: () => onViewChange('kanban'), primary: false },
        ].map(action => {
          const Icon = action.icon;
          return (
            <motion.button
              key={action.label}
              whileHover={{ scale: 1.02, y: -1 }}
              whileTap={{ scale: 0.97 }}
              onClick={action.onClick}
              style={{
                height: 38,
                padding: '0 16px',
                borderRadius: 9,
                border: action.primary ? 'none' : '1px solid var(--bf-border)',
                background: action.primary ? 'linear-gradient(135deg, #7c3aed, #6366f1)' : 'var(--bf-surface1)',
                color: action.primary ? 'white' : 'var(--bf-text2)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 7,
                fontSize: 13,
                fontWeight: 600,
                fontFamily: "'Inter', system-ui, sans-serif",
                boxShadow: action.primary ? '0 4px 12px rgba(124,58,237,0.3)' : 'none',
              }}
            >
              <Icon size={15} />
              {action.label}
            </motion.button>
          );
        })}
      </motion.div>
    </div>
  );
}
