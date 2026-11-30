import { useMemo, useState } from 'react';
import { ConcertPlan } from '../types';
import { themeColor, type ThemeKey } from '../lib/theme';
import { allTotals, bySession, byYear, extremes, fulfillment, fmtMoney } from '../lib/calculations';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Trophy, TrendingUp, CheckCircle2, Clock3, ChevronDown, Plane } from './FlatIcons';

interface Props {
  plans: ConcertPlan[];
  theme: ThemeKey;
  onDrill: (id: string) => void;
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tip">
      <div className="chart-tip-label">{label}</div>
      {payload.map((p: any) => <div key={p.name} className="chart-tip-row"><span style={{ background: p.color }} />{p.name}: <b>{fmtMoney(p.value)}</b></div>)}
    </div>
  );
}

function SessionTick({ x, y, payload, axisLabel, axisTick }: any) {
  const parts = String(payload.value).split(' · ');
  const date = parts.length > 1 ? parts[parts.length - 1] : '';
  const title = parts.length > 1 ? parts.slice(0, -1).join(' · ') : payload.value;
  return (
    <g transform={`translate(${x},${y})`}>
      <text x={-9} y={-3} textAnchor="end" fill={axisLabel} fontSize={11}>{title}</text>
      {date && <text x={-9} y={11} textAnchor="end" fill={axisTick} fontSize={10}>{date}</text>}
    </g>
  );
}

