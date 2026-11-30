import { User } from '@supabase/supabase-js';
import { Cloud, CloudOff, CloudUpload, LayoutGrid, BarChart3, Database, LogOut, LogIn } from './FlatIcons';
import { SyncStatus } from '../types';
import ThemeSwitch from './ThemeSwitch';
import type { ThemeKey } from '../lib/theme';

interface Props {
  user: User | null;
  guest: boolean;
  syncStatus: SyncStatus;
  lastSynced: number | null;
  tab: 'plans' | 'analytics' | 'data';
  setTab: (t: 'plans' | 'analytics' | 'data') => void;
  onLogout: () => void;
  onLogin: () => void;
  theme: ThemeKey;
  onTheme: (key: ThemeKey) => void;
}

const syncLabel: Record<SyncStatus, string> = {
  local: '本地模式',
  syncing: '同步中…',
  synced: '已同步',
  error: '同步异常',
  offline: '离线 · 本地可用',
};

export default function Header({ user, guest, syncStatus, lastSynced, tab, setTab, onLogout, onLogin, theme, onTheme }: Props) {
  const SyncIcon = syncStatus === 'synced' ? Cloud : syncStatus === 'syncing' ? CloudUpload : CloudOff;
  return (
    <header className="site-header">
      <div className="header-inner">
        <div className="brand">
          <div className="brand-mark orbit-mark"><span /></div>
          <div>
            <div className="brand-title">EXO PLANET</div>
            <div className="brand-sub">巡演账本 <span className="brand-sep">/</span> TOUR LEDGER</div>
          </div>
        </div>

        <nav className="nav-tabs">
          <button className={tab === 'plans' ? 'active' : ''} onClick={() => setTab('plans')}>
            <LayoutGrid size={16} /> <span>行程</span>
          </button>
          <button className={tab === 'analytics' ? 'active' : ''} onClick={() => setTab('analytics')}>
            <BarChart3 size={16} /> <span>统计</span>
          </button>
          <button className={tab === 'data' ? 'active' : ''} onClick={() => setTab('data')}>
            <Database size={16} /> <span>数据</span>
          </button>
        </nav>

        <div className="header-right">
          <ThemeSwitch value={theme} onChange={onTheme} />
          <div className={`sync-badge s-${syncStatus}`} title={lastSynced ? `上次同步 ${new Date(lastSynced).toLocaleString('zh-CN')}` : undefined}>
            <SyncIcon size={14} /> <span>{syncLabel[syncStatus]}</span>
          </div>
          {user ? (
            <div className="account">
              <span className="account-email" title={user.email}>{user.email}</span>
              <button className="icon-btn" title="退出登录" onClick={onLogout}><LogOut size={16} /></button>
            </div>
          ) : (
            <button className="login-chip" onClick={onLogin}><LogIn size={14} /> {guest ? '登录同步' : '登录'}</button>
          )}
        </div>
      </div>
    </header>
  );
}
