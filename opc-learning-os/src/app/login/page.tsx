'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(''); setLoading(true);
    const ep = tab === 'login' ? '/api/auth/login' : '/api/auth/register';
    const body = tab === 'login' ? { username, password } : { username, password, full_name: fullName, email };
    const r = await fetch(ep, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    const d = await r.json();
    setLoading(false);
    if (!d.ok) { setErr(d.error || '操作失败'); return; }
    router.push(d.user.role === 'admin' || d.user.role === 'staff' ? '/admin' : '/');
  }

  function quick(u: string, p: string) { setUsername(u); setPassword(p); setTab('login'); }

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-7">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl text-white text-2xl mb-3" style={{background:'linear-gradient(135deg,#5b8cff,#8b5cf6,#ec4899)'}}>O</div>
          <h1 className="text-2xl font-bold gradient-text">OPC Learning OS</h1>
          <p className="text-[var(--text-muted)] text-sm mt-1">AI赋能·一人公司学习操作系统</p>
        </div>

        <div className="glass p-7">
          <div className="flex gap-2 mb-5 p-1 bg-[#0d1428] rounded-lg">
            <button onClick={() => setTab('login')} className={`flex-1 py-2 rounded-md text-sm ${tab==='login' ? 'bg-[var(--primary)] text-white' : 'text-[var(--text-muted)]'}`}>登录</button>
            <button onClick={() => setTab('register')} className={`flex-1 py-2 rounded-md text-sm ${tab==='register' ? 'bg-[var(--primary)] text-white' : 'text-[var(--text-muted)]'}`}>注册</button>
          </div>

          <form onSubmit={submit} className="space-y-3">
            {tab === 'register' && (
              <>
                <div><label className="label">姓名</label><input className="input" value={fullName} onChange={e=>setFullName(e.target.value)} placeholder="你的姓名" /></div>
                <div><label className="label">邮箱（可选）</label><input className="input" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" /></div>
              </>
            )}
            <div><label className="label">用户名</label><input className="input" value={username} onChange={e=>setUsername(e.target.value)} placeholder="username" required /></div>
            <div><label className="label">密码</label><input className="input" type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••" required /></div>
            {err && <div className="text-red-400 text-sm">{err}</div>}
            <button className="btn btn-primary w-full justify-center" disabled={loading}>{loading ? '处理中…' : tab === 'login' ? '登 录' : '注 册'}</button>
          </form>

          {tab === 'login' && (
            <div className="mt-5 pt-4 border-t border-[var(--line)] text-xs">
              <div className="text-[var(--text-muted)] mb-2">演示账号一键登录：</div>
              <div className="grid grid-cols-3 gap-2">
                <button type="button" onClick={()=>quick('admin','admin123')} className="btn btn-sm justify-center">管理员</button>
                <button type="button" onClick={()=>quick('staff01','staff123')} className="btn btn-sm justify-center">员工</button>
                <button type="button" onClick={()=>quick('learner','learn123')} className="btn btn-sm justify-center">学员</button>
              </div>
            </div>
          )}
        </div>

        <div className="text-center text-[11px] text-[var(--text-muted)] mt-5">国际在线 × 上海戏剧学院 × 迭代影视 联合发起</div>
      </div>
    </div>
  );
}