export default function Analytics({ plans, theme, onDrill }: Props) {
  const [year, setYear] = useState('all');
  // theme 变化触发重新读取 CSS 变量，让图表随主题变色
  const COLORS = {
    ticket: themeColor('--c-ticket'),
    flight: themeColor('--c-flight'),
    hotel: themeColor('--c-hotel'),
    other: themeColor('--c-other'),
  };
  const axisTick = themeColor('--dim');
  const axisLabel = themeColor('--fog');
  const years = useMemo(() => byYear(plans).map((y) => y.year), [plans]);
  const filtered = year === 'all' ? plans : plans.filter((p) => String(new Date(p.createdAt).getFullYear()) === year);

  const totals = allTotals(filtered);
  const fill = fulfillment(filtered);
  const ex = extremes(filtered);
  const sessions = bySession(filtered);
  const [showMore, setShowMore] = useState(false);

  const chartHeight = Math.max(300, sessions.length * 40);

  const pieData = [
    { name: '门票', value: totals.ticket, color: COLORS.ticket },
    { name: '交通', value: totals.flight, color: COLORS.flight },
    { name: '住宿', value: totals.hotel, color: COLORS.hotel },
    { name: '其他', value: totals.other, color: COLORS.other },
  ].filter((d) => d.value > 0);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="eyebrow">ANALYTICS</div>
          <h1 className="page-title">开销统计</h1>
        </div>
        <div className="year-filter">
          <span>年份</span>
          <select value={year} onChange={(e) => setYear(e.target.value)}>
            <option value="all">全部</option>
            {years.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
          <ChevronDown size={14} />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state small"><h2>暂无统计数据</h2><p>添加行程后，图表会自动生成。</p></div>
      ) : (
        <>
          <div className="kpi-grid">
            <div className="kpi-card hero-kpi">
              <div className="kpi-label">累计总开销</div>
              <div className="kpi-value">{fmtMoney(totals.total)}</div>
              <div className="kpi-foot">{filtered.length} 站行程 · {new Set(filtered.map((p) => p.city || '未标注')).size} 座城市</div>
            </div>
            <div className="kpi-card"><div className="kpi-label"><span className="dot ticket" />门票</div><div className="kpi-value sm">{fmtMoney(totals.ticket)}</div><div className="kpi-foot">{pct(totals.ticket, totals.total)} 占总开销</div></div>
            <div className="kpi-card"><div className="kpi-label"><span className="dot flight" />交通</div><div className="kpi-value sm">{fmtMoney(totals.flight)}</div><div className="kpi-foot">{pct(totals.flight, totals.total)} 占总开销</div></div>
            <div className="kpi-card"><div className="kpi-label"><span className="dot hotel" />住宿</div><div className="kpi-value sm">{fmtMoney(totals.hotel)}</div><div className="kpi-foot">{pct(totals.hotel, totals.total)} 占总开销</div></div>
          </div>

          <div className="chart-row">
            <div className="panel">
              <div className="panel-title">分类占比 <span>四大类开销</span></div>
              <div className="donut-wrap">
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={62} outerRadius={92} paddingAngle={3} stroke="none">
                      {pieData.map((d) => <Cell key={d.name} fill={d.color} />)}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="donut-center"><div>合计</div><b>{fmtMoney(totals.total)}</b></div>
              </div>
              <div className="legend">
                {pieData.map((d) => <div key={d.name}><span style={{ background: d.color }} />{d.name} <b>{pct(d.value, totals.total)}</b></div>)}
              </div>
            </div>

            <div className="panel">
              <div className="panel-title">场次开销对比 <span>点击柱子定位该场 · 可滚动</span></div>
              <div className="session-chart-scroll">
                <ResponsiveContainer width="100%" height={chartHeight}>
                  <BarChart data={sessions} layout="vertical" margin={{ left: 6, right: 20 }} onClick={(s: any) => { if (s?.activePayload?.[0]) onDrill(s.activePayload[0].payload.id); }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={`${axisTick}26`} horizontal={false} />
                    <XAxis type="number" tick={{ fill: axisTick, fontSize: 11 }} tickFormatter={(v) => `¥${v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v}`} />
                    <YAxis type="category" dataKey="label" tick={(props: any) => <SessionTick {...props} axisLabel={axisLabel} axisTick={axisTick} />} width={150} />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: `${COLORS.flight}14` }} />
                    <Bar dataKey="total" name="开销" fill={COLORS.flight} radius={[0, 4, 4, 0]} maxBarSize={26} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="insight-row">
            <div className="insight-card">
              <div className="insight-icon green"><CheckCircle2 size={18} /></div>
              <div><div className="insight-label">已落实 / 待处理 · 仅机酒门票</div><div className="insight-value">{fmtMoney(fill.booked)} <span>/ {fmtMoney(fill.pending)}</span></div></div>
            </div>
            <div className="insight-card wide">
              <div className="insight-icon gold"><TrendingUp size={18} /></div>
              <div className="progress-block">
                <div className="insight-label">落实进度 · 仅机酒门票 <b>{Math.round(fill.rate * 100)}%</b></div>
                <div className="progress-track"><div className="progress-fill" style={{ width: `${fill.rate * 100}%` }} /></div>
                <div className="progress-note">{fill.rate >= 1 ? '全部开销已落实' : `还有 ${fmtMoney(fill.pending)} 待确认`}</div>
              </div>
            </div>
          </div>

          <button className="more-toggle" onClick={() => setShowMore(!showMore)}>
            {showMore ? '收起之最数据' : '展开更多洞察'} <ChevronDown size={15} className={showMore ? 'rotate' : ''} />
          </button>
          {showMore && (
            <div className="insight-row">
              <div className="insight-card">
                <div className="insight-icon rose"><Trophy size={18} /></div>
                <div><div className="insight-label">最贵一张门票</div><div className="insight-value">{ex.maxTicket ? fmtMoney(ex.maxTicket.price) : '—'}</div><div className="insight-note">{ex.maxTicket ? `${ex.maxTicket.city} · ${ex.maxTicket.detail}` : '暂无'}</div></div>
              </div>
              <div className="insight-card">
                <div className="insight-icon blue"><Plane size={18} /></div>
                <div><div className="insight-label">最贵一段机票</div><div className="insight-value">{ex.maxFlight ? fmtMoney(ex.maxFlight.price) : '—'}</div><div className="insight-note">{ex.maxFlight ? `${ex.maxFlight.city} · ${ex.maxFlight.detail}` : '暂无'}</div></div>
              </div>
              <div className="insight-card">
                <div className="insight-icon"><Clock3 size={18} /></div>
                <div><div className="insight-label">单站最高开销</div><div className="insight-value">{sessions[0] ? fmtMoney(sessions[0].total) : '—'}</div><div className="insight-note">{sessions[0] ? sessions[0].label : '暂无'}</div></div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function pct(v: number, total: number) { return total ? `${Math.round((v / total) * 100)}%` : '0%'; }
