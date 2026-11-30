import { ConcertPlan, LedgerState, uid } from '../types';
import { STORAGE_KEY } from './config';

const emptyState = (): LedgerState => ({ plans: [], updatedAt: 0 });

/**
 * 单条计划标准化：兼容旧站导出的 JSON，缺失字段补默认值，已有字段原样保留。
 * 只补结构，不改动任何已有数值与文本，确保导入零损耗。
 */
export function normalizePlan(raw: any): ConcertPlan {
  const status = (v: any): 'Pending' | 'Booked' => (v === 'Booked' ? 'Booked' : 'Pending');
  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : uid(),
    concertName: typeof raw.concertName === 'string' ? raw.concertName : '',
    city: typeof raw.city === 'string' ? raw.city : '',
    tickets: Array.isArray(raw.tickets)
      ? raw.tickets.map((t: any) => ({
          id: t.id || uid(),
          date: t.date || '',
          seat: t.seat ?? '',
          price: Number(t.price) || 0,
          status: status(t.status),
        }))
      : [],
    departureFlights: Array.isArray(raw.departureFlights)
      ? raw.departureFlights.map((f: any) => ({
          id: f.id || uid(),
          flightNo: f.flightNo ?? '',
          seatNumber: f.seatNumber ?? '',
          depAirport: f.depAirport ?? '',
          arrAirport: f.arrAirport ?? '',
          depTime: f.depTime ?? '',
          arrTime: f.arrTime ?? '',
          price: Number(f.price) || 0,
          status: status(f.status),
        }))
      : [],
    returnFlights: Array.isArray(raw.returnFlights)
      ? raw.returnFlights.map((f: any) => ({
          id: f.id || uid(),
          flightNo: f.flightNo ?? '',
          seatNumber: f.seatNumber ?? '',
          depAirport: f.depAirport ?? '',
          arrAirport: f.arrAirport ?? '',
          depTime: f.depTime ?? '',
          arrTime: f.arrTime ?? '',
          price: Number(f.price) || 0,
          status: status(f.status),
        }))
      : [],
    hotels: Array.isArray(raw.hotels)
      ? raw.hotels.map((h: any) => ({
          id: h.id || uid(),
          name: h.name ?? '',
          checkIn: h.checkIn ?? '',
          checkOut: h.checkOut ?? '',
          price: Number(h.price) || 0,
          status: status(h.status),
        }))
      : [],
    otherExpenses: Number(raw.otherExpenses) || 0,
    flightStatus: status(raw.flightStatus),
    hotelStatus: status(raw.hotelStatus),
    remarks: typeof raw.remarks === 'string' ? raw.remarks : '',
    createdAt: Number(raw.createdAt) || Date.now(),
  };
}

export function normalizePlans(data: any): ConcertPlan[] {
  const arr = Array.isArray(data) ? data : [data];
  return arr.filter(Boolean).map(normalizePlan);
}

/** 读取本地账本。任何异常都返回空状态，绝不因本地数据损坏阻塞网站。 */
export function loadLocal(): LedgerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyState();
    const parsed = JSON.parse(raw);
    const plans = normalizePlans(parsed.plans ?? []);
    const updatedAt = Number(parsed.updatedAt) || 0;
    return { plans, updatedAt };
  } catch (e) {
    console.warn('读取本地账本失败，使用空账本', e);
    return emptyState();
  }
}

/** 写入本地账本，并刷新更新时间戳。所有编辑都先落这里。 */
export function saveLocal(plans: ConcertPlan[]): LedgerState {
  const state: LedgerState = { plans, updatedAt: Date.now() };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error('本地存储写入失败', e);
  }
  return state;
}
