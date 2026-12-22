'use client'

import { SessionUserView } from "@/src/application/post/get-all-post.use-case";
import { PostProps } from "@/src/domain/post/post.props.interface";
import { useEffect, useState } from "react";
import Link from "vinext/shims/link";
import { useRouter } from "vinext/shims/navigation";

export default function AdminDashboardPage() {
    const router = useRouter();
    const [user, setUser] = useState<SessionUserView | null>(null);
    const [posts, setPosts] = useState<PostProps[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('/api/posts/all')
            .then((res) => {
                if (!res.ok) throw new Error("Failed to load");
                return res.json() as Promise<{ user: SessionUserView; posts: PostProps[] }>
            })
            .then((data) => {
                setUser(data.user);
                setPosts(data.posts);
            })
            .finally(() => setLoading(false));
    }, []);

    async function handleLogout() {
        await fetch('/api/auth/logout', {method: 'POST' });
        router.push('/login');
    }

    return (
        <main className="mx-auto max-w-4xl space-y-6 px-6 py-12">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl font-bold">CMS Admin Dashboard</h1>
                <div className="flex gap-2">
                    <Link href="/admin/posts/new" className='rounded bg-blue-600 px-4 py-2 text-sm text-white'>
                        + เขียนบทความใหม่
                    </Link>
                    
                    {
                        user?.role === 'ADMIN' && ( 
                            <Link href="/admin/users" className="rounded border px-4 py-2 text-sm">
                                อนุมัติสมาชิก
                            </Link>
                        )
                    }
                    
                    <button type="button" onClick={handleLogout} className="rounded border px-4 py-2 text-sm text-red-600">
                        ออกจากระบบ
                    </button>
                </div>
            </div>

            {
                loading ? (
                    <p className="text-gray-500">กำลังโหลดบทความ...</p>
                ) : posts.length === 0 ? (
                    <p className="text-gray-500">ยังไม่มีบทความ คลิก "+ เขียนบทความใหม่" เพื่อเริ่มต้น </p>
                ) : (
                    <ul className="space-y-3">
                        {posts.map((post) => (
                            <li key={post.id} className="flex items-center justify-between rounded border p-4">
                                <div>
                                    <p className='font-semibold'>{post.title}</p>
                                    <p className="text-xs text-gray-500">
                                        /{post.slug} - สถานะ: {post.status}
                                    </p>
                                </div>
                                <div className="flex gap-2 text-sm">
                                    <Link href={`/admin/posts/${post.id}/edit`} className="rounded border px-3 py-1">
                                        แก้ไข
                                    </Link>
                                    {post.status === 'PUBLISHED' && (
                                        <Link href={`/posts/${post.slug}`} className="rounded bg-gray-100 px-3 py-1">
                                            ดูหน้าเว็บ
                                        </Link>
                                    )}
                                </div>
                            </li>
                        ))}
                    </ul>
                )
            }
        </main>
    );
}