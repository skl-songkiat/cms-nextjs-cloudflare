'use client'

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { PostProps } from '@/src/domain/post/post.props.interface';
import { UpdatePostPayload } from '@/src/application/post/update-post.use-case';

type PostApiResponse = Partial<PostProps> & { error?: string };

export default function EditPostPage() {
    const { id } = useParams<{ id: string }>();
    const router = useRouter();
    const [title, setTitle] = useState('');
    const [slug, setSlug] = useState('');
    const [contentMarkdown, setContentMarkdown] = useState('');
    const [coverImageUrl, setCoverImageUrl] = useState<string | null>(null);
    const [status, setStatus] = useState('DRAFT');
    const [msg, setMsg] = useState<string | null>(null);

    useEffect(() => {
        if (!id) return;
        fetch(`/api/admin/posts/${id}`)
            .then(async (res): Promise<PostApiResponse | null> => {
                if (res.status === 401) {
                    router.push('/login');
                    return null;
                }
                return (await res.json()) as PostApiResponse;
            })
            .then((data) => {
                if (!data || data.error) {
                    setMsg(data?.error ?? 'ไม่พบบทความ');
                    return;
                }

                setTitle(data.title ?? '');
                setSlug(data.slug ?? '');
                setContentMarkdown(data.contentMarkdown ?? '');
                setCoverImageUrl(data.coverImageUrl ?? null);
                setStatus(data.status ?? 'DRAFT');
            });
    }, [id, router]);

    async function handleSave(publishNow: boolean) {
        setMsg(null);
        const payload: UpdatePostPayload = {title, contentMarkdown, coverImageUrl, publishNow };
        const res = await fetch(`/api/admin/posts/${id}`, {
            method: 'PATCH',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(payload),
        });
        const data = (await res.json()) as PostApiResponse;
        if (!res.ok) {
            setMsg(data.error ?? 'Save Failed');
            return;
        }
        setStatus(data.status ?? status);
        if (publishNow && data.slug) {
            router.push(`/posts/${data.slug}`);
            return;
        }
        setMsg('Save and Clear Cache KV finished');
    }

    return (
        <main className='mx-auto max-w-3xl space-y-4 px-6 py-12'>
            <div className='flex items-center justify-between'>
                <h1 className='text-2xl font-bold'>แก้ไขบทความ</h1>
                <span className='rounded bg-gray-100 px-3 py-1 text-xs font-medium'>{status}</span>
            </div>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder='หัวข้อบทความ' className='w-full rounded border p-2' />
            <p className='text-xs text-gray-500'>Slug: /{slug}</p>
            <textarea value={contentMarkdown} onChange={(e)=> setContentMarkdown(e.target.value)} rows={12} className='w-full rounded border p-2'/>
            <div className='flex gap-3'>
                <button type="button" onClick={() => handleSave(false)} className='rounded border px-4 py-2'>
                    Save Changes
                </button>
                <button type='button' onClick={() => handleSave(true)} className='rounded bg-blue-600 px-4 py-2 text-white'>
                    Save &amp; Publish
                </button>
            </div>
            {msg && <p className='text-sm text-blue-700'>{msg}</p>}
        </main>
    );
}