import { NextRequest, NextResponse } from 'next/server';
import { getPostById, getPostBySlug, updatePost, deletePost } from '@/lib/db';
import { validateApiKey, validateAdminAuth } from '@/lib/auth';
import { getClientIp, checkWriteRateLimit } from '@/lib/rateLimit';
import { revalidatePath } from 'next/cache';

function sanitizePublicPost(post: any) {
  return {
    title: post.title,
    title_bn: post.title_bn || post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    excerpt_bn: post.excerpt_bn || '',
    content: post.content,
    content_bn: post.content_bn || '',
    category: post.category ? {
      name: post.category.name,
      slug: post.category.slug,
      name_bn: post.category.name_bn
    } : null,
    published_date: post.published_at,
    featured_image: post.featured_image,
    tags: post.tags || [],
    reading_time: post.reading_time,
    view_count: post.view_count || 0
  };
}

// GET /api/posts/[id]
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    let post = await getPostById(id);
    if (!post) {
      post = await getPostBySlug(id, false);
    }

    if (!post) {
      return NextResponse.json(
        { success: false, error: 'Not Found', message: `Post with ID or slug "${id}" not found.` },
        { status: 404 }
      );
    }

    const isAdmin = validateAdminAuth(req);
    const isApiKey = validateApiKey(req).isValid;

    const data = (isAdmin || isApiKey) ? post : sanitizePublicPost(post);

    return NextResponse.json({
      success: true,
      data
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: 'Internal Server Error', message: error.message },
      { status: 500 }
    );
  }
}

// PUT /api/posts/[id]
export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const ip = getClientIp(req);
    const rateCheck = checkWriteRateLimit(ip);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { success: false, error: 'Too Many Requests', message: 'Rate limit exceeded.' },
        { status: 429, headers: { 'Retry-After': String(rateCheck.retryAfterSeconds || 60) } }
      );
    }

    const apiAuth = validateApiKey(req);
    const isAdmin = validateAdminAuth(req);

    if (!apiAuth.isValid && !isAdmin) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized', message: 'Authentication required via X-API-KEY header.' },
        { status: 401 }
      );
    }

    const { id } = params;
    const body = await req.json();

    const existing = (await getPostById(id)) || (await getPostBySlug(id, false));
    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Not Found', message: `Post with ID "${id}" not found.` },
        { status: 404 }
      );
    }

    const updated = await updatePost(existing.id, body);

    try {
      revalidatePath('/');
      revalidatePath('/blog');
      if (updated) {
        revalidatePath(`/blog/${updated.slug}`);
      }
      revalidatePath('/sitemap.xml');
    } catch (e) {}

    return NextResponse.json({
      success: true,
      message: 'Post updated successfully',
      data: updated
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: 'Internal Server Error', message: error.message },
      { status: 500 }
    );
  }
}

// DELETE /api/posts/[id]
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const ip = getClientIp(req);
    const rateCheck = checkWriteRateLimit(ip);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { success: false, error: 'Too Many Requests', message: 'Rate limit exceeded.' },
        { status: 429, headers: { 'Retry-After': String(rateCheck.retryAfterSeconds || 60) } }
      );
    }

    const apiAuth = validateApiKey(req);
    const isAdmin = validateAdminAuth(req);

    if (!apiAuth.isValid && !isAdmin) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized', message: 'Authentication required via X-API-KEY header.' },
        { status: 401 }
      );
    }

    const { id } = params;
    const existing = (await getPostById(id)) || (await getPostBySlug(id, false));
    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Not Found', message: `Post with ID "${id}" not found.` },
        { status: 404 }
      );
    }

    const deleted = await deletePost(existing.id);

    try {
      revalidatePath('/');
      revalidatePath('/blog');
      revalidatePath(`/blog/${existing.slug}`);
      revalidatePath('/sitemap.xml');
    } catch (e) {}

    return NextResponse.json({
      success: deleted,
      message: deleted ? 'Post deleted successfully' : 'Failed to delete post'
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: 'Internal Server Error', message: error.message },
      { status: 500 }
    );
  }
}
