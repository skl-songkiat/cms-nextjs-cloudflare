import Link from "next/link";
import { createAppContainer } from '@/src/infrastructure/container';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const { getpublishedPostsUseCase } = createAppContainer();
  const { posts } = await getpublishedPostsUseCase.execute(20);

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="mb-8 text-3xl font-bold">CMS Blogger</h1>
      {posts.length === 0 ? (
        <p className="text-gray-500"> ยังไม่มีบทความที่เผยแพร่ </p> 
      ) : (
        <ul className="space-y-6">
          {posts.map((post) => (
            <li key={post.id} className="rounded-lg border p-6 shadow-sm">
              <Link href={`/posts/${post.slug}`} className="text-xl font-semibold hover:underline">
                {post.title}
              </Link>
              <p className="mt-2 text-sm text-gray-500">
                เผยแพร่เมื่อ: {post.publishedAt ?? 'ยังไม่ได้เผยแพร่'}
              </p>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
