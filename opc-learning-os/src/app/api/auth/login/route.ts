import { NextRequest } from 'next/server';
import { getDb } from '@/lib/db';
import { verifyPassword, signToken, setAuthCookie } from '@/lib/auth';
import { ok, fail } from '@/lib/utils';

export async function POST(req: NextRequest) {
  const { username, password } = await req.json();
  if (!username || !password) return fail('用户名/密码必填');
  const user = getDb().prepare('SELECT * FROM users WHERE username = ?').get(username) as any;
  if (!user) return fail('账号不存在', 404);
  if (user.status !== 'active') return fail('账号已停用', 403);
  if (!verifyPassword(password, user.password_hash)) return fail('密码错误', 401);
  const token = signToken({ uid: user.id, username: user.username, role: user.role });
  setAuthCookie(token);
  return ok({
    user: {
      id: user.id,
      username: user.username,
      full_name: user.full_name,
      role: user.role,
      member_level: user.member_level,
      avatar: user.avatar
    }
  });
}
