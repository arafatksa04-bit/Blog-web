import React from 'react';
import { notFound } from 'next/navigation';
import { getPostById, getCategories } from '@/lib/db';
import PostEditor from '@/components/admin/PostEditor';

export const dynamic = 'force-dynamic';

interface EditPostPageProps {
  params: {
    id: string;
  };
}

export default async function EditPostPage({ params }: EditPostPageProps) {
  const post = await getPostById(params.id);
  const categories = await getCategories();

  if (!post) {
    notFound();
  }

  return (
    <div>
      <PostEditor initialPost={post} categories={categories} isEdit={true} />
    </div>
  );
}
