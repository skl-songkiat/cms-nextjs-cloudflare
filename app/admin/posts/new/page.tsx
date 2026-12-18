'use client'

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function NewPostPage() {
    const router = useRouter();
    const [title, setTitle] = useState('');
    const [slug, setSlug] = useState('');
    const [contentMarkdown, setContentMarkdown] = useState('');
    const [coverImageUrl, setCoverImageUrl] = useState<string | null>(null);
    const [statusMsg, setStatusMsg] = useState<string | null>(null);

    async function handleCoverUpload(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;
        const formData = new FormData();
        formData.append('file', file);
        const res = await fetch('/api/admin/media/cover', {
            method: 'POST',
            body: formData,
        });
        const data = (await res.json()) as { publicUrl?: string; error?: string };
        if (res.ok && data.publicUrl) setCoverImageUrl(data.publicUrl);
        else setStatusMsg(data.error ?? 'Upload Image Failed');
    }

    async function handleSave(publishImmediately: boolean) {
        const createRes = await fetch('/api/posts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title, slug, contentMarkdown, coverImageUrl }),
        });
        const created = (await createRes.json()) as { id?: string; slug?: string; error?: string };
        if (!createRes.ok || !created.id) {
            setStatusMsg(created.error ?? 'Create Blog Failed');
            return;
        }

        if (publishImmediately) {
            await fetch(`/api/admin/posts/${created.id}/publish`, {method: 'PATCH'});
            router.push(`/posts/${created.slug}`);
            return;
        }

        router.push(`/admin/posts/${created.id}/edit`);
    }

    return (
        <main className='mx-auto max-w-3xl space-y-4 px-6'>
            <h1 className='text-2xl font-bold'>เขียนบทความใหม่</h1>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder='หัวข้อบทความ' className='w-full rounded border p-2'/>
            <input value={slug} onChange={(e)=> setSlug(e.target.value)} placeholder='url-slug' className='w-full rounded border p-2' />
            <input type='file' accept='image/png, image/jpeg, image/webp, image/avif' onChange={handleCoverUpload} />
            {coverImageUrl && <img src={coverImageUrl} alt="cover preview" className='h-40 rounded object-cover' />}
            <textarea value={contentMarkdown} onChange={(e) => setContentMarkdown(e.target.value)} rows={10} placeholder='เขียนเนื้อหา markdown' className='w-full rounded border p-2' />
            <div className='flex gap-3'>
                <button type='button' onClick={() => handleSave(false)} className='round border px-4 py-2'>Save Draft</button>
                <button type='button' onClick={() => handleSave(true)} className='rounded bg-blue-600 px-4 py-2 text-white'>Save &amp; Publish ทันที</button>
            </div>
            {statusMsg && <p className='text-sm text-red-600'>{statusMsg}</p>}
        </main>
    );
}