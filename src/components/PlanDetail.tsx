import { ConcertPlan } from '../types';
import { planTotals, fmtMoney, planDateRange } from '../lib/calculations';
import { X, Plus, MapPin, Ticket, Plane, BedDouble, Wallet, Pencil } from './FlatIcons';

interface Props {
  plan: ConcertPlan;
  onEdit: (p: ConcertPlan) => void;
  onClose: () => void;
}

function fmtDate(v: string) {
  if (!v) return '—';
  const d = new Date(v);
  return isNaN(d.getTime()) ? v : d.toLocaleDateString('zh-CN');
}

function fmtDateTime(v: string) {
  if (!v) return '—';
  const d = new Date(v);
  return isNaN(d.getTime()) ? v : d.toLocaleString('zh-CN', { hour12: false });
}

function BookedTag({ status }: { status: string }) {
  const booked = status === 'Booked';
  return <span className={`detail-tag${booked ? ' booked' : ''}`}>{booked ? 'BOOKED' : 'PENDING'}</span>;
}

function DetailGroup<T>({ title, count, icon, children }: { title: string; count: number; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="detail-group">
      <h3>{icon} {title} <span>{count} 项</span></h3>
      {count === 0 ? <div className="detail-empty">未添加{title}</div> : <div className="detail-items">{children}</div>}
    </section>
  );
}

export default function PlanDetail({ plan, onEdit, onClose }: Props) {
  const t = planTotals(plan);
  const flights = [...plan.departureFlights, ...plan.returnFlights];

  return (
    <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="editor detail-panel">
        <div className="editor-head">
          <div>
            <div className="eyebrow">PLAN DETAIL</div>
            <h2>{plan.concertName || '未命名行程'}</h2>
            <div className="detail-city"><MapPin size={14} /> {plan.city || '未标注城市'}{planDateRange(plan) && <span className="detail-city-date"> · {planDateRange(plan)}</span>}</div>
          </div>
          <button className="icon-btn" onClick={onClose}><X size={20} /></button>
        </div>

        <div className="editor-body">
          <div className="detail-hero">
            <div><div className="detail-hero-label">总开销</div><div className="detail-hero-value">{fmtMoney(t.total)}</div></div>
            <div className="detail-hero-break">
              <span><i className="dot ticket" />门票 {fmtMoney(t.ticket)}</span>
              <span><i className="dot flight" />交通 {fmtMoney(t.flight)}</span>
              <span><i className="dot hotel" />住宿 {fmtMoney(t.hotel)}</span>
              <span><i className="dot other" />其他 {fmtMoney(t.other)}</span>
            </div>
          </div>

          <DetailGroup title="门票" count={plan.tickets.length} icon={<Ticket size={15} />}>
            {plan.tickets.map((tk) => (
              <div className="detail-item" key={tk.id}>
                <div className="detail-item-main">
                  <b>{fmtDate(tk.date)}</b>
                  <span className="detail-item-sub">{tk.seat || '座位未填'}</span>
                </div>
                <div className="detail-item-side"><span className="detail-price">{fmtMoney(tk.price)}</span><BookedTag status={tk.status} /></div>
              </div>
            ))}
          </DetailGroup>

          <DetailGroup title="航班" count={flights.length} icon={<Plane size={15} />}>
            {flights.map((f) => (
              <div className="detail-item" key={f.id}>
                <div className="detail-item-main">
                  <b>{f.flightNo || '航班号未填'} {f.seatNumber ? `· ${f.seatNumber}` : ''}</b>
                  <span className="detail-item-sub">{f.depAirport || '?'} → {f.arrAirport || '?'}</span>
                  <span className="detail-item-sub">{fmtDateTime(f.depTime)} 出发</span>
                </div>
                <div className="detail-item-side"><span className="detail-price">{fmtMoney(f.price)}</span><BookedTag status={f.status} /></div>
              </div>
            ))}
          </DetailGroup>

          <DetailGroup title="住宿" count={plan.hotels.length} icon={<BedDouble size={15} />}>
            {plan.hotels.map((h) => (
              <div className="detail-item" key={h.id}>
                <div className="detail-item-main">
                  <b>{h.name || '酒店未填'}</b>
                  <span className="detail-item-sub">{fmtDate(h.checkIn)} → {fmtDate(h.checkOut)}</span>
                </div>
                <div className="detail-item-side"><span className="detail-price">{fmtMoney(h.price)}</span><BookedTag status={h.status} /></div>
              </div>
            ))}
          </DetailGroup>

          <section className="detail-group">
            <h3><Wallet size={15} /> 其他与备注</h3>
            <div className="detail-note-grid">
              <div className="detail-note-cell"><span>其他开销</span><b>{fmtMoney(t.other)}</b></div>
              <div className="detail-note-cell detail-remarks"><span>备注</span><p>{plan.remarks || '无'}</p></div>
            </div>
          </section>
        </div>

        <div className="editor-foot">
          <div className="foot-btns">
            <button className="primary-btn" onClick={() => onEdit(plan)}><Pencil size={15} /> 编辑行程</button>
          </div>
        </div>
      </div>
    </div>
  );
}
