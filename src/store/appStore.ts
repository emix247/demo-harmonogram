import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  Project, Task, Craft, Contractor, Milestone, Risk, Template,
  TaskLog, MobileReport, ConflictAlert, Company, User, Phase, ProjectObject, ProjectShare, Role, ProjectCraftAssignment,
  NotificationSettings, NotificationRecord, PendingNotification, NotificationRule, ProjectNotificationConfig,
  DiaryEntry, DiaryTemplate,
} from '../types';

// =================== DEMO SEED DATA ===================

export const demoSeedData = {
  companies: [{ id: 'c1', name: 'Demo s.r.o.' }],
  users: [],
  projects: [
    {
      id: 'p1', name: 'Rodinný dům Říčany', status: 'active' as const,
      color: '#3b82f6', address: 'Říčany u Prahy', startDate: '2026-03-01', endDate: '2026-11-30',
      budget: 8500000, description: 'Výstavba rodinného domu 5+kk, dřevostavba, 180 m²',
      phases: [], objects: [],
    },
    {
      id: 'p2', name: 'Bytový dům Brno-sever', status: 'planning' as const,
      color: '#8b5cf6', address: 'Brno-Lesná', startDate: '2026-06-01', endDate: '2027-08-31',
      budget: 42000000, description: '12 bytových jednotek, 4 nadzemní podlaží',
      phases: [], objects: [],
    },
  ],
  crafts: [
    { id: 'cr1', name: 'Zemní práce', contractorId: 'ct1', color: '#92400e' },
    { id: 'cr2', name: 'Základy a hrubá stavba', contractorId: 'ct2', color: '#1d4ed8' },
    { id: 'cr3', name: 'Tesařské práce', contractorId: 'ct3', color: '#065f46' },
    { id: 'cr4', name: 'Střecha', contractorId: 'ct3', color: '#7c3aed' },
    { id: 'cr5', name: 'Okna a dveře', contractorId: 'ct4', color: '#b45309' },
    { id: 'cr6', name: 'Elektroinstalace', contractorId: 'ct5', color: '#dc2626' },
    { id: 'cr7', name: 'Voda + topení', contractorId: 'ct6', color: '#0891b2' },
    { id: 'cr8', name: 'Fasáda', contractorId: 'ct7', color: '#d97706' },
    { id: 'cr9', name: 'Obklady + dlažby', contractorId: 'ct8', color: '#db2777' },
    { id: 'cr10', name: 'Dokončovací práce', contractorId: 'ct2', color: '#16a34a' },
  ],
  contractors: [
    { id: 'ct1', name: 'Zemní práce Novák s.r.o.', email: 'novak@zemni.cz', phone: '602 111 222' },
    { id: 'ct2', name: 'Stavby Horák & syn', email: 'horak@stavbyhorak.cz', phone: '603 222 333' },
    { id: 'ct3', name: 'Tesařství Dvořák', email: 'dvorak@tesarstvi.cz', phone: '604 333 444' },
    { id: 'ct4', name: 'Okna Procházka', email: 'prochazka@okna.cz', phone: '605 444 555' },
    { id: 'ct5', name: 'Elektro Krejčí', email: 'krejci@elektro.cz', phone: '606 555 666' },
    { id: 'ct6', name: 'Instalace Blažek', email: 'blazek@instalace.cz', phone: '607 666 777' },
    { id: 'ct7', name: 'Fasády Mrázek', email: 'mrazek@fasady.cz', phone: '608 777 888' },
    { id: 'ct8', name: 'Obklady Šimánek', email: 'simanek@obklady.cz', phone: '609 888 999' },
  ],
  tasks: [
    { id: 't1', name: 'Příprava staveniště + oplocení', projectId: 'p1', craftId: 'cr1', contractorId: 'ct1', plannedStart: '2026-03-02', plannedEnd: '2026-03-06', plannedDuration: 5, status: 'completed' as const, isCritical: false, predecessors: [] },
    { id: 't2', name: 'Výkop základů', projectId: 'p1', craftId: 'cr1', contractorId: 'ct1', plannedStart: '2026-03-09', plannedEnd: '2026-03-20', plannedDuration: 12, status: 'completed' as const, isCritical: true, predecessors: [{ taskId: 't1', type: 'FS' as const, lag: 0 }] },
    { id: 't3', name: 'Základová deska – bednění a betonáž', projectId: 'p1', craftId: 'cr2', contractorId: 'ct2', plannedStart: '2026-03-23', plannedEnd: '2026-04-10', plannedDuration: 19, status: 'completed' as const, isCritical: true, predecessors: [{ taskId: 't2', type: 'FS' as const, lag: 0 }] },
    { id: 't4', name: 'Montáž dřevěné nosné konstrukce', projectId: 'p1', craftId: 'cr3', contractorId: 'ct3', plannedStart: '2026-04-14', plannedEnd: '2026-05-08', plannedDuration: 25, status: 'in_progress' as const, isCritical: true, predecessors: [{ taskId: 't3', type: 'FS' as const, lag: 0 }] },
    { id: 't5', name: 'Střecha – latě, záklop, folie', projectId: 'p1', craftId: 'cr4', contractorId: 'ct3', plannedStart: '2026-05-11', plannedEnd: '2026-05-29', plannedDuration: 19, status: 'not_started' as const, isCritical: true, predecessors: [{ taskId: 't4', type: 'FS' as const, lag: 0 }] },
    { id: 't6', name: 'Střešní krytina (tašky)', projectId: 'p1', craftId: 'cr4', contractorId: 'ct3', plannedStart: '2026-06-01', plannedEnd: '2026-06-13', plannedDuration: 13, status: 'not_started' as const, isCritical: false, predecessors: [{ taskId: 't5', type: 'FS' as const, lag: 0 }] },
    { id: 't7', name: 'Montáž oken a vstupních dveří', projectId: 'p1', craftId: 'cr5', contractorId: 'ct4', plannedStart: '2026-06-15', plannedEnd: '2026-06-26', plannedDuration: 12, status: 'not_started' as const, isCritical: true, predecessors: [{ taskId: 't5', type: 'FS' as const, lag: 2 }] },
    { id: 't8', name: 'Hrubé rozvody elektro', projectId: 'p1', craftId: 'cr6', contractorId: 'ct5', plannedStart: '2026-06-29', plannedEnd: '2026-07-17', plannedDuration: 19, status: 'not_started' as const, isCritical: false, predecessors: [{ taskId: 't7', type: 'FS' as const, lag: 0 }] },
    { id: 't9', name: 'Hrubé rozvody voda, topení, kanalizace', projectId: 'p1', craftId: 'cr7', contractorId: 'ct6', plannedStart: '2026-06-29', plannedEnd: '2026-07-24', plannedDuration: 26, status: 'not_started' as const, isCritical: true, predecessors: [{ taskId: 't7', type: 'FS' as const, lag: 0 }] },
    { id: 't10', name: 'Fasáda – zateplení a omítka', projectId: 'p1', craftId: 'cr8', contractorId: 'ct7', plannedStart: '2026-07-27', plannedEnd: '2026-08-28', plannedDuration: 33, status: 'not_started' as const, isCritical: false, predecessors: [{ taskId: 't7', type: 'FS' as const, lag: 5 }] },
    { id: 't11', name: 'Vnitřní omítky', projectId: 'p1', craftId: 'cr10', contractorId: 'ct2', plannedStart: '2026-07-27', plannedEnd: '2026-08-14', plannedDuration: 19, status: 'not_started' as const, isCritical: true, predecessors: [{ taskId: 't9', type: 'FS' as const, lag: 0 }] },
    { id: 't12', name: 'Obklady a dlažby (koupelny, WC)', projectId: 'p1', craftId: 'cr9', contractorId: 'ct8', plannedStart: '2026-08-17', plannedEnd: '2026-09-04', plannedDuration: 19, status: 'not_started' as const, isCritical: false, predecessors: [{ taskId: 't11', type: 'FS' as const, lag: 0 }] },
    { id: 't13', name: 'Finální elektro a svítidla', projectId: 'p1', craftId: 'cr6', contractorId: 'ct5', plannedStart: '2026-09-07', plannedEnd: '2026-09-18', plannedDuration: 12, status: 'not_started' as const, isCritical: false, predecessors: [{ taskId: 't12', type: 'FS' as const, lag: 0 }] },
    { id: 't14', name: 'Malby a nátěry', projectId: 'p1', craftId: 'cr10', contractorId: 'ct2', plannedStart: '2026-09-07', plannedEnd: '2026-09-25', plannedDuration: 19, status: 'not_started' as const, isCritical: true, predecessors: [{ taskId: 't12', type: 'FS' as const, lag: 0 }] },
    { id: 't15', name: 'Venkovní terénní úpravy + příjezd', projectId: 'p1', craftId: 'cr1', contractorId: 'ct1', plannedStart: '2026-09-28', plannedEnd: '2026-10-16', plannedDuration: 19, status: 'not_started' as const, isCritical: false, predecessors: [{ taskId: 't10', type: 'FS' as const, lag: 0 }] },
    { id: 't16', name: 'Kolaudační přejímka', projectId: 'p1', craftId: 'cr10', contractorId: 'ct2', plannedStart: '2026-11-02', plannedEnd: '2026-11-06', plannedDuration: 5, status: 'not_started' as const, isCritical: true, predecessors: [{ taskId: 't14', type: 'FS' as const, lag: 5 }, { taskId: 't13', type: 'FS' as const, lag: 5 }] },
  ],
  milestones: [
    { id: 'm1', name: 'Hrubá stavba hotova', projectId: 'p1', plannedDate: '2026-05-08', status: 'pending' as const, description: 'Dokončení dřevěné nosné konstrukce, stavba pod střechou' },
    { id: 'm2', name: 'Dům pod střechou', projectId: 'p1', plannedDate: '2026-06-13', status: 'pending' as const, description: 'Střecha dokončena, objekt chráněn před povětrností' },
    { id: 'm3', name: 'Okna a dveře osazena', projectId: 'p1', plannedDate: '2026-06-26', status: 'pending' as const, description: 'Objekt uzamykatelný, lze zahájit vnitřní práce' },
    { id: 'm4', name: 'Kolaudace', projectId: 'p1', plannedDate: '2026-11-06', status: 'pending' as const, description: 'Předání stavby investorovi, zápis do katastru' },
  ],
  risks: [
    { id: 'r1', name: 'Zdražení stavebního materiálu', projectId: 'p1', probability: 'medium' as const, impact: 'high' as const, status: 'open' as const, owner: 'Projektový manažer', mitigation: 'Zajistit fixní ceny u dodavatelů materiálu předem' },
    { id: 'r2', name: 'Nepříznivé počasí v zimním období', projectId: 'p1', probability: 'high' as const, impact: 'medium' as const, status: 'open' as const, owner: 'Stavbyvedoucí', mitigation: 'Plánovat kritické betonáže na jaro/léto, připravit zimní stan' },
    { id: 'r3', name: 'Nedostupnost subdodavatele', projectId: 'p1', probability: 'low' as const, impact: 'high' as const, status: 'open' as const, owner: 'Projektový manažer', mitigation: 'Mít záložního dodavatele pro každé kritické řemeslo' },
  ],
  taskOrder: ['t1','t2','t3','t4','t5','t6','t7','t8','t9','t10','t11','t12','t13','t14','t15','t16'],
};

