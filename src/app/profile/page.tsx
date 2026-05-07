'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface User {
  id: string;
  username: string;
  email: string;
  createdAt: string;
}

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/user/me')
      .then((res) => {
        if (!res.ok) throw new Error('Not authenticated');
        return res.json();
      })
      .then((data) => setUser(data.user))
      .catch(() => router.push('/login'))
      .finally(() => setLoading(false));
  }, [router]);

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-gray-500">加载中...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="border-b bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
          <a href="/dashboard" className="text-lg font-bold text-gray-900">
            登录系统
          </a>
          <div className="flex items-center gap-4">
            <a href="/dashboard" className="text-sm text-gray-600 hover:text-gray-900">
              仪表盘
            </a>
            <button
              onClick={handleLogout}
              className="rounded-lg px-3 py-1.5 text-sm text-gray-600 transition hover:bg-gray-100"
            >
              退出
            </button>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-lg px-4 py-12">
        <h1 className="text-2xl font-bold text-gray-900">个人资料</h1>

        <div className="mt-8 rounded-xl border bg-white p-6">
          <div className="space-y-4">
            <div>
              <span className="text-sm text-gray-500">用户名</span>
              <p className="font-medium text-gray-900">{user?.username}</p>
            </div>
            <div>
              <span className="text-sm text-gray-500">邮箱</span>
              <p className="font-medium text-gray-900">{user?.email}</p>
            </div>
            <div>
              <span className="text-sm text-gray-500">注册时间</span>
              <p className="font-medium text-gray-900">
                {user?.createdAt
                  ? new Date(user.createdAt).toLocaleDateString('zh-CN')
                  : '-'}
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
