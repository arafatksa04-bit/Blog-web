import React from 'react';
import { getCategories } from '@/lib/db';
import PostEditor from '@/components/admin/PostEditor';

export const dynamic = 'force-dynamic';

export default async function NewPostPage() {
  const categories = await getCategories();

  return (
    <div>
      <PostEditor categories={categories} />
    </div>
  );
}
