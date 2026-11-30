import { PostGridSkeleton } from '@/components/posts/post-grid';

export default function Loading() {
  return (
    <div className="container-page pt-8 sm:pt-12">
      <div className="mb-8 space-y-3" aria-hidden>
        <div className="skeleton h-3 w-24 rounded-full" />
        <div className="skeleton h-9 w-72 max-w-full rounded-full" />
      </div>
      <span className="sr-only">กำลังโหลด…</span>
      <PostGridSkeleton />
    </div>
  );
}
