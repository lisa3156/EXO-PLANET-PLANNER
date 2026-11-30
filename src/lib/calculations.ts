import { ConcertPlan } from '../types';

export interface CategoryTotals {
  ticket: number;
  flight: number;
  hotel: number;
  other: number;
  total: number;
}

export function planTotals(plan: ConcertPlan): CategoryTotals {
  const ticket = plan.tickets.reduce((s, t) => s + (t.price || 0), 0);
  const flight = [...plan.departureFlights, ...plan.returnFlights].reduce((s, f) => s + (f.price || 0), 0);
  const hotel = plan.hotels.reduce((s, h) => s + (h.price || 0), 0);
  const other = plan.otherExpenses || 0;
  return { ticket, flight, hotel, other, total: ticket + flight + hotel + other };
}

export function allTotals(plans: ConcertPlan[]): CategoryTotals {
  return plans.reduce(
    (acc, p) => {
      const t = planTotals(p);
      acc.ticket += t.ticket;
      acc.flight += t.flight;
      acc.hotel += t.hotel;
      acc.other += t.other;
      acc.total += t.total;
      return acc;
    },
    { ticket: 0, flight: 0, hotel: 0, other: 0, total: 0 }
  );
}

/** 已落实进度：仅统计门票、航班、酒店三类子项，状态为 Booked 计入已落实，其余计入待处理。其他费用不计入口径。 */
export function fulfillment(plans: ConcertPlan[]): { booked: number; pending: number; rate: number } {
  let booked = 0;
  let pending = 0;
  plans.forEach((p) => {
    p.tickets.forEach((t) => ((t.status === 'Booked' ? (booked += t.price) : (pending += t.price))));
    [...p.departureFlights, ...p.returnFlights].forEach((f) =>
      f.status === 'Booked' ? (booked += f.price) : (pending += f.price)
    );
    p.hotels.forEach((h) => (h.status === 'Booked' ? (booked += h.price) : (pending += h.price)));
  });
  const total = booked + pending;
  return { booked, pending, rate: total > 0 ? booked / total : 0 };
}

export interface Extremes {
  maxTicket?: { price: number; city: string; detail: string };
  maxFlight?: { price: number; city: string; detail: string };
}

export function extremes(plans: ConcertPlan[]): Extremes {
  let maxTicket: Extremes['maxTicket'];
  let maxFlight: Extremes['maxFlight'];
  plans.forEach((p) => {
    p.tickets.forEach((t) => {
      if (!maxTicket || t.price > maxTicket.price) {
        maxTicket = { price: t.price, city: p.city, detail: `${p.concertName} ${t.date}`.trim() };
      }
    });
    [...p.departureFlights, ...p.returnFlights].forEach((f) => {
      if (!maxFlight || f.price > maxFlight.price) {
        maxFlight = { price: f.price, city: p.city, detail: `${f.flightNo} ${f.depAirport}→${f.arrAirport}` };
      }
    });
  });
  return { maxTicket, maxFlight };
}

/** 按城市汇总，用于对比图。 */
export function byCity(plans: ConcertPlan[]): { city: string; total: number; count: number }[] {
  const map = new Map<string, { total: number; count: number }>();
  plans.forEach((p) => {
    const key = p.city || '未标注';
    const cur = map.get(key) || { total: 0, count: 0 };
    cur.total += planTotals(p).total;
    cur.count += 1;
    map.set(key, cur);
  });
  return [...map.entries()]
    .map(([city, v]) => ({ city, ...v }))
    .sort((a, b) => b.total - a.total);
}

/** 按年份汇总，用于时间维度筛选。 */
export function byYear(plans: ConcertPlan[]): { year: string; total: number; count: number }[] {
  const map = new Map<string, { total: number; count: number }>();
  plans.forEach((p) => {
    const year = String(new Date(p.createdAt).getFullYear());
    const cur = map.get(year) || { total: 0, count: 0 };
    cur.total += planTotals(p).total;
    cur.count += 1;
    map.set(year, cur);
  });
  return [...map.entries()]
    .map(([year, v]) => ({ year, ...v }))
    .sort((a, b) => a.year.localeCompare(b.year));
}

export const fmtMoney = (n: number) =>
  '¥' + (n || 0).toLocaleString('zh-CN', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
