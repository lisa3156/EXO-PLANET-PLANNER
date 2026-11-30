import { useState } from 'react';
import { supabase } from '../lib/supabase';
import ThemeSwitch from './ThemeSwitch';
import type { ThemeKey } from '../lib/theme';

interface Props {
  onLocal: () => void;
  theme: ThemeKey;
  onTheme: (key: ThemeKey) => void;
}

export default function AuthScreen({ onLocal, theme, onTheme }: Props) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [sent, setSent] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg('');
    if (!email.trim() || !password) {
      setMsg('请填写邮箱和密码');
      return;
    }
    if (password.length < 6) {
      setMsg('密码至少 6 位');
      return;
    }
    setBusy(true);
    try {
      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({ email: email.trim(), password });
        if (error) throw error;
        setSent(true);
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
      }
    } catch (err: any) {
      setMsg(err?.message || '操作失败，请重试');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-stars" aria-hidden />
      <div className="auth-card">
        <div className="auth-theme"><ThemeSwitch value={theme} onChange={onTheme} /></div>
        <div className="auth-brand">
          <div className="orbit-mark"><span /></div>
          <div className="auth-title">EXO PLANET</div>
          <div className="auth-subtitle">巡演账本 · 登录</div>
        </div>

        {sent ? (
          <div className="auth-sent">
            <div className="auth-sent-icon">✓</div>
            <p>验证邮件已发送到 <b>{email}</b></p>
            <p className="muted">请点开邮件中的链接完成验证，然后用同一邮箱登录。数据只属于你自己的账号。</p>
            <button className="ghost-btn" onClick={() => { setSent(false); setMode('login'); }}>返回登录</button>
          </div>
        ) : (
          <>
            <form onSubmit={submit} className="auth-form">
              <label className="field">
                <span>邮箱</span>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" />
              </label>
              <label className="field">
                <span>密码</span>
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="至少 6 位" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
              </label>
              {msg && <div className="auth-msg">{msg}</div>}
              <button className="primary-btn auth-submit" disabled={busy}>
                {busy ? '请稍候…' : mode === 'login' ? '登录并同步' : '创建账号'}
              </button>
            </form>
            <div className="auth-switch">
              {mode === 'login' ? '还没有账号？' : '已经有账号？'}{' '}
              <button onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setMsg(''); }}>
                {mode === 'login' ? '注册一个' : '去登录'}
              </button>
            </div>
          </>
        )}

        <div className="auth-divider"><span>或</span></div>
        <button className="local-btn" onClick={onLocal}>不登录，先用本地模式</button>
        <p className="auth-hint">本地模式下数据只存在这台设备，随时可以登录后再合并同步。</p>
      </div>
    </div>
  );
}
