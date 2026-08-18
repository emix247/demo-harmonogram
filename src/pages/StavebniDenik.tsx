import { useState, useRef, useEffect } from 'react';
import { useAppStore } from '../store/appStore';
import {
  Plus, ChevronLeft, Printer, Pencil, Trash2, Cloud, Loader2,
  Users, FileText, AlertTriangle, ImagePlus, X, Camera, BookOpen,
  CalendarDays, MapPin, CheckCircle2,
} from 'lucide-react';
import type { DiaryEntry, DiaryWorkerRow, DiaryTemplate } from '../types';
import { fetchWeatherByPsc, weatherEmoji } from '../utils/weatherApi';
import { printDiaryEntry } from '../utils/diaryPdf';

const API_BASE = import.meta.env.VITE_API_BASE ?? '';

function uid() { return Math.random().toString(36).slice(2, 10); }

function compressImage(file: File, maxDim = 1200, quality = 0.78): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      let w = img.width, h = img.height;
      if (w > maxDim || h > maxDim) {
        if (w > h) { h = Math.round(h * maxDim / w); w = maxDim; }
        else { w = Math.round(w * maxDim / h); h = maxDim; }
      }
      const canvas = document.createElement('canvas');
      canvas.width = w; canvas.height = h;
      canvas.getContext('2d')!.drawImage(img, 0, 0, w, h);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = reject;
    img.src = url;
  });
}

type View = 'list' | 'form' | 'detail';

// ─── Entry card ──────────────────────────────────────────────────────────────
function EntryCard({ entry, onEdit, onDelete, onView }: {
  entry: DiaryEntry;
  onEdit: () => void;
  onDelete: () => void;
  onView: () => void;
}) {
  const [y, m, d] = entry.date.split('-');
  const totalWorkers = entry.workers.reduce((s, r) => s + r.count, 0);

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow cursor-pointer" onClick={onView}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="text-sm font-bold text-gray-800">{d}. {m}. {y}</span>
            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{entry.projectName}</span>
          </div>
          {entry.weather && (
            <div className="text-xs text-gray-500 mb-2">
              {weatherEmoji(entry.weather.code)} {entry.weather.condition} · {entry.weather.tempMin}°/{entry.weather.tempMax}° C
            </div>
          )}
          <p className="text-xs text-gray-600 line-clamp-2">{entry.workDescription || <span className="text-gray-300">Bez popisu</span>}</p>
        </div>
        <div className="flex flex-col items-end gap-1 shrink-0">
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <Users size={12} /> {totalWorkers} osob
          </div>
          {entry.photos.length > 0 && (
            <div className="flex items-center gap-1 text-xs text-gray-400">
              <Camera size={12} /> {entry.photos.length}
            </div>
          )}
        </div>
      </div>
      <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100">
        <button onClick={e => { e.stopPropagation(); onEdit(); }} className="flex items-center gap-1 text-xs text-gray-500 hover:text-blue-600 transition-colors">
          <Pencil size={13} /> Upravit
        </button>
        <button onClick={e => { e.stopPropagation(); printDiaryEntry(entry); }} className="flex items-center gap-1 text-xs text-gray-500 hover:text-green-600 transition-colors">
          <Printer size={13} /> PDF
        </button>
        <button onClick={e => { e.stopPropagation(); onDelete(); }} className="flex items-center gap-1 text-xs text-red-400 hover:text-red-600 transition-colors ml-auto">
          <Trash2 size={13} /> Smazat
        </button>
      </div>
    </div>
  );
}

