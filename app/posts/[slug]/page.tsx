import { createAppContainer } from "@/src/infrastructure/container";
import { Metadata } from "vinext/shims/metadata";
import { notFound } from "vinext/shims/navigation";

export const dynamic = 'force-dynamic';

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const { slug } = await props.params;
    const { getPostBySlugUseCase } = createAppContainer(); 
    const post = await getPostBySlugUseCase.execute(slug);
    if (!post) return { title: 'Post Not Found' };
    return { title: post.title, openGraph: { title: post.title, images: post.coverImageUrl ? [post.coverImageUrl] : []}};
}

export default async function PublicPostPage(props: { params: Promise<{ slug: string }>}) {
    const { slug } = await props.params;
    const { getPostBySlugUseCase } = createAppContainer();
    const post = await getPostBySlugUseCase.execute(slug);
    if (!post) notFound();

    return (
        <article className="mx-auto max-w-3xl px-6 py-12">
            {post.coverImageUrl && <img src={post.coverImageUrl} alt={post.title} className="mb-6 w-full rounded-xl object-cover" />}
            <h1 className="mb-4 text-4xl font-bold">{post.title}</h1>
            <p className="mb-8 text-sm text-gray-500">เผยแพร่เมื่อ: {post.publishedAt}</p>
            <div className="prose max-w-none whitespace-pre-wrap">{post.contentMarkdown}</div>
        </article>
    );
}
