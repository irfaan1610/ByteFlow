import { useState, useEffect, useCallback, createContext, useContext } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Toaster, toast } from 'sonner';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { Dashboard } from './components/Dashboard';
import { TaskListView } from './components/TaskListView';
import { KanbanView } from './components/KanbanView';
import { TaskForm } from './components/TaskForm';
import { CommandPalette } from './components/CommandPalette';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Task {
  id: number;
  title: string;
  description?: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  category: 'WORK' | 'PERSONAL' | 'SHOPPING' | 'HEALTH' | 'OTHER';
  assignee?: string;
  dueDate?: string | null;
  estimatedHours?: number | null;
  actualHours?: number | null;
  completed: boolean;
}

export interface Statistics {
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  completionRate: number;
}

export type ViewType = 'dashboard' | 'list' | 'kanban';
export type Theme = 'dark' | 'light';

// ─── Constants ────────────────────────────────────────────────────────────────

export const API_URL = 'http://localhost:8080/api/tasks';

export const PRIORITY_META = {
  URGENT: { label: 'Urgent', color: '#ef4444', bg: 'rgba(239,68,68,0.12)', border: '#ef4444' },
  HIGH:   { label: 'High',   color: '#f97316', bg: 'rgba(249,115,22,0.12)', border: '#f97316' },
  MEDIUM: { label: 'Medium', color: '#818cf8', bg: 'rgba(129,140,248,0.12)', border: '#818cf8' },
  LOW:    { label: 'Low',    color: '#6b7280', bg: 'rgba(107,114,128,0.12)', border: '#6b7280' },
} as const;

export const CATEGORY_META = {
  WORK:     { label: 'Work',     color: '#60a5fa', bg: 'rgba(96,165,250,0.12)' },
  PERSONAL: { label: 'Personal', color: '#c084fc', bg: 'rgba(192,132,252,0.12)' },
  SHOPPING: { label: 'Shopping', color: '#34d399', bg: 'rgba(52,211,153,0.12)' },
  HEALTH:   { label: 'Health',   color: '#fb7185', bg: 'rgba(251,113,133,0.12)' },
  OTHER:    { label: 'Other',    color: '#94a3b8', bg: 'rgba(148,163,184,0.12)' },
} as const;

// ─── Theme variables ──────────────────────────────────────────────────────────

const DARK_VARS: Record<string, string> = {
  '--bf-bg': '#07070e',
  '--bf-sidebar': '#0c0c16',
  '--bf-surface1': '#111120',
  '--bf-surface2': '#181830',
  '--bf-surface3': '#20203a',
  '--bf-border': 'rgba(255,255,255,0.06)',
  '--bf-border-strong': 'rgba(255,255,255,0.12)',
  '--bf-text1': '#e4e4f0',
  '--bf-text2': '#9090b8',
  '--bf-text3': '#5a5a78',
  '--bf-accent': '#7c3aed',
  '--bf-accent2': '#818cf8',
  '--bf-accent-glow': 'rgba(124,58,237,0.25)',
  '--bf-success': '#10b981',
  '--bf-warning': '#f59e0b',
  '--bf-danger': '#ef4444',
};

const LIGHT_VARS: Record<string, string> = {
  '--bf-bg': '#f3f3fa',
  '--bf-sidebar': '#fafafe',
  '--bf-surface1': '#ffffff',
  '--bf-surface2': '#f0f0f8',
  '--bf-surface3': '#e8e8f2',
  '--bf-border': 'rgba(0,0,0,0.07)',
  '--bf-border-strong': 'rgba(0,0,0,0.14)',
  '--bf-text1': '#0c0c1a',
  '--bf-text2': '#4a4a70',
  '--bf-text3': '#9090b0',
  '--bf-accent': '#7c3aed',
  '--bf-accent2': '#6366f1',
  '--bf-accent-glow': 'rgba(124,58,237,0.10)',
  '--bf-success': '#059669',
  '--bf-warning': '#d97706',
  '--bf-danger': '#dc2626',
};

// ─── Contexts ─────────────────────────────────────────────────────────────────

export const ThemeCtx = createContext<{ theme: Theme; toggleTheme: () => void }>({
  theme: 'dark',
  toggleTheme: () => {},
});

export interface AppCtxValue {
  tasks: Task[];
  statistics: Statistics;
  fetchTasks: () => Promise<void>;
  addTask: (task: Omit<Task, 'id'>) => Promise<void>;
  updateTask: (id: number, updates: Partial<Task>) => Promise<void>;
  deleteTask: (id: number) => Promise<boolean>;
  toggleComplete: (id: number, completed: boolean) => Promise<void>;
}

export const AppCtx = createContext<AppCtxValue>({} as AppCtxValue);

export function useTheme() { return useContext(ThemeCtx); }
export function useApp() { return useContext(AppCtx); }

// ─── Page transition variants ─────────────────────────────────────────────────

const pageVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.2 } },
};

// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  // Theme
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('bf-theme') as Theme | null;
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  // Apply CSS vars to document root
  useEffect(() => {
    const vars = theme === 'dark' ? DARK_VARS : LIGHT_VARS;
    const root = document.documentElement;
    Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v));
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme(prev => {
      const next = prev === 'dark' ? 'light' : 'dark';
      localStorage.setItem('bf-theme', next);
      return next;
    });
  }, []);

  // Navigation
  const [view, setView] = useState<ViewType>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Data
  const [tasks, setTasks] = useState<Task[]>([]);
  const [statistics, setStatistics] = useState<Statistics>({ totalTasks: 0, completedTasks: 0, pendingTasks: 0, completionRate: 0 });

  // UI overlays
  const [cmdOpen, setCmdOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Filters (shared with TaskListView via props)
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed' | 'overdue'>('all');
  const [priorityFilters, setPriorityFilters] = useState<string[]>([]);
  const [categoryFilters, setCategoryFilters] = useState<string[]>([]);

  // ── API ───────────────────────────────────────────────────────────────────

  const fetchTasks = useCallback(async () => {
    try {
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error();
      const data: Task[] = await res.json();
      setTasks(data);
    } catch {
      toast.error('Failed to load tasks');
    }
  }, []);

  const fetchStatistics = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/statistics`);
      if (!res.ok) return;
      const data: Statistics = await res.json();
      setStatistics(data);
    } catch {}
  }, []);

  const addTask = useCallback(async (task: Omit<Task, 'id'>) => {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(task),
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      throw new Error(`Failed to create task (${res.status})${detail ? `: ${detail}` : ''}`);
    }
    toast.success('Task created');
    await fetchTasks();
    await fetchStatistics();
  }, [fetchTasks, fetchStatistics]);

  const updateTask = useCallback(async (id: number, updates: Partial<Task>) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    const res = await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...task, ...updates }),
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      throw new Error(`Failed to update task (${res.status})${detail ? `: ${detail}` : ''}`);
    }
    toast.success('Task updated');
    await fetchTasks();
    await fetchStatistics();
  }, [tasks, fetchTasks, fetchStatistics]);

  const deleteTask = useCallback(async (id: number): Promise<boolean> => {
    const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    if (!res.ok) { toast.error('Failed to delete task'); return false; }
    toast.success('Task deleted');
    await fetchTasks();
    await fetchStatistics();
    return true;
  }, [fetchTasks, fetchStatistics]);

  const toggleComplete = useCallback(async (id: number, completed: boolean) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...task, completed }),
    });
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed } : t));
    setStatistics(prev => {
      const completedCount = prev.completedTasks + (completed ? 1 : -1);
      const pendingCount = prev.totalTasks - completedCount;
      return {
        ...prev,
        completedTasks: completedCount,
        pendingTasks: pendingCount,
        completionRate: prev.totalTasks > 0 ? (completedCount / prev.totalTasks) * 100 : 0,
      };
    });
  }, [tasks]);

  useEffect(() => {
    fetchTasks();
    fetchStatistics();
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCmdOpen(prev => !prev);
      }
      if (e.key === 'Escape') {
        setCmdOpen(false);
        setFormOpen(false);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const openCreate = () => { setEditingTask(null); setFormOpen(true); };
  const openEdit = (task: Task) => { setEditingTask(task); setFormOpen(true); };

  // ── Render ────────────────────────────────────────────────────────────────

  const surfaceStyle: React.CSSProperties = {
    height: '100vh',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    background: 'var(--bf-bg)',
    color: 'var(--bf-text1)',
    fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
    fontSize: '14px',
    lineHeight: '1.5',
  };

  return (
    <ThemeCtx.Provider value={{ theme, toggleTheme }}>
      <AppCtx.Provider value={{ tasks, statistics, fetchTasks, addTask, updateTask, deleteTask, toggleComplete }}>
        <div style={surfaceStyle}>
          <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

            {/* Sidebar */}
            <Sidebar
              collapsed={sidebarCollapsed}
              onCollapse={() => setSidebarCollapsed(p => !p)}
              view={view}
              onViewChange={setView}
              onNewTask={openCreate}
            />

            {/* Main area */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <TopBar
                onCommandPalette={() => setCmdOpen(true)}
                onNewTask={openCreate}
              />

              <main style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
                <AnimatePresence mode="wait">
                  {view === 'dashboard' && (
                    <motion.div key="dashboard" variants={pageVariants} initial="hidden" animate="visible" exit="exit"
                      style={{ height: '100%', overflow: 'auto' }}>
                      <Dashboard
                        onViewChange={setView}
                        onNewTask={openCreate}
                        onEditTask={openEdit}
                      />
                    </motion.div>
                  )}
                  {view === 'list' && (
                    <motion.div key="list" variants={pageVariants} initial="hidden" animate="visible" exit="exit"
                      style={{ height: '100%', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                      <TaskListView
                        onEditTask={openEdit}
                        statusFilter={statusFilter}
                        setStatusFilter={setStatusFilter}
                        priorityFilters={priorityFilters}
                        setPriorityFilters={setPriorityFilters}
                        categoryFilters={categoryFilters}
                        setCategoryFilters={setCategoryFilters}
                        onNewTask={openCreate}
                      />
                    </motion.div>
                  )}
                  {view === 'kanban' && (
                    <motion.div key="kanban" variants={pageVariants} initial="hidden" animate="visible" exit="exit"
                      style={{ height: '100%', overflow: 'auto' }}>
                      <KanbanView onEditTask={openEdit} onNewTask={openCreate} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </main>
            </div>
          </div>

          {/* Task Form Modal */}
          <AnimatePresence>
            {formOpen && (
              <TaskForm
                task={editingTask}
                onClose={() => setFormOpen(false)}
              />
            )}
          </AnimatePresence>

          {/* Command Palette */}
          <AnimatePresence>
            {cmdOpen && (
              <CommandPalette
                onClose={() => setCmdOpen(false)}
                onNewTask={() => { setCmdOpen(false); openCreate(); }}
                onViewChange={(v) => { setCmdOpen(false); setView(v); }}
              />
            )}
          </AnimatePresence>

          <Toaster
            theme={theme}
            position="bottom-right"
            toastOptions={{
              style: {
                background: 'var(--bf-surface2)',
                border: '1px solid var(--bf-border-strong)',
                color: 'var(--bf-text1)',
                fontFamily: "'Inter', system-ui, sans-serif",
              },
            }}
          />
        </div>
      </AppCtx.Provider>
    </ThemeCtx.Provider>
  );
}
