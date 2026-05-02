'use client';
import { useEffect, useState } from 'react';
import Shell from '@/components/Shell';

export default function AchievementsPage() {
  const [list, setList] = useState<any[]>([]);
  useEffect(() => { fetch('/api/achievements').then(r=>r.json()).then(d=>d.ok && setList(d.achievements)); }, []);
  const unlocked = list.filter(a => a.unlocked).length;
  return (
    <Shell>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-2xl font-bold">🏆 成就徽章</h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">点亮 13 枚徽章 · 你的「一人公司」勋章墙</p>
        </div>
        <div className="text-2xl font-bold gradient-text">{unlocked} / {list.length}</div>
      </div>
      <div className="grid-cards-narrow">
        {list.map(a => (
          <div key={a.id} className={`glass p-5 text-center card-hover ${a.unlocked ? '' : 'opacity-60 grayscale'}`}>
            <div className="text-5xl mb-2">{a.icon}</div>
            <div className="font-semibold mb-1">{a.name}</div>
            <div className="text-xs text-[var(--text-muted)] mb-3">{a.description}</div>
            {a.unlocked ? (
              <div className="text-[11px] text-green-400">✓ 已解锁 · {a.unlocked_at?.slice(0,10)}</div>
            ) : (
              <div className="text-[11px] text-[var(--text-muted)]">🔒 待解锁</div>
            )}
          </div>
        ))}
      </div>
    </Shell>
  );
}
