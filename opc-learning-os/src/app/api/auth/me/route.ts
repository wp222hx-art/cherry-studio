import { getCurrentUser, getUserById } from '@/lib/auth';
import { ok, fail } from '@/lib/utils';

export async function GET() {
  const u = getCurrentUser();
  if (!u) return fail('未登录', 401);
  const user = getUserById(u.uid);
  if (!user) return fail('账号不存在', 404);
  return ok({
    user: {
      id: user.id,
      username: user.username,
      full_name: user.full_name,
      avatar: user.avatar,
      role: user.role,
      member_level: user.member_level,
      department: user.department,
      position: user.position,
      streak_days: user.streak_days
    }
  });
}
