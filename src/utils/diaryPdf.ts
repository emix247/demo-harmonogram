import type { DiaryEntry } from '../types';
import { weatherEmoji } from './weatherApi';

function fmt(d: string) {
  if (!d) return '';
  const [y, m, day] = d.split('-');
  return `${day}. ${m}. ${y}`;
}

export function printDiaryEntry(entry: DiaryEntry): void {
  const w = window.open('', '_blank');
  if (!w) return;
  w.document.write(buildHtml(entry));
  w.document.close();
  w.focus();
  setTimeout(() => w.print(), 600);
}

function buildHtml(e: DiaryEntry): string {
  const totalWorkers = e.workers.reduce((s, r) => s + r.count, 0);
  const weatherBlock = e.weather
    ? `${weatherEmoji(e.weather.code)} ${e.weather.condition} &nbsp;|&nbsp; 🌡️ ${e.weather.tempMin}°/+${e.weather.tempMax}° C &nbsp;|&nbsp; 💨 ${e.weather.windSpeed} km/h &nbsp;|&nbsp; 🌧 ${e.weather.precipitation} mm`
    : '—';

  const workersRows = e.workers.length
    ? e.workers.map(r => `<tr><td>${r.name || '—'}</td><td style="text-align:center">${r.count}</td></tr>`).join('')
    : '<tr><td colspan="2" style="color:#999">Nezadáno</td></tr>';

  const photosBlock = e.photos.length
    ? `<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px">${e.photos.map(p => `<div><img src="${p.url}" style="width:180px;height:120px;object-fit:cover;border-radius:4px;border:1px solid #ddd"/>${p.caption ? `<p style="font-size:10px;margin:2px 0 0;color:#666">${p.caption}</p>` : ''}</div>`).join('')}</div>`
    : '<p style="color:#999;margin:4px 0">Žádné fotografie</p>';

  return `<!DOCTYPE html>
<html lang="cs">
<head>
<meta charset="UTF-8"/>
<title>Stavební deník – ${fmt(e.date)}</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: Arial, sans-serif; font-size: 12px; color: #222; padding: 24px; max-width: 800px; margin: 0 auto; }
  .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #c79c50; padding-bottom: 12px; margin-bottom: 16px; }
  .logo-text { font-size: 18px; font-weight: 900; letter-spacing: 2px; color: #c79c50; }
  .logo-sub { font-size: 9px; letter-spacing: 4px; color: #888; }
  .title { font-size: 14px; font-weight: bold; text-align: right; color: #333; }
  .title-date { font-size: 18px; font-weight: 900; color: #c79c50; }
  section { margin-bottom: 14px; }
  .section-title { font-size: 10px; font-weight: bold; letter-spacing: 1px; text-transform: uppercase; color: #888; border-bottom: 1px solid #eee; padding-bottom: 3px; margin-bottom: 8px; }
  .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .info-item label { font-size: 10px; color: #888; display: block; }
  .info-item span { font-size: 12px; font-weight: 600; }
  table { width: 100%; border-collapse: collapse; }
  th { background: #f5f5f5; font-size: 10px; padding: 5px 8px; text-align: left; border: 1px solid #ddd; }
  td { padding: 5px 8px; border: 1px solid #eee; font-size: 11px; }
  .weather-box { background: #f0f7ff; border: 1px solid #bdd; border-radius: 6px; padding: 8px 12px; font-size: 12px; }
  .description { background: #fafafa; border: 1px solid #eee; border-radius: 4px; padding: 10px; min-height: 60px; white-space: pre-wrap; line-height: 1.6; }
  .signature-line { border-top: 1px solid #333; width: 220px; margin-top: 32px; padding-top: 4px; font-size: 10px; color: #666; }
  @media print { body { padding: 12px; } }
</style>
</head>
<body>
<div class="header">
  <div>
    <div class="logo-text">TESGRUP</div>
    <div class="logo-sub">D E V E L O P M E N T</div>
  </div>
  <div class="title">
    Stavební deník<br/>
    <span class="title-date">${fmt(e.date)}</span>
  </div>
</div>

<section>
  <div class="section-title">Základní informace</div>
  <div class="info-grid">
    <div class="info-item"><label>Projekt</label><span>${e.projectName || '—'}</span></div>
    <div class="info-item"><label>Lokalita / PSČ</label><span>${e.location || '—'}</span></div>
  </div>
</section>

<section>
  <div class="section-title">Počasí</div>
  <div class="weather-box">${weatherBlock}</div>
</section>

<section>
  <div class="section-title">Pracovníci na stavbě (celkem: ${totalWorkers})</div>
  <table>
    <tr><th>Parta / Zhotovitel</th><th style="width:80px;text-align:center">Počet</th></tr>
    ${workersRows}
  </table>
</section>

<section>
  <div class="section-title">Průběh prací</div>
  <div class="description">${e.workDescription || '—'}</div>
</section>

${e.materials ? `
<section>
  <div class="section-title">Materiál a dodávky</div>
  <div class="description">${e.materials}</div>
</section>` : ''}

${e.problems ? `
<section>
  <div class="section-title">Problémy a poznámky</div>
  <div class="description">${e.problems}</div>
</section>` : ''}

<section>
  <div class="section-title">Fotodokumentace</div>
  ${photosBlock}
</section>

<div style="margin-top:32px;display:flex;justify-content:space-between;align-items:flex-end">
  <div>
    <div class="signature-line">${e.supervisorName || 'Stavbyvedoucí'}</div>
  </div>
  <div style="font-size:10px;color:#bbb;text-align:right">
    Vygenerováno: ${new Date().toLocaleDateString('cs-CZ')}<br/>
    Tesgrup Harmonogram
  </div>
</div>
</body>
</html>`;
}
