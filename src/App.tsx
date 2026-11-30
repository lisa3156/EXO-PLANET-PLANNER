import { useCallback, useEffect, useRef, useState } from 'react';
import { User } from '@supabase/supabase-js';
import { ConcertPlan, LedgerState, SyncStatus, uid } from './types';
import { supabase } from './lib/supabase';
import { loadLocal, saveLocal, normalizePlans } from './lib/storage';
import { decideMerge, pullCloud, pushCloud } from './lib/sync';
import AuthScreen from './components/AuthScreen';
import Header from './components/Header';
import PlanList from './components/PlanList';
import PlanEditor from './components/PlanEditor';
import Analytics from './components/Analytics';
import DataPanel from './components/DataPanel';
import PlanDetail from './components/PlanDetail';
import { applyTheme, readTheme, type ThemeKey } from './lib/theme';

type Tab = 'plans' | 'analytics' | 'data';
const GUEST_KEY = 'exoplanet_guest_v1';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [guest, setGuest] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [state, setState] = useState<LedgerState>(() => loadLocal());
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(navigator.onLine ? 'local' : 'offline');
  const [lastSynced, setLastSynced] = useState<number | null>(null);
  const [tab, setTab] = useState<Tab>('plans');
  const [theme, setTheme] = useState<ThemeKey>(readTheme);
  const [editing, setEditing] = useState<ConcertPlan | 'new' | null>(null);
  const [viewing, setViewing] = useState<ConcertPlan | null>(null);
  const [toast, setToast] = useState('');
  const pushTimer = useRef<number | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  const showToast = useCallback((m: string) => {
    setToast(m);
    window.setTimeout(() => setToast((cur) => (cur === m ? '' : cur)), 2600);
  }, []);

  // 本地落盘 +（登录后）延迟上云。所有编辑都走这里。
  const commit = useCallback((plans: ConcertPlan[], options?: { sync?: boolean }) => {
    const next = saveLocal(plans);
    setState(next);
    if (user && options?.sync !== false && navigator.onLine) {
      setSyncStatus('syncing');
      if (pushTimer.current) window.clearTimeout(pushTimer.current);
      pushTimer.current = window.setTimeout(async () => {
        try {
          await pushCloud(user.id, stateRef.current);
          setSyncStatus('synced');
          setLastSynced(Date.now());
        } catch (e) {
          setSyncStatus('offline');
        }
      }, 900);
    }
  }, [user]);

  // 登录态初始化
  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) setGuest(false);
      setAuthReady(true);
    });
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      if (data.session?.user) setGuest(false);
      else setGuest(localStorage.getItem(GUEST_KEY) === '1');
      setAuthReady(true);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  // 登录后拉取云端并与本地合并
  useEffect(() => {
    if (!user) return;
    (async () => {
      setSyncStatus('syncing');
      const cloud = await pullCloud(user.id);
      const { state: merged, action } = decideMerge(loadLocal(), cloud);
      const finalState = saveLocal(merged.plans);
      setState(finalState);
      if (action === 'upload') {
        try {
          await pushCloud(user.id, finalState);
          setLastSynced(Date.now());
        } catch {
          /* 保持本地可用 */
        }
      }
      setSyncStatus(navigator.onLine ? 'synced' : 'offline');
      if (action === 'download') showToast('已从云端恢复最新数据');
    })();
  }, [user, showToast]);

  // 网络恢复时重新同步
  useEffect(() => {
    const on = () => { setSyncStatus(user ? 'syncing' : 'local'); if (user) window.location.reload(); };
    const off = () => setSyncStatus('offline');
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, [user]);

  function changeTheme(key: ThemeKey) {
    applyTheme(key);
    setTheme(key);
  }

  function enterGuest() {
    localStorage.setItem(GUEST_KEY, '1');
    setGuest(true);
  }

  async function logout() {
    await supabase.auth.signOut();
    localStorage.removeItem(GUEST_KEY);
    setGuest(false);
    showToast('已退出登录');
  }

  function importPlans(plans: ConcertPlan[], mode: 'merge' | 'replace') {
    const normalized = normalizePlans(plans);
    const next = mode === 'replace' ? normalized : mergeById(state.plans, normalized);
    commit(next);
    showToast(mode === 'replace' ? `已导入 ${normalized.length} 站（覆盖）` : `已合并 ${normalized.length} 站`);
    setTab('plans');
  }

  function savePlan(plan: ConcertPlan) {
    const exists = state.plans.some((p) => p.id === plan.id);
    const next = exists ? state.plans.map((p) => (p.id === plan.id ? plan : p)) : [plan, ...state.plans];
    commit(next);
    setEditing(null);
    // 从详情页进入编辑的，保存后回到详情；新建行程直接关闭
    if (viewing && viewing.id === plan.id) setViewing(plan);
    showToast(exists ? '行程已更新' : '新行程已保存');
  }

  function deletePlan(id: string) {
    commit(state.plans.filter((p) => p.id !== id));
    showToast('行程已删除');
  }

  if (!authReady) {
    return <div className="boot"><div className="orbit-mark"><span /></div><div>EXO PLANET</div></div>;
  }

  if (!user && !guest) {
    return <AuthScreen onLocal={enterGuest} theme={theme} onTheme={changeTheme} />;
  }

  return (
    <div className="app-shell">
      <div className="stars" aria-hidden />
      <Header
        user={user}
        guest={guest}
        syncStatus={syncStatus}
        lastSynced={lastSynced}
        tab={tab}
        setTab={setTab}
        onLogout={logout}
        onLogin={() => { setGuest(false); localStorage.removeItem(GUEST_KEY); }}
        theme={theme}
        onTheme={changeTheme}
      />
      <main className="main-content">
        {tab === 'plans' && (
          <PlanList
            plans={state.plans}
            onEdit={(p) => setViewing(p)}
            onNew={() => setEditing('new')}
            onDelete={deletePlan}
          />
        )}
        {tab === 'analytics' && <Analytics plans={state.plans} theme={theme} onDrill={(id) => { const p = state.plans.find((x) => x.id === id); if (p) setViewing(p); }} />}
        {tab === 'data' && (
          <DataPanel
            plans={state.plans}
            user={user}
            syncStatus={syncStatus}
            lastSynced={lastSynced}
            onImport={importPlans}
            onToast={showToast}
            onSyncNow={async () => {
              if (!user) { showToast('本地模式无需同步'); return; }
              setSyncStatus('syncing');
              try {
                await pushCloud(user.id, stateRef.current);
                setSyncStatus('synced');
                setLastSynced(Date.now());
                showToast('已同步到云端');
              } catch {
                setSyncStatus('offline');
                showToast('云端不可用，数据仍安全保存在本地');
              }
            }}
          />
        )}
      </main>

      {viewing && !editing && (
        <PlanDetail
          plan={viewing}
          onEdit={(p) => setEditing(p)}
          onClose={() => setViewing(null)}
        />
      )}
      {editing && (
        <PlanEditor
          initial={editing === 'new' ? null : editing}
          plans={state.plans}
          onSave={savePlan}
          onClose={() => setEditing(null)}
        />
      )}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

function mergeById(base: ConcertPlan[], incoming: ConcertPlan[]): ConcertPlan[] {
  const map = new Map<string, ConcertPlan>();
  base.forEach((p) => map.set(p.id, p));
  incoming.forEach((p) => {
    if (!map.has(p.id)) map.set(p.id, p);
    else map.set(p.id, { ...map.get(p.id)!, id: p.id });
  });
  return [...map.values()];
}
