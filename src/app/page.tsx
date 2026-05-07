import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { jwtVerify } from 'jose';

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'dev-secret-change-in-production'
);

export default async function Home() {
  const token = (await cookies()).get('token')?.value;

  if (token) {
    try {
      await jwtVerify(token, JWT_SECRET);
      redirect('/dashboard');
    } catch {
      // token invalid, continue to login
    }
  }

  redirect('/login');
}
