'use client';

import { useEffect, useState } from "react";

interface AdminUserRow {
    id: string;
    email: string;
    display_name: string;
    role: string;
    status: string;
}

export default function AdminUsersPage() {
    const [users, setUsers] = useState<AdminUserRow[]>([]);
    const [error, setError] = useState<string | null>(null)

    async function loadUsers() {
        const res = await fetch('/api/admin/users');
        const data:any = await res.json();
        if (!res.ok) {
            setError(data.error ?? 'โหลดรายชื่อผู้ใช้ไม่สำเร็จ (Admin เท่านั้น)');
            return;
        }
        setUsers(Array.isArray(data) ? data : []);
    }

    useEffect(() => {
        loadUsers();
    }, []);

    async function handleAction(userId: string, action: 'APPROVE' | 'REJECT') {
        const res = await fetch(`/api/admin/users/${userId}/approve`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({action}),
        });
        if (res.ok) {
            await loadUsers();
        }
    }

    return (
        <main className="mx-auto max-w-4xl space-y-4 px-6 py-12">
            <h1 className="text-2xl font-bold">จัดการและอนุมัติเขียนบทความ (Admin)</h1>
            {error && <p className='text-sm text-red-600'>{error}</p>}
            <ul className="space-y-3">
                {users.map((u)=> (
                    <li key={u.id} className="flex items-center justify-between rounded border p-4">
                        <div>
                            <p className="font-semibold">{u.display_name} ({u.email})</p>
                            <p className="text-xs text-gray-500">Role: {u.role} Status: {u.status}</p>
                        </div>
                        <div className="flex gap-2">
                            <button 
                                type="button"
                                onClick={() => handleAction(u.id, 'APPROVE')}
                                disabled={u.status  === 'APPROVED'}
                                className='rounded bg-green-600 px-3 py-1 text-sm text-white disabled:opacity-40'>
                                    Approve
                            </button>
                            <button
                                type="button"
                                onClick={() => handleAction(u.id, 'REJECT')}
                                disabled={u.status === 'REJECTED'}
                                className="rounded bg-red-600 px-3 py-1 text-sm text-white disabled:opacity-40"
                            >
                                Reject
                            </button>
                        </div>
                    </li>
                ))}
            </ul>
        </main>
    );

}