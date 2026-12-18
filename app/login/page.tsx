"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);

    async function handleLogin(e: React.FormEvent) {
        e.preventDefault();
        setError(null);
        const res = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
        }) ;
        const data = (await res.json()) as { error?: string };
        if (!res.ok) {
            setError(data.error ?? 'Login Failed');
            return;
        }
        router.push('/admin');
    }

    return (
        <main className='mx-auto max-w-md px-6 py-16'>
            <h1 className="mb-6 text-2xl font-bold"> เข้าสู่ระบบ CMS Blogger </h1>
            <form onSubmit={handleLogin} className="space-y-4">
                <input type="email" value={email} onChange={(e)=> setEmail(e.target.value)} placeholder="อีเมล" className="w-full rounded border p-2" required />
                <input type="password" value={password} onChange={(e)=> setPassword(e.target.value)} placeholder="รหัสผ่าน" className="w-full rounded border p-2" required />
                <button type="submit" className="w-full rounded bg-green-600 py-2 text-white">เข้าสู่ระบบ</button>
            </form>
            {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
        </main>
    );
}