export const defaultDiaryTemplates: DiaryTemplate[] = [
  { id: 'dt1',  text: 'Zdění nosných stěn' },
  { id: 'dt2',  text: 'Betonáž základové desky' },
  { id: 'dt3',  text: 'Montáž stropních panelů' },
  { id: 'dt4',  text: 'Kladení podlahové desky' },
  { id: 'dt5',  text: 'Zateplení fasády' },
  { id: 'dt6',  text: 'Elektroinstalace – rozvody' },
  { id: 'dt7',  text: 'Vodoinstalace – rozvody' },
  { id: 'dt8',  text: 'Klempířské práce' },
  { id: 'dt9',  text: 'Tesařské práce – krov' },
  { id: 'dt10', text: 'Pokládka střešní krytiny' },
  { id: 'dt11', text: 'Omítání vnitřních stěn' },
  { id: 'dt12', text: 'Pokládka dlažby' },
  { id: 'dt13', text: 'Montáž oken a dveří' },
  { id: 'dt14', text: 'Venkovní terénní úpravy' },
  { id: 'dt15', text: 'Přejímka staveniště' },
];

// =================== DEFAULT NOTIFICATION RULES ===================

const DEFAULT_CASCADE_INTRO = 'z důvodu posunu předcházejících prací došlo ke změně termínu zahájení Vašeho úkolu. Prosíme o potvrzení, že nový termín berete na vědomí a je pro Vás akceptovatelný.';
const DEFAULT_CASCADE_FOOTER = 'Tato zpráva byla automaticky odeslána systémem Plánování staveb. Tlačítko slouží k potvrzení přijetí informace, nevyžaduje přihlášení.';
const DEFAULT_REMINDER_INTRO = 'dovolujeme si Vám připomenout blížící se termín Vašeho úkolu. Ujistěte se prosím, že práce probíhají dle plánu a termín bude dodržen.';
const DEFAULT_REMINDER_FOOTER = 'Tato zpráva byla automaticky odeslána systémem Plánování staveb.';
const DEFAULT_EMAIL_NOTE = 'Pokud máte dotazy, odpovězte prosím na tento email nebo kontaktujte projektového manažera.';

