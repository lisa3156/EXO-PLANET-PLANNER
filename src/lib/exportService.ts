import * as XLSX from 'xlsx';
import { ConcertPlan } from '../types';
import { allTotals, byCity, fmtMoney, planTotals } from './calculations';

const today = () => new Date().toISOString().slice(0, 10);

/** 移动端优先的文件保存：分享 → 下载 → DataURL 三级降级。 */
export async function saveOrShareFile(
  blob: Blob,
  filename: string,
  mimeType: string,
  title: string
): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && (navigator as any).canShare) {
      const file = new File([blob], filename, { type: mimeType });
      if ((navigator as any).canShare({ files: [file] })) {
        await (navigator as any).share({ files: [file], title, text: `EXO PLANET 巡演账本文件：${filename}` });
        return true;
      }
    }
  } catch (err: any) {
    if (err.name === 'AbortError') return true;
  }
  try {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.style.display = 'none';
    if (/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)) link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    setTimeout(() => {
      if (document.body.contains(link)) document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }, 2500);
    return true;
  } catch (e) {
    console.error('下载失败', e);
    return false;
  }
}

export function exportJSON(plans: ConcertPlan[]) {
  if (!plans.length) return;
  const blob = new Blob([JSON.stringify(plans, null, 2)], { type: 'application/json;charset=utf-8' });
  saveOrShareFile(blob, `EXO-PLANET_Backup_${today()}.json`, 'application/json', 'EXO PLANET 账本备份 (JSON)');
}

export async function copyJSON(plans: ConcertPlan[]): Promise<boolean> {
  const text = JSON.stringify(plans, null, 2);
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  }
}

