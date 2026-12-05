'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2 } from 'lucide-react';

export default function ArticleDeleteButton({
  articleId,
  articleTitle,
  redirectAfterDelete = false,
}: {
  articleId: string;
  articleTitle: string;
  redirectAfterDelete?: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    const confirmed = window.confirm(`Are you sure you want to permanently delete "${articleTitle}"?`);
    if (!confirmed) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/admin/articles/${articleId}`, {
        method: 'DELETE',
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to delete story');
      }

      if (redirectAfterDelete) {
        router.push('/admin/articles');
      } else {
        router.refresh();
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        alert(err.message);
      } else {
        alert('An error occurred while deleting the story');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={loading}
      className="inline-flex items-center gap-1 text-red-600 hover:text-[#800974] font-bold hover:underline disabled:opacity-50 transition"
      title="Delete story"
    >
      <Trash2 size={13} />
      <span>{loading ? 'Deleting...' : 'Delete'}</span>
    </button>
  );
}