export const defaultNotificationRules: NotificationRule[] = [
  {
    id: 'default-cascade',
    name: 'Posun termínu (kaskáda)',
    enabled: true,
    trigger: 'cascade',
    minShiftDays: 1,
    daysBeforeDeadline: 0,
    projectIds: [],
    emailSubject: 'Změna termínu: {{ukolNazev}} (nástup {{novyNastup}})',
    emailIntro: DEFAULT_CASCADE_INTRO,
    emailFooter: DEFAULT_CASCADE_FOOTER,
    emailNote: DEFAULT_EMAIL_NOTE,
    showConfirmButton: true,
    ccEmails: [],
    internalEmails: [],
    internalTaskIds: [],
  },
  {
    id: 'default-reminder',
    name: 'Připomínka 3 dny před termínem',
    enabled: false,
    trigger: 'deadline_reminder',
    minShiftDays: 0,
    daysBeforeDeadline: 3,
    projectIds: [],
    emailSubject: 'Připomínka: {{ukolNazev}} za {{dniDoKonce}} dní',
    emailIntro: DEFAULT_REMINDER_INTRO,
    emailFooter: DEFAULT_REMINDER_FOOTER,
    emailNote: DEFAULT_EMAIL_NOTE,
    showConfirmButton: false,
    ccEmails: [],
    internalEmails: [],
    internalTaskIds: [],
  },
];