/** 多工作表 Excel：总览 + 门票 / 航班 / 酒店 / 其他明细，金额均为纯数字可排序。 */
export function exportExcel(plans: ConcertPlan[]) {
  if (!plans.length) return;
  const wb = XLSX.utils.book_new();

  const overview = plans.map((p) => {
    const t = planTotals(p);
    return {
      项目名称: p.concertName,
      城市: p.city,
      门票总额: t.ticket,
      交通总额: t.flight,
      住宿总额: t.hotel,
      其他开销: t.other,
      行程总预算: t.total,
      门票数: p.tickets.length,
      航班段数: p.departureFlights.length + p.returnFlights.length,
      住宿数: p.hotels.length,
      备注: p.remarks || '',
      创建时间: new Date(p.createdAt).toLocaleString('zh-CN'),
    };
  });

  const tickets: any[] = [];
  const flights: any[] = [];
  const hotels: any[] = [];
  const others: any[] = [];
  plans.forEach((p) => {
    p.tickets.forEach((t) =>
      tickets.push({
        项目名称: p.concertName,
        城市: p.city,
        日期: t.date,
        座位: t.seat || '',
        金额: t.price,
        状态: t.status === 'Booked' ? '已出票' : '待处理',
      })
    );
    [...p.departureFlights, ...p.returnFlights].forEach((f, i) =>
      flights.push({
        项目名称: p.concertName,
        城市: p.city,
        行程: i < p.departureFlights.length ? '去程' : '返程',
        航班号: f.flightNo,
        座位号: f.seatNumber || '',
        出发机场: f.depAirport,
        到达机场: f.arrAirport,
        起飞时间: f.depTime,
        到达时间: f.arrTime,
        金额: f.price,
        状态: f.status === 'Booked' ? '已出票' : '待处理',
      })
    );
    p.hotels.forEach((h) =>
      hotels.push({
        项目名称: p.concertName,
        城市: p.city,
        酒店名称: h.name,
        入住: h.checkIn,
        退房: h.checkOut,
        金额: h.price,
        状态: h.status === 'Booked' ? '已预订' : '待处理',
      })
    );
    if (p.otherExpenses) others.push({ 项目名称: p.concertName, 城市: p.city, 说明: '其他开销', 金额: p.otherExpenses });
  });

  const addSheet = (rows: any[], name: string, widths: number[]) => {
    const ws = XLSX.utils.json_to_sheet(rows.length ? rows : [{ 说明: '暂无数据' }]);
    ws['!cols'] = widths.map((w) => ({ wch: w }));
    XLSX.utils.book_append_sheet(wb, ws, name);
  };
  addSheet(overview, '总览', [26, 12, 12, 12, 12, 12, 14, 9, 10, 9, 24, 20]);
  addSheet(tickets, '门票明细', [26, 12, 14, 14, 10, 10]);
  addSheet(flights, '航班明细', [26, 12, 8, 12, 10, 12, 12, 18, 18, 10, 10]);
  addSheet(hotels, '住宿明细', [26, 12, 22, 14, 14, 10, 10]);
  addSheet(others, '其他开销', [26, 12, 16, 12]);

  try {
    const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([wbout], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    saveOrShareFile(blob, `EXO-PLANET_Report_${today()}.xlsx`, blob.type, 'EXO PLANET 巡演报表 (Excel)');
  } catch (e) {
    console.error('Excel 生成失败', e);
  }
}

const reportStyles = `
  *{box-sizing:border-box}body{margin:0;font-family:'Outfit','Noto Sans SC',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#16252a;background:#fff;padding:32px 36px;max-width:900px;margin:0 auto}
  h1{font-family:'Space Grotesk','Outfit','Noto Sans SC',sans-serif;font-size:26px;letter-spacing:1px;margin:0 0 4px;color:#123039;font-weight:600}
  .sub{color:#71868a;font-size:12px;margin-bottom:22px;letter-spacing:.5px}
  .kpis{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:20px}
  .kpi{flex:1;min-width:120px;background:#f4f7f6;border-left:3px solid #9aa9b0;padding:12px 14px;border-radius:6px}
  .kpi .l{font-size:11px;color:#71868a}.kpi .v{font-size:20px;font-weight:600;margin-top:3px;color:#123039}
  h2{font-size:15px;margin:22px 0 8px;color:#123039;border-bottom:1px solid #e3eaea;padding-bottom:6px}
  table{width:100%;border-collapse:collapse;font-size:12px;margin-bottom:14px}
  th,td{text-align:left;padding:7px 9px;border-bottom:1px solid #edf1f0}
  th{background:#f4f7f6;color:#43595d;font-weight:600}.r{text-align:right}
  .muted{color:#8a9b9e}.tag{font-size:10px;padding:2px 6px;border-radius:3px;background:#eef3f2;color:#43595d}
  .foot{margin-top:26px;font-size:10px;color:#9aa9ac;border-top:1px solid #e3eaea;padding-top:10px}
  @media print{body{padding:0}.no-print{display:none}@page{size:A4;margin:14mm}}
`;

function openPrintWindow(html: string) {
  const w = window.open('', '_blank');
  if (!w) {
    alert('请允许弹出窗口以查看报告');
    return;
  }
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>EXO PLANET 巡演账本 · 报告</title><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&family=Noto+Sans+SC:wght@300;400;500;600;700&display=swap" rel="stylesheet"><style>${reportStyles}</style></head><body>${html}<div class="foot">EXO PLANET 巡演账本 · 生成于 ${new Date().toLocaleString('zh-CN')}</div><div class="no-print" style="margin-top:18px;text-align:center"><button onclick="window.print()" style="padding:10px 22px;font-size:14px;background:#123039;color:#fff;border:0;border-radius:6px;cursor:pointer">打印 / 另存为 PDF</button></div></body></html>`);
  w.document.close();
}

/** 单站报告：某场行程的明细 + 分类占比。 */
export function reportSingle(plan: ConcertPlan) {
  const t = planTotals(plan);
  const rows = (label: string, items: { name: string; detail: string; amount: number; booked: boolean }[]) =>
    items.length
      ? `<h2>${label}</h2><table><thead><tr><th>项目</th><th>明细</th><th class="r">金额</th><th>状态</th></tr></thead><tbody>${items
          .map(
            (i) =>
              `<tr><td>${escapeHtml(i.name)}</td><td class="muted">${escapeHtml(i.detail)}</td><td class="r">${fmtMoney(i.amount)}</td><td><span class="tag">${i.booked ? '已落实' : '待处理'}</span></td></tr>`
          )
          .join('')}</tbody></table>`
      : '';
  const html = `
    <h1>${escapeHtml(plan.concertName || 'EXO PLANET 巡演')}</h1>
    <div class="sub">单站开销报告 · ${escapeHtml(plan.city || '未标注城市')} · 创建于 ${new Date(plan.createdAt).toLocaleDateString('zh-CN')}</div>
    <div class="kpis">
      <div class="kpi"><div class="l">行程总预算</div><div class="v">${fmtMoney(t.total)}</div></div>
      <div class="kpi"><div class="l">门票</div><div class="v">${fmtMoney(t.ticket)}</div></div>
      <div class="kpi"><div class="l">交通</div><div class="v">${fmtMoney(t.flight)}</div></div>
      <div class="kpi"><div class="l">住宿</div><div class="v">${fmtMoney(t.hotel)}</div></div>
      <div class="kpi"><div class="l">其他</div><div class="v">${fmtMoney(t.other)}</div></div>
    </div>
    ${rows(
      '门票明细',
      plan.tickets.map((x) => ({ name: x.date || '日期待定', detail: x.seat || '座位待定', amount: x.price, booked: x.status === 'Booked' }))
    )}
    ${rows(
      '航班明细',
      [...plan.departureFlights, ...plan.returnFlights].map((x) => ({ name: x.flightNo || '航班待定', detail: `${x.depAirport} → ${x.arrAirport} ${x.depTime}`, amount: x.price, booked: x.status === 'Booked' }))
    )}
    ${rows(
      '住宿明细',
      plan.hotels.map((x) => ({ name: x.name || '住宿待定', detail: `${x.checkIn} ~ ${x.checkOut}`, amount: x.price, booked: x.status === 'Booked' }))
    )}
    ${plan.otherExpenses ? rows('其他开销', [{ name: '其他开销', detail: '', amount: plan.otherExpenses, booked: true }]) : ''}
    ${plan.remarks ? `<h2>备注</h2><p>${escapeHtml(plan.remarks)}</p>` : ''}
  `;
  openPrintWindow(html);
}

/** 全域汇总报告：总览 KPI + 城市对比。 */
export function reportSummary(plans: ConcertPlan[]) {
  if (!plans.length) return;
  const t = allTotals(plans);
  const cities = byCity(plans);
  const max = Math.max(...cities.map((c) => c.total), 1);
  const html = `
    <h1>EXO PLANET 巡演账本</h1>
    <div class="sub">全域汇总报告 · 共 ${plans.length} 站 · 生成于 ${new Date().toLocaleDateString('zh-CN')}</div>
    <div class="kpis">
      <div class="kpi"><div class="l">累计总开销</div><div class="v">${fmtMoney(t.total)}</div></div>
      <div class="kpi"><div class="l">门票合计</div><div class="v">${fmtMoney(t.ticket)}</div></div>
      <div class="kpi"><div class="l">交通合计</div><div class="v">${fmtMoney(t.flight)}</div></div>
      <div class="kpi"><div class="l">住宿合计</div><div class="v">${fmtMoney(t.hotel)}</div></div>
      <div class="kpi"><div class="l">其他合计</div><div class="v">${fmtMoney(t.other)}</div></div>
    </div>
    <h2>各站开销</h2>
    <table><thead><tr><th>项目</th><th>城市</th><th class="r">门票</th><th class="r">交通</th><th class="r">住宿</th><th class="r">其他</th><th class="r">总计</th></tr></thead><tbody>
    ${plans
      .map((p) => {
        const x = planTotals(p);
        return `<tr><td>${escapeHtml(p.concertName)}</td><td>${escapeHtml(p.city)}</td><td class="r">${fmtMoney(x.ticket)}</td><td class="r">${fmtMoney(x.flight)}</td><td class="r">${fmtMoney(x.hotel)}</td><td class="r">${fmtMoney(x.other)}</td><td class="r"><b>${fmtMoney(x.total)}</b></td></tr>`;
      })
      .join('')}
    </tbody></table>
    <h2>城市对比</h2>
    <table><thead><tr><th>城市</th><th>站数</th><th style="width:55%">占比</th><th class="r">总开销</th></tr></thead><tbody>
    ${cities
      .map(
        (c) =>
          `<tr><td>${escapeHtml(c.city)}</td><td>${c.count}</td><td><div style="background:#eef3f2;border-radius:3px;height:10px"><div style="background:#8fbcd6;height:10px;border-radius:3px;width:${(c.total / max) * 100}%"></div></div></td><td class="r">${fmtMoney(c.total)}</td></tr>`
      )
      .join('')}
    </tbody></table>
  `;
  openPrintWindow(html);
}

function escapeHtml(s: string) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));
}
