import { useState } from 'react';
import { ConcertPlan } from '../types';
import { allTotals, fmtMoney, planTotals, firstShowDate } from '../lib/calculations';
import { Plus, Ticket, Plane, BedDouble, MapPin, ChevronRight, Trash2 } from './FlatIcons';

interface Props {
  plans: ConcertPlan[];
  onEdit: (p: ConcertPlan) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
}

export default function PlanList({ plans, onEdit, onNew, onDelete }: Props) {
  const [sort, setSort] = useState<'latest' | 'total' | 'city'>('latest');
  const totals = allTotals(plans);
  const sorted = [...plans].sort((a, b) => {
    if (sort === 'total') return planTotals(b).total - planTotals(a).total;
    if (sort === 'city') return a.city.localeCompare(b.city, 'zh-CN');
    const ad = firstShowDate(a);
    const bd = firstShowDate(b);
    if (ad && bd) return bd.localeCompare(ad);
    if (ad) return -1;
    if (bd) return 1;
    return b.createdAt - a.createdAt;
  });

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="eyebrow">TOUR ARCHIVE</div>
          <h1 className="page-title">行程档案</h1>
        </div>
        <button className="primary-btn" onClick={onNew}><Plus size={17} /> 新建行程</button>
      </div>

      <div className="summary-strip">
        <div className="summary-main">
          <div className="summary-label">累计总开销</div>
          <div className="summary-value">{fmtMoney(totals.total)}</div>
        </div>
        <div className="summary-item"><span className="dot ticket" />门票 <b>{fmtMoney(totals.ticket)}</b></div>
        <div className="summary-item"><span className="dot flight" />交通 <b>{fmtMoney(totals.flight)}</b></div>
        <div className="summary-item"><span className="dot hotel" />住宿 <b>{fmtMoney(totals.hotel)}</b></div>
        <div className="summary-item"><span className="dot other" />其他 <b>{fmtMoney(totals.other)}</b></div>
      </div>

      <div className="list-toolbar">
        <span>{plans.length} 站行程</span>
        <div className="sort-group">
          排序：
          {([['latest', '最近'], ['total', '开销'], ['city', '城市']] as const).map(([k, label]) => (
            <button key={k} className={sort === k ? 'active' : ''} onClick={() => setSort(k)}>{label}</button>
          ))}
        </div>
      </div>

      {sorted.length === 0 ? (
        <div className="empty-state">
          <div className="orbit-mark big"><span /></div>
          <h2>还没有行程</h2>
          <p>点右上角「新建行程」开始记录，或在「数据」页导入你之前的 JSON 备份。</p>
          <button className="primary-btn" onClick={onNew}><Plus size={17} /> 新建第一站</button>
        </div>
      ) : (
        <div className="plan-grid">
          {sorted.map((p) => {
            const t = planTotals(p);
            return (
              <div className="plan-card" key={p.id} onClick={() => onEdit(p)}>
                <div className="plan-card-top">
                  <div className="plan-city"><MapPin size={15} /> {p.city || '未标注城市'}</div>
                  <button className="card-del" title="删除" onClick={(e) => { e.stopPropagation(); if (confirm(`删除「${p.concertName}」这一站？`)) onDelete(p.id); }}>
                    <Trash2 size={15} />
                  </button>
                </div>
                <div className="plan-name">{p.concertName || '未命名行程'}</div>
                <div className="plan-meta">
                  <span><Ticket size={13} /> {p.tickets.length}</span>
                  <span><Plane size={13} /> {p.departureFlights.length + p.returnFlights.length}</span>
                  <span><BedDouble size={13} /> {p.hotels.length}</span>
                </div>
                <div className="booking-status" title="三个圆点依次为门票、交通、住宿：全部预订则点亮">
                  <span className="booking-status-label">BOOKING STATUS</span>
                  <div className="status-lights">
                    <i className={`status-light${p.tickets.length > 0 && p.tickets.every((x) => x.status === 'Booked') ? ' on' : ''}`} />
                    <i className={`status-light${(p.departureFlights.length + p.returnFlights.length) > 0 && [...p.departureFlights, ...p.returnFlights].every((x) => x.status === 'Booked') ? ' on' : ''}`} />
                    <i className={`status-light${p.hotels.length > 0 && p.hotels.every((x) => x.status === 'Booked') ? ' on' : ''}`} />
                  </div>
                </div>
                <div className="plan-card-bottom">
                  <div className="plan-total">{fmtMoney(t.total)}</div>
                  <div className="mini-bar">
                    <i style={{ width: `${t.total ? (t.ticket / t.total) * 100 : 0}%`, background: 'var(--c-ticket)' }} />
                    <i style={{ width: `${t.total ? (t.flight / t.total) * 100 : 0}%`, background: 'var(--c-flight)' }} />
                    <i style={{ width: `${t.total ? (t.hotel / t.total) * 100 : 0}%`, background: 'var(--c-hotel)' }} />
                    <i style={{ width: `${t.total ? (t.other / t.total) * 100 : 0}%`, background: 'var(--c-other)' }} />
                  </div>
                  <ChevronRight size={18} className="card-chevron" />
                </div>
              </div>
            );
          })}
          <button className="plan-card add-card" onClick={onNew}>
            <Plus size={26} />
            <span>新建行程</span>
          </button>
        </div>
      )}
    </div>
  );
}
