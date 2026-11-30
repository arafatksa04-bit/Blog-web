import { NextRequest, NextResponse } from 'next/server';
import { addComment, getComments } from '@/lib/db';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const postId = searchParams.get('postId');
  if (!postId) {
    return NextResponse.json({ success: false, error: 'postId parameter required' }, { status: 400 });
  }

  const comments = await getComments(postId);
  return NextResponse.json({ success: true, data: comments });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { post_id, author_name, author_email, content } = body;

    if (!post_id || !author_name || !content) {
      return NextResponse.json(
        { success: false, message: 'post_id, author_name, and content are required.' },
        { status: 400 }
      );
    }

    const comment = await addComment({
      post_id,
      author_name: author_name.trim(),
      author_email: author_email ? author_email.trim() : undefined,
      content: content.trim(),
      status: 'approved'
    });

    return NextResponse.json({
      success: true,
      message: 'Comment posted successfully',
      data: comment
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: 'Could not post comment.' },
      { status: 500 }
    );
  }
}
