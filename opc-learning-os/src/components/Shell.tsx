'use client';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';

interface Me {
  id: number; username: string; full_name: string; role: string;
  member_level: string; avatar?: string; streak_days?: number;
}

export default function Shell({ children }: { children: React.ReactNode }) {
  const [me, setMe] = useState<Me | null>(null);
  const [loaded, setLoaded] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(d => {
      if (d?.ok) setMe(d.user);
      setLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (loaded && !me && !pathname.startsWith('/login') && !pathname.startsWith('/register')) {
      router.replace('/login');
    }
  }, [loaded, me, pathname, router]);

  if (!loaded) {
    return <div className="flex h-screen items-center justify-center text-[var(--text-muted)]">Loading…</div>;
  }
  if (!me) return <>{children}</>;

  const isAdmin = me.role === 'admin' || me.role === 'staff';
  const isAdminPage = pathname.startsWith('/admin');

  const items = isAdminPage ? [
    { href: '/admin', label: '📊 数据总览' },
    { href: '/admin/users', label: '👥 用户管理' },
    { href: '/admin/staff', label: '🧑‍🏫 人员管理' },
    { href: '/admin/courses', label: '📚 课程管理' },
    { href: '/admin/prompts', label: '✨ 提示词管理' },
    { href: '/admin/knowledge', label: '📖 知识库管理' },
    { href: '/admin/ai-studio', label: '🤖 AI 内容生成' },
    { href: '/admin/courses-audit', label: '🔬 课程审核' },
    { href: '/admin/models', label: '🌐 大模型库' },
    { href: '/admin/ai-config', label: '⚙️ AI 配置' }
  ] : [
    { href: '/', label: '📊 学习仪表盘' },
    { href: '/courses', label: '📚 课程体系' },
    { href: '/library', label: '📖 资料库' },
    { href: '/models', label: '🌐 大模型体验中心' },
    { href: '/ai-lab', label: '🤖 AI 工坊' },
    { href: '/prompts', label: '✨ 提示词库' },
    { href: '/progress', label: '📈 学习进度' },
    { href: '/achievements', label: '🏆 成就徽章' }
  ];

  const levelLabel = ((pct: number) => {
    if (pct >= 80) return 'Lv.5 全域大师';
    if (pct >= 50) return 'Lv.4 行业专家';
    if (pct >= 30) return 'Lv.3 实战达人';
    if (pct >= 10) return 'Lv.2 进阶学员';
    return 'Lv.1 入门新手';
  })(0);

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="side flex flex-col border-r border-[var(--line)] glass" style={{ borderRadius: 0 }}>
        <div className="px-5 py-5 border-b border-[var(--line)]">
          <Link href={isAdminPage ? '/admin' : '/'} className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center text-white text-lg" style={{background:'linear-gradient(135deg,#5b8cff,#8b5cf6,#ec4899)'}}>O</div>
            <div>
              <div className="font-bold text-[15px]">OPC Learning OS</div>
              <div className="text-[11px] text-[var(--text-muted)]">{isAdminPage ? '管理后台' : 'AI赋能·一人公司'}</div>
            </div>
          </Link>
        </div>

        <div className="px-3 py-3 flex-1 overflow-y-auto">
          {!isAdminPage && <div className="side-section">学 习 中 心</div>}
          {isAdminPage && <div className="side-section">管 理 后 台</div>}
          {items.map(it => (
            <Link key={it.href} href={it.href} className={`side-link ${pathname === it.href ? 'active' : ''}`}>
              {it.label}
            </Link>
          ))}

          {isAdmin && !isAdminPage && (
            <>
              <div className="side-section mt-3">管 理</div>
              <Link href="/admin" className="side-link">⚙️ 进入后台</Link>
            </>
          )}
          {isAdminPage && (
            <>
              <div className="side-section mt-3">学 员 视 角</div>
              <Link href="/" className="side-link">↩ 返回学习端</Link>
            </>
          )}
        </div>

        <div className="px-3 py-3 border-t border-[var(--line)]">
          <div className="glass-soft px-3 py-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full flex items-center justify-center text-white" style={{background:'linear-gradient(135deg,#5b8cff,#8b5cf6)'}}>{(me.full_name || me.username).slice(0,1)}</div>
              <div className="flex-1 min-w-0">
                <div className="text-[13px] font-semibold truncate">{me.full_name || me.username}</div>
                <div className="text-[11px] text-[var(--text-muted)] truncate">{
                  me.role === 'admin' ? '管理员' : me.role === 'staff' ? '员工/导师' : levelLabel
                }</div>
              </div>
            </div>
            <button onClick={async () => { await fetch('/api/auth/logout', { method: 'POST' }); window.location.href = '/login'; }} className="btn btn-sm btn-ghost w-full mt-2 justify-center">退出登录</button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 min-w-0">
        <div className="px-7 py-6 max-w-[1400px] mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
