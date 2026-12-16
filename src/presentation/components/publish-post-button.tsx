import { useState } from "react";

interface PublishPostButtonProps {
    postId: string;
    initialStatus: string;
}

export function PublishPostButton({
    postId, 
    initialStatus,
}: PublishPostButtonProps ){
    const [status, setStatus] = useState<string>(initialStatus);
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    async function handlePublish(): Promise<void> {
        setIsSubmitting(true);
        setErrorMsg(null);
        try {
            const res = await fetch(`/api/admin/posts/${postId}/publish`, { method: 'PATCH' });
            const data = (await res.json()) as { status?: string; error?: string };

            if (!res.ok) {
                setErrorMsg(data.error ?? 'Failed to publish post. ');
                return;
            }
            setStatus(data.status ?? 'PUBLISHED');
        } finally {
            setIsSubmitting(false);
        }

    }   

    return (
        <div className="flex items-center gap-4">
            <span data-testid="post-status-badge" className="rounded bg-gray=100 px-3 py-1 text-sm font-medium">
                {status}
            </span>
            <button
                type="button"
                onClick={handlePublish}
                disabled={isSubmitting || status === 'PUBLISHED'}
                className={`rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed`}
            >
                {isSubmitting ? 'Publishing...' : 'Publish'}
            </button>
            {errorMsg && <p className="text-red-500 text-sm">{errorMsg}</p>}
        </div>
    );
}