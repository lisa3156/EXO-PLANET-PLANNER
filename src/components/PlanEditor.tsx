import { useEffect, useRef, useState } from 'react';
import { ConcertPlan, BookingStatus, FlightSegment, HotelItem, TicketItem, uid } from '../types';
import { planTotals, fmtMoney } from '../lib/calculations';
import { X, Plus, Trash2, Wallet } from './FlatIcons';

interface Props {
  initial: ConcertPlan | null;
  plans: ConcertPlan[];
  onSave: (p: ConcertPlan) => void;
  onClose: () => void;
}

const emptyPlan = (): ConcertPlan => ({
  id: uid(),
  concertName: 'EXO PLANET #6',
  city: '',
  tickets: [],
  departureFlights: [],
  returnFlights: [],
  hotels: [],
  otherExpenses: 0,
  flightStatus: 'Pending',
  hotelStatus: 'Pending',
  remarks: '',
  createdAt: Date.now(),
});

const DRAFT_KEY = 'exoplanet_editor_draft';

export default function PlanEditor({ initial, plans, onSave, onClose }: Props) {
  const [plan, setPlan] = useState<ConcertPlan>(() => {
    if (initial) return structuredClone(initial);
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) return { ...emptyPlan(), ...JSON.parse(raw) };
    } catch { /* ignore */ }
    return emptyPlan();
  });
  const [showRestore] = useState(() => !initial && !!localStorage.getItem(DRAFT_KEY));
  const [dismissRestore, setDismissRestore] = useState(false);

  // 草稿保护：编辑过程自动存本地，误关可恢复
  useEffect(() => {
    if (initial) return;
    const t = window.setTimeout(() => {
      try { localStorage.setItem(DRAFT_KEY, JSON.stringify(plan)); } catch { /* ignore */ }
    }, 400);
    return () => window.clearTimeout(t);
  }, [plan, initial]);

  // 历史候选：从已有行程里提取
  const history = {
    city: [...new Set(plans.map((p) => p.city).filter(Boolean))],
    airport: [...new Set(plans.flatMap((p) => [...p.departureFlights, ...p.returnFlights]).flatMap((f) => [f.depAirport, f.arrAirport]).filter(Boolean))],
    flightNo: [...new Set(plans.flatMap((p) => [...p.departureFlights, ...p.returnFlights]).map((f) => f.flightNo).filter(Boolean))],
    hotel: [...new Set(plans.flatMap((p) => p.hotels).map((h) => h.name).filter(Boolean))],
  };

  const patch = (p: Partial<ConcertPlan>) => setPlan((cur) => ({ ...cur, ...p }));
  const totals = planTotals(plan);

  // 回车连贯录入：按 DOM 顺序跳到下一个可录入框，最后一个自动新增同类条目
  useEffect(() => {
    const onKey = (ev: Event) => {
      const e = ev as KeyboardEvent;
      if (e.key !== 'Enter' || e.shiftKey) return;
      const el = (e.target as HTMLElement) as HTMLInputElement;
      if (!el.matches?.('.editor input, .editor select')) return;
      e.preventDefault();
      const fields = [...document.querySelectorAll<HTMLElement>('.editor input, .editor select')]
        .filter((x) => x.offsetParent !== null);
      const idx = fields.indexOf(el);
      if (idx >= 0 && idx < fields.length - 1) fields[idx + 1].focus();
    };
    const node = document.querySelector('.editor');
    node?.addEventListener('keydown', onKey);
    return () => node?.removeEventListener('keydown', onKey);
  }, [plan]);

  function submit() {
    if (!plan.concertName.trim()) { alert('请填写项目名称'); return; }
    const final = { ...plan, concertName: plan.concertName.trim(), city: plan.city.trim() };
    if (!initial) localStorage.removeItem(DRAFT_KEY);
    onSave(final);
  }

  return (
    <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="editor">
        <div className="editor-head">
          <div>
            <div className="eyebrow">{initial ? 'EDIT PLAN' : 'NEW PLAN'}</div>
            <h2>{initial ? '编辑行程' : '新建行程'}</h2>
          </div>
          <button className="icon-btn" onClick={onClose}><X size={20} /></button>
        </div>

        {showRestore && !dismissRestore && (
          <div className="draft-note">
            已恢复上次未完成的草稿。
            <button onClick={() => { localStorage.removeItem(DRAFT_KEY); setPlan(emptyPlan()); setDismissRestore(true); }}>放弃草稿</button>
            <button onClick={() => setDismissRestore(true)}>继续编辑</button>
          </div>
        )}

        <div className="editor-body">
          <section className="form-section">
            <h3>基本信息</h3>
            <div className="form-grid">
              <label className="field"><span>项目名称</span>
                <input value={plan.concertName} onChange={(e) => patch({ concertName: e.target.value })} placeholder="EXO PLANET #6" data-enter />
              </label>
              <label className="field"><span>城市</span>
                <input list="hist-city" value={plan.city} onChange={(e) => patch({ city: e.target.value })} placeholder="如：首尔" data-enter />
                <datalist id="hist-city">{history.city.map((c) => <option key={c} value={c} />)}</datalist>
              </label>
            </div>
          </section>

          <RepeatSection
            title="门票"
            items={plan.tickets}
            add={() => patch({ tickets: [...plan.tickets, { id: uid(), date: '', seat: '', price: 0, status: 'Pending' }] })}
            update={(id, v) => patch({ tickets: plan.tickets.map((t) => (t.id === id ? { ...t, ...v } : t)) })}
            remove={(id) => patch({ tickets: plan.tickets.filter((t) => t.id !== id) })}
            render={(t, up) => (
              <>
                <DateInput value={t.date} onChange={(v) => up({ date: v })} data-enter />
                <input value={t.seat} onChange={(e) => up({ seat: e.target.value })} placeholder="座位/票档" data-enter />
                <AmountInput value={t.price} onChange={(v) => up({ price: v })} />
                <StatusSelect value={t.status} onChange={(v) => up({ status: v })} />
              </>
            )}
          />

          <FlightSection
            title="去程航班" items={plan.departureFlights} history={history}
            add={() => patch({ departureFlights: [...plan.departureFlights, blankFlight()] })}
            update={(id, v) => patch({ departureFlights: plan.departureFlights.map((f) => (f.id === id ? { ...f, ...v } : f)) })}
            remove={(id) => patch({ departureFlights: plan.departureFlights.filter((f) => f.id !== id) })}
          />
          <FlightSection
            title="返程航班" items={plan.returnFlights} history={history}
            add={() => patch({ returnFlights: [...plan.returnFlights, blankFlight()] })}
            update={(id, v) => patch({ returnFlights: plan.returnFlights.map((f) => (f.id === id ? { ...f, ...v } : f)) })}
            remove={(id) => patch({ returnFlights: plan.returnFlights.filter((f) => f.id !== id) })}
          />

          <RepeatSection
            title="住宿"
            items={plan.hotels}
            add={() => patch({ hotels: [...plan.hotels, { id: uid(), name: '', checkIn: '', checkOut: '', price: 0, status: 'Pending' }] })}
            update={(id, v) => patch({ hotels: plan.hotels.map((h) => (h.id === id ? { ...h, ...v } : h)) })}
            remove={(id) => patch({ hotels: plan.hotels.filter((h) => h.id !== id) })}
            render={(h, up) => (
              <>
                <input list="hist-hotel" value={h.name} onChange={(e) => up({ name: e.target.value })} placeholder="酒店名称" data-enter />
                <datalist id="hist-hotel">{history.hotel.map((n) => <option key={n} value={n} />)}</datalist>
                <DateInput value={h.checkIn} onChange={(v) => up({ checkIn: v })} data-enter />
                <DateInput value={h.checkOut} onChange={(v) => up({ checkOut: v })} data-enter />
                <AmountInput value={h.price} onChange={(v) => up({ price: v })} />
                <StatusSelect value={h.status} onChange={(v) => up({ status: v })} />
              </>
            )}
          />

          <section className="form-section">
            <h3>其他与备注</h3>
            <div className="form-grid">
              <label className="field"><span><Wallet size={13} /> 其他开销</span>
                <AmountInput value={plan.otherExpenses || 0} onChange={(v) => patch({ otherExpenses: v })} />
              </label>
              <label className="field field-notes"><span>备注</span>
                <textarea value={plan.remarks} onChange={(e) => patch({ remarks: e.target.value })} placeholder="选填，可换行记录" rows={3} />
              </label>
            </div>
          </section>
        </div>

        <div className="editor-foot">
          <div className="foot-total">
            <span>实时总价</span>
            <b>{fmtMoney(totals.total)}</b>
            <span className="foot-break">门票 {fmtMoney(totals.ticket)} · 交通 {fmtMoney(totals.flight)} · 住宿 {fmtMoney(totals.hotel)}</span>
          </div>
          <div className="foot-btns">
            <button className="ghost-btn" onClick={onClose}>取消</button>
            <button className="primary-btn" onClick={submit}>保存行程</button>
          </div>
        </div>
      </div>
    </div>
  );
}

