import { useState, useRef, useEffect } from 'react';
import { useAppStore } from '../../store/appStore';
import {
  LayoutDashboard, FolderOpen, GanttChartSquare, CheckSquare,
  Building2, Flag, FileStack, AlertTriangle, BarChart3,
  Smartphone, DollarSign, History, Settings, ChevronDown, Layers, X, LogOut, Bell, BookOpen, HelpCircle
} from 'lucide-react';

const mainMenuItems = [
  { id: 'dashboard', icon: LayoutDashboard, label: 'Přehled' },
  { id: 'projects', icon: FolderOpen, label: 'Projekty' },
  { id: 'gantt', icon: GanttChartSquare, label: 'Harmonogram práce' },
  { id: 'tasks', icon: CheckSquare, label: 'Úkoly' },
  { id: 'mobile', icon: Smartphone, label: 'Mobilní hlášení' },
  { id: 'diary', icon: BookOpen, label: 'Stavební deník' },
  { id: 'milestones', icon: Flag, label: 'Milníky' },
  { id: 'notifications', icon: Bell, label: 'Notifikace' },
  { id: 'crafts', icon: Building2, label: 'Zhotovitelé' },
  { id: 'risks', icon: AlertTriangle, label: 'Řízení rizik' },
];

const secondaryMenuItems = [
  { id: 'templates', icon: FileStack, label: 'Šablony' },
  { id: 'reports', icon: BarChart3, label: 'Přehledy & Reporty' },
  { id: 'cashflow', icon: DollarSign, label: 'Cash Flow' },
  { id: 'history', icon: History, label: 'Historie' },
  { id: 'help', icon: HelpCircle, label: 'Nápověda' },
];

const STATUS_DOT: Record<string, string> = {
  active: 'bg-green-400',
  planning: 'bg-yellow-400',
  paused: 'bg-orange-400',
  completed: 'bg-blue-400',
};

interface Props {
  open: boolean;
  onClose: () => void;
  onLogout: () => void;
}

