import { BookOpen, GanttChartSquare, CheckSquare, Building2, Flag, AlertTriangle, BarChart3, Smartphone, DollarSign, BookMarked, Bell, FileStack } from 'lucide-react';

const sections = [
  {
    icon: <GanttChartSquare size={20} />,
    title: 'Harmonogram práce (Gantt)',
    content: [
      'Hlavní pohled na průběh projektu. Každý úkol je reprezentován pruhem v čase.',
      'Přetažením pravého okraje pruhu změníte délku úkolu — závislé úkoly se automaticky posunou (kaskáda).',
      'Úkoly lze propojit závislostí FS (konec→start), SS (start→start) nebo FF (konec→konec). Klikněte na úkol → záložka Závislosti.',
      'Barevné pruhy: zelená = probíhá dle plánu, oranžová = zpoždění, modrá = dokončeno.',
    ],
  },
  {
    icon: <CheckSquare size={20} />,
    title: 'Úkoly',
    content: [
      'Seznam všech úkolů aktuálního projektu. Filtrovat podle stavu, fáze nebo zhotovitele.',
      'Každý úkol má: název, termín, zhotovitele (řemeslo), stav a volitelné předchůdce.',
      'Stav úkolu: Plánováno → Probíhá → Dokončeno. Změna stavu se zapíše do Historie.',
      'Úkoly označené jako kritické jsou zvýrazněny červeně — jsou na kritické cestě projektu.',
    ],
  },
  {
    icon: <Building2 size={20} />,
    title: 'Zhotovitelé',
    content: [
      'Evidence řemesel (zedník, elektrikář, tesař…) a konkrétních firem/subdodavatelů.',
      'Každé řemeslo lze přiřadit k dodavateli s kontaktním emailem.',
      'Email slouží pro automatické notifikace při posunu termínů — nastavení v Notifikacích.',
    ],
  },
  {
    icon: <Flag size={20} />,
    title: 'Milníky',
    content: [
      'Klíčové termíny projektu (předání, kolaudace, kontrolní dny).',
      'Milník bez splněného stavu se zobrazí červeně pokud je po termínu.',
      'Viditelné i v Gantt pohledu jako svislá čára s diamantem.',
    ],
  },
  {
    icon: <AlertTriangle size={20} />,
    title: 'Řízení rizik',
    content: [
      'Evidence potenciálních rizik s pravděpodobností a dopadem.',
      'Matice rizik (2×2) vizualizuje kde v kvadrantu rizika leží.',
      'Každé riziko má přiřazeného vlastníka a plán mitigace.',
    ],
  },
  {
    icon: <Bell size={20} />,
    title: 'Notifikace',
    content: [
      'Při posunu termínu úkolu systém automaticky navrhne email notifikaci subdodavateli.',
      'Notifikace je potřeba odeslat ručně — zobrazí se v sekci Notifikace k potvrzení.',
      'Pravidla notifikací (minimální posun, šablona emailu) lze upravit v Nastavení projektu.',
    ],
  },
  {
    icon: <Smartphone size={20} />,
    title: 'Mobilní hlášení',
    content: [
      'Zjednodušený formulář pro denní hlášení z terénu — stav prací, počasí, pracovníci.',
      'Hlášení se ukládají do Historie projektu.',
      'Optimalizováno pro telefon — lze použít i offline (data se synchronizují po připojení).',
    ],
  },
  {
    icon: <BookMarked size={20} />,
    title: 'Stavební deník',
    content: [
      'Formální záznam průběhu stavby podle zákona č. 183/2006 Sb.',
      'Každý záznam má datum, povětrnostní podmínky a popis provedených prací.',
      'Deník lze exportovat do PDF pro archivaci nebo předání investorovi.',
    ],
  },
  {
    icon: <DollarSign size={20} />,
    title: 'Cash Flow',
    content: [
      'Jednoduchý přehled plánovaných příjmů a výdajů projektu.',
      'Zadejte platby s datem, částkou a typem (příjem/výdaj).',
      'Graf zobrazuje kumulativní cash flow projektu v čase.',
    ],
  },
  {
    icon: <FileStack size={20} />,
    title: 'Šablony',
    content: [
      'Uložte sadu úkolů jako šablonu pro opakované typy projektů (RD, bytový dům, průmyslová hala).',
      'Při vytvoření projektu lze šablonu načíst a úkoly se automaticky přidají.',
      'Šablony lze sdílet mezi uživateli aplikace.',
    ],
  },
  {
    icon: <BarChart3 size={20} />,
    title: 'Přehledy & Reporty',
    content: [
      'Souhrnné reporty: plnění plánu, přehled zhotovitelů, analýza zpoždění.',
      'Export do PDF pro prezentaci investorovi nebo interní porady.',
      'Grafy: S-křivka průběhu, histogram zdrojů, matice rizik.',
    ],
  },
];

export default function Help() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: '#253631' }}>
          <BookOpen size={20} style={{ color: '#c79c50' }} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Nápověda</h1>
          <p className="text-sm text-gray-500">Harmonogram staveb · přehled funkcí</p>
        </div>
      </div>

      {/* Quick start */}
      <div className="rounded-xl p-5 border border-amber-200" style={{ backgroundColor: '#fffbf0' }}>
        <h2 className="font-semibold text-amber-900 mb-3">Rychlý start — demo data</h2>
        <ol className="space-y-1.5 text-sm text-amber-800 list-decimal list-inside">
          <li>V levém panelu klikněte na <strong>Projekty</strong> → vyberte „Rodinný dům Říčany"</li>
          <li>Otevřete <strong>Harmonogram práce</strong> — uvidíte Gantt diagram s úkoly</li>
          <li>Přetáhněte pruh úkolu doprava → závislé úkoly se automaticky posunou</li>
          <li>Přejděte na <strong>Úkoly</strong> → změňte stav úkolu na „Probíhá" nebo „Dokončeno"</li>
          <li>V <strong>Milnících</strong> uvidíte klíčové termíny projektu</li>
        </ol>
      </div>

      {/* Sections */}
      <div className="space-y-4">
        {sections.map((s) => (
          <div key={s.title} className="rounded-xl border border-gray-200 bg-white overflow-hidden">
            <div className="flex items-center gap-3 px-5 py-3.5 border-b border-gray-100" style={{ backgroundColor: '#f9fafb' }}>
              <span style={{ color: '#253631' }}>{s.icon}</span>
              <h3 className="font-semibold text-gray-800">{s.title}</h3>
            </div>
            <ul className="px-5 py-4 space-y-2">
              {s.content.map((line, i) => (
                <li key={i} className="text-sm text-gray-700 flex gap-2">
                  <span className="text-gray-300 mt-0.5 shrink-0">›</span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Login info */}
      <div className="rounded-xl border border-gray-200 bg-gray-50 p-5 text-sm text-gray-600">
        <p className="font-medium text-gray-700 mb-1">Přihlašovací údaje (demo)</p>
        <p>Jméno: <code className="bg-gray-200 px-1.5 py-0.5 rounded text-xs font-mono">demo</code> &nbsp; Heslo: <code className="bg-gray-200 px-1.5 py-0.5 rounded text-xs font-mono">demo123</code></p>
        <p className="mt-2 text-xs text-gray-400">Data se ukládají lokálně v prohlížeči (localStorage). Resetujte je v Nastavení → Záloha → Obnovit tovární nastavení.</p>
      </div>
    </div>
  );
}