const DATE_MAX = '9999-12-31';
const DATETIME_MAX = '9999-12-31T23:59';

/** 年份固定 4 位的日期输入，拦截浏览器允许的超长年份与越界值。 */
function DateInput({ value, onChange, ...rest }: { value: string; onChange: (v: string) => void } & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'type'>) {
  return (
    <input
      type="date"
      min="0001-01-01"
      max={DATE_MAX}
      value={value}
      onChange={(e) => {
        const v = e.target.value;
        if (v && !/^\d{4}-\d{2}-\d{2}$/.test(v)) return;
        onChange(v);
      }}
      {...rest}
    />
  );
}

/** 年份固定 4 位的日期时间输入，value 兼容旧数据的空格分隔格式。 */
function DateTimeInput({ value, onChange, ...rest }: { value: string; onChange: (v: string) => void } & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'type'>) {
  const display = value ? value.replace(' ', 'T').slice(0, 16) : '';
  return (
    <input
      type="datetime-local"
      min="0001-01-01T00:00"
      max={DATETIME_MAX}
      value={display}
      onChange={(e) => {
        const v = e.target.value;
        if (v && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v)) return;
        onChange(v);
      }}
      {...rest}
    />
  );
}

function blankFlight(): FlightSegment {
  return { id: uid(), flightNo: '', seatNumber: '', depAirport: '', arrAirport: '', depTime: '', arrTime: '', price: 0, status: 'Pending' };
}