export default function Sidebar({ open, onClose, onLogout }: Props) {
  const { currentPage, setCurrentPage, tasks, risks, milestones, projects, currentProjectId, setCurrentProjectId, users, notificationRecords } = useAppStore();
  const [projectOpen, setProjectOpen] = useState(false);
  const secondaryIds = secondaryMenuItems.map(i => i.id);
  const [otherOpen, setOtherOpen] = useState(() => secondaryIds.includes(currentPage));
  const dropRef = useRef<HTMLDivElement>(null);

  const today = new Date().toISOString().split('T')[0];
  const overdueTasks = tasks.filter(t => t.status !== 'completed' && t.plannedEnd < today).length;
  const openRisks = risks.filter(r => r.status === 'open').length;
  const overdueMilestones = milestones.filter(m => m.status === 'pending' && m.plannedDate < today).length;
  const pendingConfirmations = notificationRecords.filter(r => r.status === 'sent').length;

  const badges: Record<string, number> = {
    tasks: overdueTasks,
    risks: openRisks,
    milestones: overdueMilestones,
    notifications: pendingConfirmations,
  };

  const selectedProject = projects.find(p => p.id === currentProjectId) ?? null;

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) {
        setProjectOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleNav = (id: string) => {
    setCurrentPage(id);
    onClose();
  };

  return (
    <aside
      className={`
        w-72 md:w-64 flex flex-col h-screen
        fixed left-0 top-0 z-50
        transform transition-transform duration-300 ease-in-out
        ${open ? 'translate-x-0' : '-translate-x-full'}
        md:translate-x-0
      `}
      style={{ backgroundColor: '#253631', color: '#f0e9da' }}
    >
      {/* Logo */}
      <div className="px-4 pb-4 relative" style={{ borderBottom: '1px solid #435550', paddingTop: 'max(1.25rem, env(safe-area-inset-top))' }}>
        <button
          onClick={onClose}
          className="md:hidden absolute top-3 right-3 p-1 rounded hover:bg-white/10 transition-colors"
          style={{ color: '#839590' }}
          aria-label="Zavřít menu"
        >
          <X size={20} />
        </button>
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: '#c79c50' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1d2a26" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-bold leading-tight" style={{ color: '#f0e9da' }}>Harmonogram staveb</p>
              <p className="text-xs font-semibold tracking-widest uppercase" style={{ color: '#c79c50', letterSpacing: '0.1em' }}>Projektové řízení</p>
            </div>
          </div>
        </div>
      </div>

      {/* Project Picker */}
      <div className="px-3 pt-3 pb-2" style={{ borderBottom: '1px solid rgba(67,85,80,0.6)' }} ref={dropRef}>
        <p className="text-xs font-semibold uppercase tracking-wider mb-1.5 px-1" style={{ color: '#839590' }}>Aktivní projekt</p>
        <button
          onClick={() => setProjectOpen(o => !o)}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left transition-all"
          style={{ backgroundColor: '#2e423c', border: '1px solid #435550' }}
        >
          {selectedProject ? (
            <>
              <span className="w-3 h-3 rounded-full shrink-0 ring-2 ring-white/10" style={{ backgroundColor: selectedProject.color }} />
              <span className="flex-1 text-sm font-medium truncate" style={{ color: '#f0e9da' }}>{selectedProject.name}</span>
            </>
          ) : (
            <>
              <Layers size={13} className="shrink-0" style={{ color: '#839590' }} />
              <span className="flex-1 text-sm" style={{ color: '#f0e9da' }}>Všechny projekty</span>
            </>
          )}
          <ChevronDown size={14} className={`shrink-0 transition-transform ${projectOpen ? 'rotate-180' : ''}`} style={{ color: '#839590' }} />
        </button>

        {projectOpen && (
          <div className="mt-1.5 rounded-xl overflow-hidden shadow-2xl" style={{ backgroundColor: '#2e423c', border: '1px solid #435550' }}>
            <button
              onClick={() => { setCurrentProjectId(null); setProjectOpen(false); }}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-left transition-colors"
              style={!currentProjectId
                ? { backgroundColor: 'rgba(199,156,80,0.2)', color: '#c79c50' }
                : { color: '#f0e9da' }
              }
              onMouseEnter={e => { if (currentProjectId) (e.currentTarget as HTMLElement).style.backgroundColor = '#344540'; }}
              onMouseLeave={e => { if (currentProjectId) (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; }}
            >
              <Layers size={13} className="shrink-0" style={{ color: '#839590' }} />
              <span className="flex-1 font-medium">Všechny projekty</span>
              {!currentProjectId && <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: '#c79c50' }} />}
            </button>

            {projects.length > 0 && (
              <div style={{ borderTop: '1px solid rgba(67,85,80,0.6)' }}>
                {projects.map(p => (
                  <button
                    key={p.id}
                    onClick={() => { setCurrentProjectId(p.id); setProjectOpen(false); }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-left transition-colors"
                    style={currentProjectId === p.id
                      ? { backgroundColor: '#344540', color: '#f0e9da' }
                      : { color: '#f0e9da' }
                    }
                    onMouseEnter={e => { if (currentProjectId !== p.id) (e.currentTarget as HTMLElement).style.backgroundColor = '#344540'; }}
                    onMouseLeave={e => { if (currentProjectId !== p.id) (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; }}
                  >
                    <span className="w-3 h-3 rounded-full shrink-0 ring-1 ring-white/20" style={{ backgroundColor: p.color }} />
                    <span className="flex-1 font-medium truncate">{p.name}</span>
                    <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${STATUS_DOT[p.status] || 'bg-gray-500'}`} />
                  </button>
                ))}
              </div>
            )}

            {projects.length === 0 && (
              <p className="px-3 py-3 text-xs italic" style={{ color: '#839590' }}>Žádné projekty</p>
            )}
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-2 flex flex-col">
        {/* Hlavní položky */}
        <div className="flex-1">
          {mainMenuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            const badge = badges[item.id] || 0;
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className="w-full flex items-center gap-3 px-4 py-3 md:py-2.5 text-left text-sm transition-colors"
                style={isActive
                  ? { backgroundColor: '#c79c50', color: '#1d2a26', fontWeight: 600 }
                  : { color: '#f0e9da' }
                }
                onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLElement).style.backgroundColor = '#2e423c'; }}
                onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; }}
              >
                <Icon size={17} />
                <span className="flex-1">{item.label}</span>
                {badge > 0 && (
                  <span className="text-xs rounded-full w-5 h-5 flex items-center justify-center" style={{ backgroundColor: '#d60020', color: '#fff' }}>
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Ostatní — rozbalovací sekce */}
        <div style={{ borderTop: '1px solid #435550' }}>
          <button
            onClick={() => setOtherOpen(o => !o)}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-left text-xs font-semibold tracking-widest uppercase transition-colors"
            style={{ color: '#839590' }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#2e423c'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; }}
          >
            <Layers size={14} />
            <span className="flex-1">Ostatní</span>
            <ChevronDown size={14} style={{ transition: 'transform 0.2s', transform: otherOpen ? 'rotate(180deg)' : 'rotate(0deg)' }} />
          </button>
          {otherOpen && secondaryMenuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            const badge = badges[item.id] || 0;
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors"
                style={isActive
                  ? { backgroundColor: '#c79c50', color: '#1d2a26', fontWeight: 600 }
                  : { color: '#f0e9da' }
                }
                onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLElement).style.backgroundColor = '#2e423c'; }}
                onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; }}
              >
                <Icon size={17} />
                <span className="flex-1">{item.label}</span>
                {badge > 0 && (
                  <span className="text-xs rounded-full w-5 h-5 flex items-center justify-center" style={{ backgroundColor: '#d60020', color: '#fff' }}>
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Footer */}
      <div style={{ borderTop: '1px solid #435550' }}>
        <button
          onClick={() => handleNav('settings')}
          className="w-full flex items-center gap-3 px-4 py-3 text-sm transition-colors"
          style={currentPage === 'settings'
            ? { backgroundColor: '#c79c50', color: '#1d2a26', fontWeight: 600 }
            : { color: '#839590' }
          }
          onMouseEnter={e => { if (currentPage !== 'settings') (e.currentTarget as HTMLElement).style.backgroundColor = '#2e423c'; (e.currentTarget as HTMLElement).style.color = '#f0e9da'; }}
          onMouseLeave={e => { if (currentPage !== 'settings') { (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; (e.currentTarget as HTMLElement).style.color = '#839590'; } }}
        >
          <Settings size={17} />
          <span>Nastavení</span>
        </button>

        {(() => {
          const userId = sessionStorage.getItem('harmonogram-auth');
          const loggedUser = users.find(u => u.id === userId);
          const roleLabel: Record<string, string> = {
            admin: 'Administrátor', project_manager: 'Projektový manažer',
            site_manager: 'Stavbyvedoucí', viewer: 'Pouze čtení',
          };
          return (
            <div className="px-3 py-2" style={{ borderTop: '1px solid rgba(67,85,80,0.5)' }}>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: '#c79c50' }}>
                  <span className="text-xs font-bold" style={{ color: '#1d2a26' }}>
                    {loggedUser ? loggedUser.name.charAt(0).toUpperCase() : 'A'}
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium truncate" style={{ color: '#f0e9da' }}>
                    {loggedUser?.name ?? 'Admin'}
                  </p>
                  <p className="text-xs truncate" style={{ color: '#c79c50' }}>
                    {loggedUser ? (roleLabel[loggedUser.role] ?? loggedUser.role) : 'Administrátor'}
                  </p>
                </div>
              </div>
              <button
                onClick={onLogout}
                className="w-full flex items-center gap-2 px-2 py-1.5 text-xs rounded-lg transition-colors"
                style={{ color: '#839590' }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = '#d60020'; (e.currentTarget as HTMLElement).style.backgroundColor = '#2e423c'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = '#839590'; (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; }}
              >
                <LogOut size={13} />
                <span>Odhlásit se</span>
              </button>
            </div>
          );
        })()}
      </div>
    </aside>
  );
}
