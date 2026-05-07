'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface User {
  id: string;
  username: string;
  email: string;
}

export default function DashboardPage() {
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
          <span className="text-lg font-bold text-gray-900">登录系统</span>
          <div className="flex items-center gap-4">
            <a href="/profile" className="text-sm text-gray-600 hover:text-gray-900">
              {user?.username}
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

      <main className="mx-auto max-w-4xl px-4 py-12">
        <h1 className="text-2xl font-bold text-gray-900">
          欢迎回来，{user?.username}！
        </h1>
        <p className="mt-2 text-gray-500">
          你已成功登录。这是你的仪表盘。
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <a
            href="/profile"
            className="rounded-xl border bg-white p-6 transition hover:shadow-md"
          >
            <h2 className="font-semibold text-gray-900">个人资料 →</h2>
            <p className="mt-1 text-sm text-gray-500">查看和编辑你的账户信息</p>
          </a>
          <div className="rounded-xl border bg-white p-6">
            <h2 className="font-semibold text-gray-900">设置</h2>
            <p className="mt-1 text-sm text-gray-500">账户设置功能即将推出</p>
          </div>
        </div>
      </main>
    </div>
  );
}
