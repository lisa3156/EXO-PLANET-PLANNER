import { useRef, useState } from 'react';
import { User } from '@supabase/supabase-js';
import { ConcertPlan, SyncStatus } from '../types';
import { handleImportFile } from '../lib/importService';
import { exportJSON, exportExcel, copyJSON, reportSingle, reportSummary } from '../lib/exportService';
import { Upload, Download, FileJson, FileSpreadsheet, FileText, Copy, Cloud, RefreshCw, Info } from './FlatIcons';

interface Props {
  plans: ConcertPlan[];
  user: User | null;
  syncStatus: SyncStatus;
  lastSynced: number | null;
  onImport: (plans: ConcertPlan[], mode: 'merge' | 'replace') => void;
  onToast: (m: string) => void;
  onSyncNow: () => void;
}

export default function DataPanel({ plans, user, syncStatus, lastSynced, onImport, onToast, onSyncNow }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<ConcertPlan[] | null>(null);
  const [selected, setSelected] = useState(plans[0]?.id || '');
  const effectiveSelected = plans.find((p) => p.id === selected) ? selected : plans[0]?.id || '';

  async function pickFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const data = await handleImportFile(file);
      if (data.length === 0) { onToast('未能从文件读出数据，请使用 JSON 备份'); return; }
      setPending(data);
      setSelected(data[0]?.concertName || '');
    } catch (err: any) {
      onToast('文件解析失败：' + (err?.message || '格式不正确'));
    } finally {
      e.target.value = '';
    }
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="eyebrow">DATA CENTER</div>
          <h1 className="page-title">数据中心</h1>
        </div>
      </div>

      <div className="data-banner">
        <div className={`data-banner-icon s-${syncStatus}`}><Cloud size={20} /></div>
        <div>
          <div className="data-banner-title">
            {user ? '云端同步已开启' : '当前为本地模式'}
          </div>
          <div className="data-banner-sub">
            {user
              ? `账号 ${user.email} · ${lastSynced ? `上次同步 ${new Date(lastSynced).toLocaleString('zh-CN')}` : '尚未同步'}。即使云端暂时不可用，本地数据也能正常使用。`
              : '数据只存在这台设备的浏览器里。登录后即可多设备自动同步，本地数据不会丢失。'}
          </div>
        </div>
        {user && <button className="ghost-btn" onClick={onSyncNow}><RefreshCw size={14} /> 立即同步</button>}
      </div>

      {pending && (
        <div className="import-preview">
          <div className="import-preview-head">
            <div><b>读到 {pending.length} 站行程</b><span className="muted"> · 确认后导入</span></div>
            <button className="icon-btn" onClick={() => setPending(null)}>×</button>
          </div>
          <div className="import-list">
            {pending.map((p, i) => (
              <label key={i} className={selected === p.concertName ? 'checked' : ''}>
                <input type="radio" name="preview" checked={selected === p.concertName} onChange={() => setSelected(p.concertName)} />
                <span>{p.concertName || '未命名'}</span><span className="muted">{p.city || '—'}</span>
              </label>
            ))}
          </div>
          <div className="import-actions">
            <button className="ghost-btn" onClick={() => setPending(null)}>取消</button>
            <button className="ghost-btn" onClick={() => { onImport(pending, 'merge'); setPending(null); }}>合并导入</button>
            <button className="primary-btn" onClick={() => { onImport(pending, 'replace'); setPending(null); }}>覆盖导入</button>
          </div>
          <div className="import-tip"><Info size={13} /> 合并会保留现有行程并加入新数据；覆盖会用文件内容替换当前全部行程。</div>
        </div>
      )}

      <div className="data-section">
        <h2 className="section-heading">导入</h2>
        <div className="data-cards">
          <button className="data-card" onClick={() => fileRef.current?.click()}>
            <div className="data-card-icon"><Upload size={20} /></div>
            <div className="data-card-title">导入 JSON 备份</div>
            <div className="data-card-desc">读取之前导出的备份文件，字段完整兼容旧站数据，导入即可接着用。</div>
            <div className="data-card-cta">选择文件 <Upload size={13} /></div>
          </button>
          <input ref={fileRef} type="file" accept=".json,application/json" hidden onChange={pickFile} />
          <div className="data-card muted-card">
            <div className="data-card-icon"><FileJson size={20} /></div>
            <div className="data-card-title">支持的数据</div>
            <div className="data-card-desc">旧站 EXhOrizon 备份 JSON，或本站导出的 JSON。门票、航班、酒店、开销、备注字段全部保留。</div>
          </div>
        </div>
      </div>

      <div className="data-section">
        <h2 className="section-heading">导出备份</h2>
        <div className="data-cards">
          <button className="data-card" onClick={() => { exportJSON(plans); onToast('JSON 备份已导出'); }}>
            <div className="data-card-icon gold"><FileJson size={20} /></div>
            <div className="data-card-title">JSON 全量备份</div>
            <div className="data-card-desc">完整原始数据，换设备或迁移时导入即可原样恢复。</div>
            <div className="data-card-cta">导出 JSON <Download size={13} /></div>
          </button>
          <button className="data-card" onClick={() => { exportExcel(plans); onToast('Excel 报表已导出'); }}>
            <div className="data-card-icon green"><FileSpreadsheet size={20} /></div>
            <div className="data-card-title">Excel 明细报表</div>
            <div className="data-card-desc">总览、门票、航班、酒店、其他共 5 张工作表，金额为纯数字可排序。</div>
            <div className="data-card-cta">导出 Excel <Download size={13} /></div>
          </button>
          <button className="data-card" onClick={async () => { const ok = await copyJSON(plans); onToast(ok ? '已复制到剪贴板' : '复制失败'); }}>
            <div className="data-card-icon blue"><Copy size={20} /></div>
            <div className="data-card-title">复制到剪贴板</div>
            <div className="data-card-desc">手机上最省事的备份方式，复制后粘贴到备忘录或微信收藏即可。</div>
            <div className="data-card-cta">复制 JSON <Copy size={13} /></div>
          </button>
        </div>
      </div>

      <div className="data-section">
        <h2 className="section-heading">报告</h2>
        <div className="data-cards">
          <div className="data-card">
            <div className="data-card-icon rose"><FileText size={20} /></div>
            <div className="data-card-title">单站报告</div>
            <div className="data-card-desc">某一站的完整明细与分类，排版适合存档或发给同行。</div>
            {plans.length > 0 ? (
              <div className="report-inline">
                <select value={effectiveSelected} onChange={(e) => setSelected(e.target.value)} aria-label="选择行程">
                  {plans.map((p) => <option key={p.id} value={p.id}>{p.concertName} · {p.city}</option>)}
                </select>
                <button className="ghost-btn" onClick={() => {
                  const p = plans.find((x) => x.id === effectiveSelected);
                  if (p) reportSingle(p);
                }}><FileText size={14} /> 生成</button>
              </div>
            ) : (
              <div className="data-card-cta">生成报告 <FileText size={13} /></div>
            )}
          </div>
          <button className="data-card" onClick={() => { reportSummary(plans); onToast('汇总报告已在新窗口打开'); }}>
            <div className="data-card-icon"><FileText size={20} /></div>
            <div className="data-card-title">全域汇总报告</div>
            <div className="data-card-desc">所有行程的图表与排行，一页式 A4 排版，可另存为 PDF。</div>
            <div className="data-card-cta">生成报告 <FileText size={13} /></div>
          </button>
        </div>
      </div>
    </div>
  );
}
