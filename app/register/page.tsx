'use client';

import { useState } from 'react';

export default function RegisterPage() {
    const [email, setEmail] = useState('');
    const [displayName, setDisplayName] = useState('');
    const [password, setPassword] = useState('');
    const [message, setMessage] = useState<string | null>(null);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        const res = await fetch('/api/auth/register', {
            method: 'POST',
            headers: {'Content-Type': 'application/json' },
            body: JSON.stringify({ email, displayName, password }),
        });
        const data = (await res.json()) as { message?: string; error?: string };
        setMessage(res.ok ? (data.message ?? 'register succeed, please waiting admin approve'): (data.error ?? 'failed registered'));
    }

    return (
        <main className="mx-auto max-w-md px-6 py-16">
            <h1 className='mb-6 text-2xl font-bold'>สมัครสมาชิกผู้เขียนบทความ</h1>
            <form onSubmit={handleSubmit} className='space-y-4'>
                <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder='ชื่อที่แสดง' className='w-full rounded border p-2' required />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder='อีเมล์' className='w-full rounded border p-2' required />
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder='รหัสผ่าน อย่างน้อย 8 หลัก' className='w-full rounded border p-2' required />
                <button type="submit" className="w-full rounded bg-blue-600 py-2 text-while">สมัครสมาชิก</button>
            </form>
            {message && <p className="mt-4 text-sm text-blue-700">{message}</p>}
        </main>
    )
}