// ─── Entry detail view ────────────────────────────────────────────────────────
function EntryDetail({ entry, onBack, onEdit }: { entry: DiaryEntry; onBack: () => void; onEdit: () => void }) {
  const [y, m, d] = entry.date.split('-');
  const totalWorkers = entry.workers.reduce((s, r) => s + r.count, 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
          <ChevronLeft size={16} /> Zpět
        </button>
        <div className="flex gap-2 ml-auto">
          <button onClick={onEdit} className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50">
            <Pencil size={14} /> Upravit
          </button>
          <button onClick={() => printDiaryEntry(entry)} className="flex items-center gap-1.5 px-3 py-1.5 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700">
            <Printer size={14} /> Tisknout / PDF
          </button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-5">
        <div className="flex items-start justify-between border-b border-gray-100 pb-4">
          <div>
            <h2 className="text-xl font-bold text-gray-800">{d}. {m}. {y}</h2>
            <p className="text-sm text-gray-500 mt-0.5">{entry.projectName}{entry.location && ` · ${entry.location}`}</p>
          </div>
          {entry.weather && (
            <div className="text-right">
              <div className="text-2xl">{weatherEmoji(entry.weather.code)}</div>
              <div className="text-sm font-medium text-gray-700">{entry.weather.condition}</div>
              <div className="text-xs text-gray-500">{entry.weather.tempMin}° / {entry.weather.tempMax}° C · {entry.weather.windSpeed} km/h</div>
            </div>
          )}
        </div>

        <div>
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Pracovníci · {totalWorkers} celkem</h3>
          <div className="flex flex-wrap gap-2">
            {entry.workers.map(r => (
              <div key={r.id} className="flex items-center gap-1.5 bg-blue-50 text-blue-700 text-xs px-2.5 py-1 rounded-full">
                <Users size={11} /> {r.name || 'Parta'}: <strong>{r.count}</strong>
              </div>
            ))}
            {entry.workers.length === 0 && <span className="text-xs text-gray-400">Nezadáno</span>}
          </div>
        </div>

        <div>
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Průběh prací</h3>
          <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">{entry.workDescription || <span className="text-gray-300">—</span>}</p>
        </div>

        {entry.materials && (
          <div>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Materiál a dodávky</h3>
            <p className="text-sm text-gray-700 whitespace-pre-wrap">{entry.materials}</p>
          </div>
        )}

        {entry.problems && (
          <div>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2 flex items-center gap-1">
              <AlertTriangle size={12} className="text-orange-400" /> Problémy a poznámky
            </h3>
            <p className="text-sm text-orange-700 bg-orange-50 rounded-lg p-3 whitespace-pre-wrap">{entry.problems}</p>
          </div>
        )}

        {entry.photos.length > 0 && (
          <div>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Fotodokumentace ({entry.photos.length})</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {entry.photos.map((p, i) => (
                <div key={i}>
                  <img src={p.url} alt={p.caption} className="w-full h-28 object-cover rounded-lg border border-gray-200 cursor-pointer" onClick={() => window.open(p.url, '_blank')} />
                  {p.caption && <p className="text-xs text-gray-500 mt-1">{p.caption}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="border-t border-gray-100 pt-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-400">Stavbyvedoucí</p>
            <p className="text-sm font-semibold text-gray-700">{entry.supervisorName || '—'}</p>
          </div>
          <CheckCircle2 size={20} className="text-green-400" />
        </div>
      </div>
    </div>
  );
}

// ─── Entry form ───────────────────────────────────────────────────────────────
type PhotoEntry = { file?: File; preview: string; uploading?: boolean; url?: string; caption: string; error?: boolean };

function EntryForm({ initial, onSave, onCancel }: {
  initial?: DiaryEntry;
  onSave: (entry: DiaryEntry) => void;
  onCancel: () => void;
}) {
  const { projects, contractors, diaryTemplates, diaryCustomProjects, addDiaryTemplate, deleteDiaryTemplate, addDiaryCustomProject } = useAppStore();
  const today = new Date().toISOString().split('T')[0];

  const [date, setDate] = useState(initial?.date ?? today);
  // '' = manual entry, any other value = project id
  const [projectId, setProjectId] = useState(initial?.projectId ?? '');
  const [projectName, setProjectName] = useState(initial?.projectName ?? '');

  // When projects load from Neon after mount and we have an initial projectId, resolve the name
  useEffect(() => {
    if (initial?.projectId && projects.length > 0) {
      const p = projects.find(x => x.id === initial.projectId);
      if (p) setProjectName(p.name);
    }
  }, [projects]);
  const [location, setLocation] = useState(initial?.location ?? '');
  const [weather, setWeather] = useState(initial?.weather);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState('');
  const [workers, setWorkers] = useState<DiaryWorkerRow[]>(initial?.workers ?? []);
  const [workDesc, setWorkDesc] = useState(initial?.workDescription ?? '');
  const [materials, setMaterials] = useState(initial?.materials ?? '');
  const [problems, setProblems] = useState(initial?.problems ?? '');
  const [photos, setPhotos] = useState<PhotoEntry[]>(
    initial?.photos.map(p => ({ preview: p.url, url: p.url, caption: p.caption })) ?? []
  );
  const SUPERVISORS = ['Petr Polák', 'Lukáš Grof', 'Bronislav Grof'];
  const initSupervisor = initial?.supervisorName ?? '';
  const [supervisorSel, setSupervisorSel] = useState(
    SUPERVISORS.includes(initSupervisor) ? initSupervisor : (initSupervisor ? '__other__' : '')
  );
  const [supervisorCustom, setSupervisorCustom] = useState(
    SUPERVISORS.includes(initSupervisor) || !initSupervisor ? '' : initSupervisor
  );
  const supervisorName = supervisorSel === '__other__' ? supervisorCustom : supervisorSel;
  const [newTplText, setNewTplText] = useState('');
  const photoRef = useRef<HTMLInputElement>(null);

  const selectedProject = projectId && !projectId.startsWith('custom:') ? projects.find(p => p.id === projectId) : undefined;

  // Auto-fill location from project PSČ
  const handleProjectChange = (id: string) => {
    setProjectId(id);
    if (id.startsWith('custom:')) {
      // Vlastní projekt deníku — jen nastavit název, žádné PSČ
      setProjectName(id.slice(7));
      return;
    }
    const p = projects.find(x => x.id === id);
    if (p) {
      setProjectName(p.name);
      if (p.address) {
        const pscMatch = p.address.match(/\d{3}\s?\d{2}/);
        if (pscMatch) setLocation(pscMatch[0]);
      }
    }
  };

  const loadWeather = async () => {
    if (!location.trim()) { setWeatherError('Zadejte PSČ'); return; }
    setWeatherLoading(true); setWeatherError('');
    try {
      const w = await fetchWeatherByPsc(location.trim(), date);
      setWeather(w);
    } catch {
      setWeatherError('Nepodařilo se načíst počasí. Zkontrolujte PSČ.');
    } finally {
      setWeatherLoading(false);
    }
  };

  const addWorker = () => setWorkers(w => [...w, { id: uid(), name: '', count: 1 }]);
  const updateWorker = (id: string, field: keyof DiaryWorkerRow, val: string | number) =>
    setWorkers(ws => ws.map(w => w.id === id ? { ...w, [field]: val } : w));
  const removeWorker = (id: string) => setWorkers(ws => ws.filter(w => w.id !== id));

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    e.target.value = '';

    const newEntries: PhotoEntry[] = files.map(f => ({ file: f, preview: URL.createObjectURL(f), caption: '', uploading: true }));
    setPhotos(prev => [...prev, ...newEntries]);

    for (let i = 0; i < files.length; i++) {
      try {
        const b64 = await compressImage(files[i]);
        const res = await fetch(`${API_BASE}/api/photos`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: uid(), data: b64.split(',')[1], mimeType: 'image/jpeg' }),
        });
        const { url } = await res.json();
        setPhotos(prev => {
          const idx = prev.findIndex(p => p.file === files[i]);
          if (idx === -1) return prev;
          const copy = [...prev];
          copy[idx] = { ...copy[idx], uploading: false, url };
          return copy;
        });
      } catch {
        setPhotos(prev => {
          const idx = prev.findIndex(p => p.file === files[i]);
          if (idx === -1) return prev;
          const copy = [...prev]; copy[idx] = { ...copy[idx], uploading: false, error: true };
          return copy;
        });
      }
    }
  };

  const insertTemplate = (text: string) =>
    setWorkDesc(d => d ? d + '\n' + text : text);

  const handleSave = () => {
    const isCustom = projectId.startsWith('custom:');
    const resolvedName = selectedProject ? selectedProject.name : (isCustom ? projectId.slice(7) : projectName);
    const resolvedId = selectedProject ? selectedProject.id : undefined;
    // Uložit manuální název do diaryCustomProjects pro příště
    if (!resolvedId && resolvedName.trim()) {
      addDiaryCustomProject(resolvedName.trim());
    }
    const entry: DiaryEntry = {
      id: initial?.id ?? uid(),
      date,
      projectId: resolvedId,
      projectName: resolvedName || 'Bez projektu',
      location,
      weather,
      workers: workers.filter(w => w.name || w.count),
      workDescription: workDesc,
      materials,
      problems,
      photos: photos.filter(p => p.url).map(p => ({ url: p.url!, caption: p.caption })),
      supervisorName,
      createdAt: initial?.createdAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    onSave(entry);
  };

  return (
    <div className="space-y-4 pb-10">
      <div className="flex items-center gap-3">
        <button onClick={onCancel} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
          <ChevronLeft size={16} /> Zpět
        </button>
        <h2 className="text-lg font-bold text-gray-800">{initial ? 'Upravit záznam' : 'Nový záznam'}</h2>
        <button onClick={handleSave} className="ml-auto flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">
          <CheckCircle2 size={16} /> Uložit
        </button>
      </div>

      {/* Základní info */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-3">
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide flex items-center gap-1.5"><CalendarDays size={13} /> Základní informace</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Datum</label>
            <input type="date" value={date} onChange={e => setDate(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-400" />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Projekt</label>
            <select
              value={projectId}
              onChange={e => handleProjectChange(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-400"
            >
              <option value="">— Zadat ručně —</option>
              {projects.length > 0 && (
                <optgroup label="Projekty harmonogramu">
                  {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </optgroup>
              )}
              {diaryCustomProjects.length > 0 && (
                <optgroup label="Vlastní projekty deníku">
                  {diaryCustomProjects.map(name => (
                    <option key={`custom:${name}`} value={`custom:${name}`}>{name}</option>
                  ))}
                </optgroup>
              )}
            </select>
            {projectId === '' && (
              <input type="text" value={projectName} onChange={e => setProjectName(e.target.value)}
                placeholder="Název projektu / stavby"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-400 mt-2" />
            )}
          </div>
        </div>
      </div>

      {/* Počasí */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-3">
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide flex items-center gap-1.5"><Cloud size={13} /> Počasí</h3>
        <div className="flex gap-2">
          <div className="flex-1 flex items-center gap-1.5 border border-gray-200 rounded-lg px-3 py-2">
            <MapPin size={13} className="text-gray-400 shrink-0" />
            <input type="text" value={location} onChange={e => setLocation(e.target.value)}
              placeholder="PSČ (např. 695 01)" className="flex-1 text-sm outline-none" />
          </div>
          <button onClick={loadWeather} disabled={weatherLoading}
            className="flex items-center gap-1.5 px-3 py-2 bg-blue-50 text-blue-600 border border-blue-200 rounded-lg text-sm font-medium hover:bg-blue-100 disabled:opacity-50">
            {weatherLoading ? <Loader2 size={14} className="animate-spin" /> : <Cloud size={14} />}
            Načíst
          </button>
        </div>
        {weatherError && <p className="text-xs text-red-500">{weatherError}</p>}
        {weather && (
          <div className="flex items-center gap-3 bg-blue-50 rounded-lg p-3">
            <span className="text-2xl">{weatherEmoji(weather.code)}</span>
            <div>
              <div className="text-sm font-semibold text-gray-700">{weather.condition}</div>
              <div className="text-xs text-gray-500">
                {weather.tempMin}° / {weather.tempMax}° C · 💨 {weather.windSpeed} km/h · 🌧 {weather.precipitation} mm
              </div>
            </div>
            <button onClick={() => setWeather(undefined)} className="ml-auto text-gray-300 hover:text-gray-500"><X size={16} /></button>
          </div>
        )}
      </div>

      {/* Pracovníci */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-3">
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide flex items-center gap-1.5"><Users size={13} /> Pracovníci</h3>

        {/* Výběr ze zhotovitelů */}
        {contractors.length > 0 && (
          <div>
            <p className="text-xs text-gray-500 mb-1.5 font-medium">Vybrat ze zhotovitelů:</p>
            <div className="flex flex-wrap gap-1.5">
              {contractors.map(c => {
                const alreadyAdded = workers.some(w => w.name === c.name);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      if (alreadyAdded) return;
                      setWorkers(ws => [...ws.filter(w => w.name !== ''), { id: uid(), name: c.name, count: 1 }]);
                    }}
                    className={`text-xs px-3 py-1 rounded-full border transition-colors ${
                      alreadyAdded
                        ? 'bg-blue-100 text-blue-700 border-blue-300 cursor-default'
                        : 'bg-gray-50 hover:bg-blue-50 text-gray-600 hover:text-blue-600 border-gray-200 hover:border-blue-300'
                    }`}
                  >
                    {alreadyAdded ? '✓ ' : '+ '}{c.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Řádky pracovníků */}
        {workers.length > 0 && (
          <div className="space-y-2 pt-1">
            {workers.map(w => (
              <div key={w.id} className="flex items-center gap-2">
                <input type="text" value={w.name} onChange={e => updateWorker(w.id, 'name', e.target.value)}
                  placeholder="Parta / zhotovitel (manuální)"
                  className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-400" />
                <div className="flex items-center gap-0 border border-gray-200 rounded-lg overflow-hidden shrink-0">
                  <button type="button" onClick={() => updateWorker(w.id, 'count', Math.max(0, w.count - 1))} className="px-2.5 py-2 hover:bg-gray-50 text-gray-500 text-base leading-none">−</button>
                  <span className="w-8 text-center text-sm font-semibold">{w.count}</span>
                  <button type="button" onClick={() => updateWorker(w.id, 'count', w.count + 1)} className="px-2.5 py-2 hover:bg-gray-50 text-gray-500 text-base leading-none">+</button>
                </div>
                <button type="button" onClick={() => removeWorker(w.id)} className="text-gray-300 hover:text-red-400 shrink-0"><X size={16} /></button>
              </div>
            ))}
          </div>
        )}

        <button type="button" onClick={addWorker} className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700">
          <Plus size={14} /> Přidat řádek ručně
        </button>
      </div>

      {/* Průběh prací */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-3">
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide flex items-center gap-1.5"><FileText size={13} /> Průběh prací</h3>
        {/* Templates */}
        <div>
          <p className="text-xs text-gray-400 mb-1.5">Šablony (kliknutím vložit):</p>
          <div className="flex flex-wrap gap-1">
            {diaryTemplates.map((t: DiaryTemplate) => (
              <div key={t.id} className="group flex items-center gap-0.5">
                <button onClick={() => insertTemplate(t.text)}
                  className="text-xs bg-blue-50 hover:bg-blue-100 text-blue-600 px-2 py-0.5 rounded-l-full rounded-r-sm transition-colors">
                  {t.text}
                </button>
                <button onClick={() => deleteDiaryTemplate(t.id)}
                  className="text-xs bg-blue-50 hover:bg-red-100 text-gray-400 hover:text-red-500 px-1 py-0.5 rounded-r-full opacity-0 group-hover:opacity-100 transition-all">
                  ×
                </button>
              </div>
            ))}
          </div>
          <div className="flex gap-1 mt-2">
            <input type="text" value={newTplText} onChange={e => setNewTplText(e.target.value)}
              placeholder="Nová šablona..."
              onKeyDown={e => { if (e.key === 'Enter' && newTplText.trim()) { addDiaryTemplate({ id: uid(), text: newTplText.trim() }); setNewTplText(''); } }}
              className="flex-1 border border-dashed border-gray-300 rounded-lg px-2 py-1 text-xs outline-none focus:border-blue-400" />
            <button onClick={() => { if (newTplText.trim()) { addDiaryTemplate({ id: uid(), text: newTplText.trim() }); setNewTplText(''); } }}
              className="px-2 py-1 text-xs border border-dashed border-blue-300 text-blue-500 rounded-lg hover:bg-blue-50">
              + Přidat
            </button>
          </div>
        </div>
        <textarea value={workDesc} onChange={e => setWorkDesc(e.target.value)}
          placeholder="Popište průběh dnešních prací..."
          rows={5}
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-400 resize-y" />
      </div>

      {/* Materiál */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-2">
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Materiál a dodávky (volitelné)</h3>
        <textarea value={materials} onChange={e => setMaterials(e.target.value)}
          placeholder="Dovezený materiál, stroje, dodávky..."
          rows={2}
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-400 resize-y" />
      </div>

      {/* Problémy */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-2">
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide flex items-center gap-1.5">
          <AlertTriangle size={13} className="text-orange-400" /> Problémy a poznámky (volitelné)
        </h3>
        <textarea value={problems} onChange={e => setProblems(e.target.value)}
          placeholder="Problémy, odchylky od plánu, poznámky..."
          rows={2}
          className="w-full border border-orange-100 rounded-lg px-3 py-2 text-sm outline-none focus:border-orange-300 resize-y" />
      </div>

      {/* Fotografie */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-3">
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide flex items-center gap-1.5"><Camera size={13} /> Fotodokumentace</h3>
        <input ref={photoRef} type="file" accept="image/*" multiple capture="environment" onChange={handlePhotoSelect} className="hidden" />
        <button onClick={() => photoRef.current?.click()}
          className="flex items-center gap-2 px-3 py-2 border border-dashed border-gray-300 rounded-lg text-sm text-gray-500 hover:border-blue-400 hover:text-blue-500 transition-colors w-full justify-center">
          <ImagePlus size={16} /> <Camera size={16} /> Pořídit / vybrat fotografie
        </button>
        {photos.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {photos.map((p, i) => (
              <div key={i} className="relative group">
                <img src={p.preview} alt="" className="w-full h-24 object-cover rounded-lg border border-gray-200" />
                {p.uploading && (
                  <div className="absolute inset-0 bg-black/40 rounded-lg flex items-center justify-center">
                    <Loader2 size={18} className="text-white animate-spin" />
                  </div>
                )}
                {p.error && <div className="absolute inset-0 bg-red-500/40 rounded-lg flex items-center justify-center text-white text-xs">Chyba</div>}
                <button onClick={() => setPhotos(ps => ps.filter((_, j) => j !== i))}
                  className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  <X size={12} />
                </button>
                <input type="text" value={p.caption} onChange={e => setPhotos(ps => ps.map((x, j) => j === i ? { ...x, caption: e.target.value } : x))}
                  placeholder="Popis..." className="w-full text-xs border border-gray-200 rounded px-1.5 py-0.5 mt-1 outline-none" />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Podpis */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-2">
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Podpis stavbyvedoucího</h3>
        <select
          value={supervisorSel}
          onChange={e => setSupervisorSel(e.target.value)}
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-400"
        >
          <option value="">— Vybrat stavbyvedoucího —</option>
          {SUPERVISORS.map(n => <option key={n} value={n}>{n}</option>)}
          <option value="__other__">Jiné…</option>
        </select>
        {supervisorSel === '__other__' && (
          <input type="text" value={supervisorCustom} onChange={e => setSupervisorCustom(e.target.value)}
            placeholder="Zadejte jméno"
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-400 mt-1" />
        )}
      </div>

      <button onClick={handleSave}
        className="w-full py-3 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700">
        <CheckCircle2 size={16} className="inline mr-2" /> Uložit záznam
      </button>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────
export default function StavebniDenik() {
  const { diaryEntries, addDiaryEntry, updateDiaryEntry, deleteDiaryEntry, projects } = useAppStore();
  const [view, setView] = useState<View>('list');
  const [editEntry, setEditEntry] = useState<DiaryEntry | null>(null);
  const [detailEntry, setDetailEntry] = useState<DiaryEntry | null>(null);
  const [filterProject, setFilterProject] = useState('all');
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const today = new Date().toISOString().split('T')[0];
  const thisMonth = today.slice(0, 7);

  const filtered = [...diaryEntries]
    .filter(e => filterProject === 'all' || e.projectId === filterProject || e.projectName === filterProject)
    .sort((a, b) => b.date.localeCompare(a.date));

  const thisMonthCount = diaryEntries.filter(e => e.date.startsWith(thisMonth)).length;
  const projectsWithEntries = [...new Set(diaryEntries.map(e => e.projectName))].length;

  const handleSave = (entry: DiaryEntry) => {
    if (editEntry) {
      updateDiaryEntry(entry.id, entry);
    } else {
      addDiaryEntry(entry);
    }
    setView('list');
    setEditEntry(null);
  };

  if (view === 'form') {
    return (
      <EntryForm
        initial={editEntry ?? undefined}
        onSave={handleSave}
        onCancel={() => { setView('list'); setEditEntry(null); }}
      />
    );
  }

  if (view === 'detail' && detailEntry) {
    return (
      <EntryDetail
        entry={detailEntry}
        onBack={() => { setView('list'); setDetailEntry(null); }}
        onEdit={() => { setEditEntry(detailEntry); setView('form'); setDetailEntry(null); }}
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BookOpen size={22} className="text-blue-600" />
          <h1 className="text-xl font-bold text-gray-800">Stavební deník</h1>
        </div>
        <button
          onClick={() => { setEditEntry(null); setView('form'); }}
          className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
        >
          <Plus size={16} /> Nový záznam
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Celkem zápisů', value: diaryEntries.length, color: 'bg-blue-50 text-blue-700' },
          { label: 'Tento měsíc', value: thisMonthCount, color: 'bg-green-50 text-green-700' },
          { label: 'Projekty', value: projectsWithEntries, color: 'bg-purple-50 text-purple-700' },
        ].map(s => (
          <div key={s.label} className={`${s.color} rounded-xl p-3 text-center`}>
            <div className="text-xl font-bold">{s.value}</div>
            <div className="text-xs opacity-70 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filter */}
      {diaryEntries.length > 0 && (
        <div className="flex items-center gap-2">
          <select value={filterProject} onChange={e => setFilterProject(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none">
            <option value="all">Všechny projekty</option>
            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            {[...new Set(diaryEntries.filter(e => !e.projectId).map(e => e.projectName))].map(n => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
          <span className="text-xs text-gray-400">{filtered.length} zápisů</span>
        </div>
      )}

      {/* Entries */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-dashed border-gray-200 rounded-xl p-10 text-center">
          <BookOpen size={36} className="text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400 font-medium">Žádné záznamy</p>
          <p className="text-xs text-gray-300 mt-1">Klikněte na „Nový záznam" a vytvořte první zápis</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(entry => (
            <EntryCard
              key={entry.id}
              entry={entry}
              onView={() => { setDetailEntry(entry); setView('detail'); }}
              onEdit={() => { setEditEntry(entry); setView('form'); }}
              onDelete={() => setConfirmDelete(entry.id)}
            />
          ))}
        </div>
      )}

      {/* Delete confirm */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-5 max-w-xs w-full shadow-xl">
            <h3 className="font-bold text-gray-800 mb-2">Smazat záznam?</h3>
            <p className="text-sm text-gray-500 mb-4">Tuto akci nelze vrátit zpět.</p>
            <div className="flex gap-2">
              <button onClick={() => setConfirmDelete(null)} className="flex-1 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50">Zrušit</button>
              <button onClick={() => { deleteDiaryEntry(confirmDelete); setConfirmDelete(null); }}
                className="flex-1 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700">Smazat</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