// =================== DEPENDENCY CASCADE HELPERS ===================

function addDaysStr(dateStr: string, days: number): string {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

function diffDays(start: string, end: string): number {
  return Math.round(
    (new Date(end).getTime() - new Date(start).getTime()) / 86400000
  );
}

// Snap a date forward to the nearest Mon–Fri workday (no-op if already a workday).
function toWorkday(dateStr: string): string {
  const d = new Date(dateStr);
  while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
}

/**
 * Cascades date changes through the dependency chain (BFS).
 * When a task's dates change, all tasks that depend on it are recalculated,
 * and the propagation continues recursively.
 */
function cascadeTaskDates(changedId: string, taskList: Task[]): Task[] {
  const result = taskList.map((t) => ({ ...t }));
  const queue: string[] = [changedId];
  const visited = new Set<string>();

  while (queue.length > 0) {
    const id = queue.shift()!;
    if (visited.has(id)) continue;
    visited.add(id);

    const changedTask = result.find((t) => t.id === id);
    if (!changedTask) continue;

    for (const dep of result) {
      if (!dep.predecessors?.length) continue;
      const link = dep.predecessors.find((p) => p.taskId === id);
      if (!link) continue;

      const lag = link.lag ?? 0;
      const duration = Math.max(0, diffDays(dep.plannedStart, dep.plannedEnd));
      let newStart = dep.plannedStart;
      let newEnd = dep.plannedEnd;

      if (link.type === 'FS') {
        // Successor starts the day AFTER predecessor finishes (+ lag); never on the same day
        newStart = toWorkday(addDaysStr(changedTask.plannedEnd, lag + 1));
        newEnd = toWorkday(addDaysStr(newStart, duration));
      } else if (link.type === 'SS') {
        // Successor starts at the same time as predecessor + lag
        newStart = toWorkday(addDaysStr(changedTask.plannedStart, lag));
        newEnd = toWorkday(addDaysStr(newStart, duration));
      } else if (link.type === 'FF') {
        // Successor finishes at the same time as predecessor + lag
        newEnd = toWorkday(addDaysStr(changedTask.plannedEnd, lag));
        newStart = toWorkday(addDaysStr(newEnd, -duration));
      }

      if (newStart !== dep.plannedStart || newEnd !== dep.plannedEnd) {
        dep.plannedStart = newStart;
        dep.plannedEnd = newEnd;
        dep.plannedDuration = diffDays(newStart, newEnd);
        queue.push(dep.id);
      }
    }
  }

  return result;
}

// =================== DEFAULT ROLES ===================

const defaultRoles: Role[] = [
  { id: 'admin', label: 'Administrátor', color: 'bg-red-100 text-red-700', builtIn: true },
  { id: 'project_manager', label: 'Projektový manažer', color: 'bg-blue-100 text-blue-700', builtIn: true },
  { id: 'site_manager', label: 'Stavbyvedoucí', color: 'bg-orange-100 text-orange-700', builtIn: true },
  { id: 'viewer', label: 'Prohlížeč', color: 'bg-gray-100 text-gray-600', builtIn: true },
];


// =================== STORE ===================

interface AppState {
  // Data
  companies: Company[];
  users: User[];
  projects: Project[];
  tasks: Task[];
  crafts: Craft[];
  contractors: Contractor[];
  milestones: Milestone[];
  risks: Risk[];
  templates: Template[];
  taskLogs: TaskLog[];
  mobileReports: MobileReport[];
  conflicts: ConflictAlert[];
  phases: Phase[];
  objects: ProjectObject[];
  projectShares: ProjectShare[];
  projectCraftAssignments: ProjectCraftAssignment[];
  taskOrder: string[];
  roles: Role[];
  diaryEntries: DiaryEntry[];
  diaryTemplates: DiaryTemplate[];
  diaryCustomProjects: string[]; // manuálně zadané názvy projektů, jen pro deník

  // UI State
  currentProjectId: string | null;
  currentPage: string;
  // Actions
  setCurrentProjectId: (id: string | null) => void;
  setCurrentPage: (page: string) => void;
  setConflicts: (conflicts: ConflictAlert[]) => void;

  // Diary Actions
  addDiaryEntry: (entry: DiaryEntry) => void;
  updateDiaryEntry: (id: string, updates: Partial<DiaryEntry>) => void;
  deleteDiaryEntry: (id: string) => void;
  addDiaryTemplate: (template: DiaryTemplate) => void;
  addDiaryCustomProject: (name: string) => void;
  deleteDiaryTemplate: (id: string) => void;

  // Task Actions
  addTask: (task: Task) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;

  // Project Actions
  addProject: (project: Project) => void;
  updateProject: (id: string, updates: Partial<Project>) => void;
  deleteProject: (id: string) => void;

  // Milestone Actions
  addMilestone: (milestone: Milestone) => void;
  updateMilestone: (id: string, updates: Partial<Milestone>) => void;
  deleteMilestone: (id: string) => void;

  // Risk Actions
  addRisk: (risk: Risk) => void;
  updateRisk: (id: string, updates: Partial<Risk>) => void;
  deleteRisk: (id: string) => void;

  // Mobile Report Actions
  addMobileReport: (report: MobileReport) => void;
  updateMobileReport: (id: string, updates: Partial<MobileReport>) => void;

  // Template Actions
  addTemplate: (template: Template) => void;
  updateTemplate: (id: string, updates: Partial<Template>) => void;
  deleteTemplate: (id: string) => void;

  // Phase Actions
  addPhase: (phase: Phase) => void;
  updatePhase: (id: string, updates: Partial<Phase>) => void;
  deletePhase: (id: string) => void;

  // Object Actions
  addObject: (obj: ProjectObject) => void;
  updateObject: (id: string, updates: Partial<ProjectObject>) => void;
  deleteObject: (id: string) => void;

  // User Actions
  addUser: (user: User) => void;
  updateUser: (id: string, updates: Partial<User>) => void;
  deleteUser: (id: string) => void;

  // Role Actions
  addRole: (role: Role) => void;
  updateRole: (id: string, updates: Partial<Role>) => void;
  deleteRole: (id: string) => void;

  // Project Share Actions
  addProjectShare: (share: ProjectShare) => void;
  deleteProjectShare: (id: string) => void;

  // Project-Craft Assignment Actions
  setProjectCraftAssignment: (pa: ProjectCraftAssignment) => void;
  clearProjectCraftAssignment: (projectId: string, craftId: string) => void;

  // Task Order Actions
  setTaskOrder: (ids: string[]) => void;

  // Log Actions
  addLog: (log: TaskLog) => void;

  // Notification Actions
  notificationSettings: NotificationSettings[];   // kept for backward compat
  notificationRules: NotificationRule[];
  notificationRecords: NotificationRecord[];
  pendingNotifications: PendingNotification[];
  projectNotificationConfigs: ProjectNotificationConfig[];
  updateNotificationSettings: (projectId: string, enabled: boolean) => void;
  addNotificationRule: (rule: NotificationRule) => void;
  updateNotificationRule: (id: string, updates: Partial<NotificationRule>) => void;
  deleteNotificationRule: (id: string) => void;
  addNotificationRecord: (record: NotificationRecord) => void;
  updateNotificationRecord: (id: string, updates: Partial<NotificationRecord>) => void;
  clearPendingNotifications: () => void;
  appendPendingNotifications: (items: PendingNotification[]) => void;
  syncConfirmations: (confirmed: Record<string, string>) => void;
  setProjectNotificationConfig: (config: ProjectNotificationConfig) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      companies: [],
      users: [],
      projects: [],
      tasks: [],
      crafts: [],
      contractors: [],
      milestones: [],
      risks: [],
      templates: [],
      taskLogs: [],
      mobileReports: [],
      conflicts: [],
      phases: [],
      objects: [],
      projectShares: [],
      projectCraftAssignments: [],
      taskOrder: [],
      roles: defaultRoles,
      notificationSettings: [{ projectId: '*', enabled: true }],
      notificationRules: defaultNotificationRules,
      notificationRecords: [],
      pendingNotifications: [],
      projectNotificationConfigs: [],

      diaryEntries: [],
      diaryTemplates: defaultDiaryTemplates,
      diaryCustomProjects: [],

      currentProjectId: null,
      currentPage: 'dashboard',

      setCurrentProjectId: (id) => set({ currentProjectId: id }),
      setCurrentPage: (page) => set({ currentPage: page }),
      setConflicts: (conflicts) => set({ conflicts }),

      addDiaryEntry: (entry) => set((s) => ({ diaryEntries: [...s.diaryEntries, entry] })),
      updateDiaryEntry: (id, updates) => set((s) => ({ diaryEntries: s.diaryEntries.map(e => e.id === id ? { ...e, ...updates } : e) })),
      deleteDiaryEntry: (id) => set((s) => ({ diaryEntries: s.diaryEntries.filter(e => e.id !== id) })),
      addDiaryTemplate: (tpl) => set((s) => ({ diaryTemplates: [...s.diaryTemplates, tpl] })),
      addDiaryCustomProject: (name) => set((s) => ({
        diaryCustomProjects: s.diaryCustomProjects.includes(name) ? s.diaryCustomProjects : [...s.diaryCustomProjects, name],
      })),
      deleteDiaryTemplate: (id) => set((s) => ({ diaryTemplates: s.diaryTemplates.filter(t => t.id !== id) })),

      addTask: (task) =>
        set((state) => {
          // When adding a task with predecessors, cascade dates immediately
          const newList = [...state.tasks, task];
          const newOrder = [...state.taskOrder, task.id];
          if (task.predecessors?.length) {
            return { tasks: cascadeTaskDates(task.id, newList), taskOrder: newOrder };
          }
          return { tasks: newList, taskOrder: newOrder };
        }),
      updateTask: (id, updates) =>
        set((state) => {
          const updatedList = state.tasks.map((t) =>
            t.id === id ? { ...t, ...updates } : t
          );
          // Cascade only when dates actually changed
          const datesChanged =
            updates.plannedEnd !== undefined ||
            updates.plannedStart !== undefined ||
            updates.predecessors !== undefined;
          if (datesChanged) {
            const cascaded = cascadeTaskDates(id, updatedList);

            // Active cascade rules (with project + minShift filtering)
            const cascadeRules = (state.notificationRules ?? defaultNotificationRules).filter(
              r => r.enabled && r.trigger === 'cascade'
            );

            const pending: PendingNotification[] = [];
            for (const newTask of cascaded) {
              if (newTask.id === id) continue;
              const oldTask = state.tasks.find(t => t.id === newTask.id);
              if (!oldTask) continue;
              if (newTask.plannedStart !== oldTask.plannedStart) {
                const oldD = new Date(oldTask.plannedStart).getTime();
                const newD = new Date(newTask.plannedStart).getTime();
                const shiftDays = Math.round((newD - oldD) / 86400000);

                // Check project-level notification config
                const projConfig = (state.projectNotificationConfigs ?? []).find(
                  c => c.projectId === newTask.projectId
                );
                if (projConfig && !projConfig.enabled) continue;

                // Find the first matching rule (also filtered by per-project rule selection)
                const matchingRule = cascadeRules.find(r => {
                  const projectOk = r.projectIds.length === 0 || r.projectIds.includes(newTask.projectId);
                  const ruleAllowedForProject =
                    !projConfig ||
                    projConfig.enabledRuleIds.length === 0 ||
                    projConfig.enabledRuleIds.includes(r.id);
                  const criticalOk = !r.criticalOnly || newTask.isCritical;
                  return projectOk && ruleAllowedForProject && criticalOk && Math.abs(shiftDays) >= r.minShiftDays;
                });
                if (!matchingRule) continue;

                pending.push({
                  taskId: newTask.id,
                  oldStart: oldTask.plannedStart,
                  newStart: newTask.plannedStart,
                  oldEnd: oldTask.plannedEnd,
                  newEnd: newTask.plannedEnd,
                  shiftDays,
                  ruleId: matchingRule.id,
                  notificationType: 'cascade',
                });
              }
            }

            return {
              tasks: cascaded,
              pendingNotifications: pending.length > 0 ? pending : state.pendingNotifications,
            };
          }
          return { tasks: updatedList };
        }),
      deleteTask: (id) => set((state) => ({
        tasks: state.tasks.filter((t) => t.id !== id),
        taskOrder: state.taskOrder.filter(tid => tid !== id),
      })),
      setTaskOrder: (ids) => set({ taskOrder: ids }),

      addProject: (project) => set((state) => ({ projects: [...state.projects, project] })),
      updateProject: (id, updates) =>
        set((state) => ({
          projects: state.projects.map((p) => (p.id === id ? { ...p, ...updates } : p)),
        })),
      deleteProject: (id) => set((state) => ({ projects: state.projects.filter((p) => p.id !== id) })),

      addMilestone: (milestone) => set((state) => ({ milestones: [...state.milestones, milestone] })),
      updateMilestone: (id, updates) =>
        set((state) => ({
          milestones: state.milestones.map((m) => (m.id === id ? { ...m, ...updates } : m)),
        })),
      deleteMilestone: (id) => set((state) => ({ milestones: state.milestones.filter((m) => m.id !== id) })),

      addRisk: (risk) => set((state) => ({ risks: [...state.risks, risk] })),
      updateRisk: (id, updates) =>
        set((state) => ({
          risks: state.risks.map((r) => (r.id === id ? { ...r, ...updates } : r)),
        })),
      deleteRisk: (id) => set((state) => ({ risks: state.risks.filter((r) => r.id !== id) })),

      addMobileReport: (report) =>
        set((state) => ({ mobileReports: [...state.mobileReports, report] })),
      updateMobileReport: (id, updates) =>
        set((state) => ({ mobileReports: state.mobileReports.map((r) => r.id === id ? { ...r, ...updates } : r) })),

      addTemplate: (template) => set((state) => ({ templates: [...state.templates, template] })),
      updateTemplate: (id, updates) =>
        set((state) => ({
          templates: state.templates.map((t) => (t.id === id ? { ...t, ...updates } : t)),
        })),
      deleteTemplate: (id) => set((state) => ({ templates: state.templates.filter((t) => t.id !== id) })),

      addPhase: (phase) => set((state) => ({ phases: [...state.phases, phase] })),
      updatePhase: (id, updates) =>
        set((state) => ({
          phases: state.phases.map((p) => (p.id === id ? { ...p, ...updates } : p)),
        })),
      deletePhase: (id) => set((state) => ({ phases: state.phases.filter((p) => p.id !== id) })),

      addObject: (obj) => set((state) => ({ objects: [...state.objects, obj] })),
      updateObject: (id, updates) =>
        set((state) => ({
          objects: state.objects.map((o) => (o.id === id ? { ...o, ...updates } : o)),
        })),
      deleteObject: (id) => set((state) => ({ objects: state.objects.filter((o) => o.id !== id) })),

      addUser: (user) => set((state) => ({ users: [...state.users, user] })),
      updateUser: (id, updates) =>
        set((state) => ({ users: state.users.map((u) => (u.id === id ? { ...u, ...updates } : u)) })),
      deleteUser: (id) => set((state) => ({ users: state.users.filter((u) => u.id !== id) })),

      addProjectShare: (share) => set((state) => ({ projectShares: [...state.projectShares, share] })),
      deleteProjectShare: (id) => set((state) => ({ projectShares: state.projectShares.filter((s) => s.id !== id) })),

      setProjectCraftAssignment: (pa) => set((state) => {
        const filtered = state.projectCraftAssignments.filter(
          a => !(a.projectId === pa.projectId && a.craftId === pa.craftId)
        );
        return { projectCraftAssignments: pa.contractorId ? [...filtered, pa] : filtered };
      }),
      clearProjectCraftAssignment: (projectId, craftId) => set((state) => ({
        projectCraftAssignments: state.projectCraftAssignments.filter(
          a => !(a.projectId === projectId && a.craftId === craftId)
        ),
      })),

      addRole: (role) => set((state) => ({ roles: [...state.roles, role] })),
      updateRole: (id, updates) =>
        set((state) => ({ roles: state.roles.map((r) => (r.id === id ? { ...r, ...updates } : r)) })),
      deleteRole: (id) => set((state) => ({ roles: state.roles.filter((r) => r.id !== id) })),

      addLog: (log) => set((state) => ({ taskLogs: [...state.taskLogs, log] })),

      // Notification actions
      updateNotificationSettings: (projectId, enabled) =>
        set((state) => {
          const existing = state.notificationSettings.find(s => s.projectId === projectId);
          if (existing) {
            return {
              notificationSettings: state.notificationSettings.map(s =>
                s.projectId === projectId ? { ...s, enabled } : s
              ),
            };
          }
          return { notificationSettings: [...state.notificationSettings, { projectId, enabled }] };
        }),

      addNotificationRule: (rule) =>
        set((state) => ({ notificationRules: [...(state.notificationRules ?? []), rule] })),
      updateNotificationRule: (id, updates) =>
        set((state) => ({
          notificationRules: (state.notificationRules ?? []).map(r => r.id === id ? { ...r, ...updates } : r),
        })),
      deleteNotificationRule: (id) =>
        set((state) => ({ notificationRules: (state.notificationRules ?? []).filter(r => r.id !== id) })),

      addNotificationRecord: (record) =>
        set((state) => ({ notificationRecords: [record, ...state.notificationRecords] })),
      updateNotificationRecord: (id, updates) =>
        set((state) => ({
          notificationRecords: state.notificationRecords.map(r => r.id === id ? { ...r, ...updates } : r),
        })),
      clearPendingNotifications: () => set({ pendingNotifications: [] }),
      appendPendingNotifications: (items) =>
        set((state) => ({ pendingNotifications: [...state.pendingNotifications, ...items] })),
      syncConfirmations: (confirmed) =>
        set((state) => ({
          notificationRecords: state.notificationRecords.map(r => {
            const confirmedAt = confirmed[r.token];
            if (confirmedAt && r.status !== 'confirmed') {
              return { ...r, status: 'confirmed' as const, confirmedAt };
            }
            return r;
          }),
        })),

      setProjectNotificationConfig: (config) =>
        set((state) => {
          const existing = (state.projectNotificationConfigs ?? []).find(
            c => c.projectId === config.projectId
          );
          if (existing) {
            return {
              projectNotificationConfigs: (state.projectNotificationConfigs ?? []).map(c =>
                c.projectId === config.projectId ? { ...c, ...config } : c
              ),
            };
          }
          return {
            projectNotificationConfigs: [...(state.projectNotificationConfigs ?? []), config],
          };
        }),
    }),
    { name: 'construction-planner-store' }
  )
);