function AmountInput({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [text, setText] = useState(value ? String(value) : '');
  useEffect(() => setText(value ? String(value) : ''), [value]);
  return (
    <input
      ref={ref}
      className="amount-input"
      inputMode="decimal"
      value={text}
      onFocus={(e) => e.currentTarget.select()}
      onChange={(e) => {
        setText(e.target.value);
        onChange(Number(e.target.value.replace(/,/g, '')) || 0);
      }}
      onBlur={() => setText(value ? value.toLocaleString('zh-CN') : '')}
      placeholder="¥ 0"
      data-enter
    />
  );
}

function StatusSelect({ value, onChange }: { value: BookingStatus; onChange: (v: BookingStatus) => void }) {
  const booked = value === 'Booked';
  return (
    <button
      type="button"
      className={`status-switch${booked ? ' booked' : ''}`}
      onClick={() => onChange(booked ? 'Pending' : 'Booked')}
      title={booked ? '点击改为 PENDING' : '点击改为 BOOKED'}
    >
      {booked ? 'BOOKED' : 'PENDING'}
    </button>
  );
}

interface RepeatProps<T> {
  title: string;
  items: T[];
  add: () => void;
  update: (id: string, v: Partial<T>) => void;
  remove: (id: string) => void;
  render: (item: T, up: (v: Partial<T>) => void) => React.ReactNode;
}

function RepeatSection<T extends { id: string }>({ title, items, add, update, remove, render }: RepeatProps<T>) {
  return (
    <section className="form-section">
      <h3>{title}</h3>
      <div className="repeat-list">
        {items.map((item, idx) => (
          <div className="repeat-row" key={item.id}>
            <div className="repeat-row-head">
              <span>{title} {idx + 1}</span>
              <button className="row-del" onClick={() => remove(item.id)}><Trash2 size={14} /></button>
            </div>
            <div className="repeat-grid">
              {render(item, (v) => update(item.id, v))}
            </div>
          </div>
        ))}
        <button className="add-row-btn" onClick={add}><Plus size={15} /> 添加{title}</button>
      </div>
    </section>
  );
}

interface FlightProps {
  title: string;
  items: FlightSegment[];
  history: { airport: string[]; flightNo: string[] };
  add: () => void;
  update: (id: string, v: Partial<FlightSegment>) => void;
  remove: (id: string) => void;
}

function FlightSection({ title, items, history, add, update, remove }: FlightProps) {
  return (
    <section className="form-section">
      <h3>{title}</h3>
      <div className="repeat-list">
        {items.map((f, idx) => (
          <div className="repeat-row" key={f.id}>
            <div className="repeat-row-head"><span>{title} {idx + 1}</span><button className="row-del" onClick={() => remove(f.id)}><Trash2 size={14} /></button></div>
            <div className="repeat-grid flight-grid">
              <input list="hist-flight" value={f.flightNo} onChange={(e) => update(f.id, { flightNo: e.target.value })} placeholder="航班号" data-enter />
              <datalist id="hist-flight">{history.flightNo.map((n) => <option key={n} value={n} />)}</datalist>
              <input value={f.seatNumber || ''} onChange={(e) => update(f.id, { seatNumber: e.target.value })} placeholder="座位号" data-enter />
              <input list="hist-airport" value={f.depAirport} onChange={(e) => update(f.id, { depAirport: e.target.value })} placeholder="出发机场" data-enter />
              <input list="hist-airport" value={f.arrAirport} onChange={(e) => update(f.id, { arrAirport: e.target.value })} placeholder="到达机场" data-enter />
              <datalist id="hist-airport">{history.airport.map((n) => <option key={n} value={n} />)}</datalist>
              <DateTimeInput value={f.depTime} onChange={(v) => update(f.id, { depTime: v })} data-enter />
              <DateTimeInput value={f.arrTime} onChange={(v) => update(f.id, { arrTime: v })} data-enter />
              <AmountInput value={f.price} onChange={(v) => update(f.id, { price: v })} />
              <StatusSelect value={f.status} onChange={(v) => update(f.id, { status: v })} />
            </div>
          </div>
        ))}
        <button className="add-row-btn" onClick={add}><Plus size={15} /> 添加{title}</button>
      </div>
    </section>
  );
}
