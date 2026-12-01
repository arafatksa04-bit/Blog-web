import { NextRequest, NextResponse } from 'next/server';
import { getPosts, createPost, extractMetaDescription, calculateReadingTime } from '@/lib/db';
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

// GET /api/posts
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status') || 'published';
    const categorySlug = searchParams.get('category') || undefined;
    const tag = searchParams.get('tag') || undefined;
    const search = searchParams.get('search') || undefined;
    const language = searchParams.get('language') || undefined;
    const limit = parseInt(searchParams.get('limit') || '50', 10);
    const offset = parseInt(searchParams.get('offset') || '0', 10);
    const featuredOnly = searchParams.get('featured') === 'true';
    const trendingOnly = searchParams.get('trending') === 'true';

    const result = await getPosts({
      status,
      categorySlug,
      tag,
      search,
      language,
      limit,
      offset,
      featuredOnly,
      trendingOnly
    });

    const isAdmin = validateAdminAuth(req);
    const isApiKey = validateApiKey(req).isValid;

    // Public visitors receive ONLY sanitized public fields
    const postsData = (isAdmin || isApiKey)
      ? result.posts
      : result.posts.map(sanitizePublicPost);

    return NextResponse.json({
      success: true,
      count: postsData.length,
      total: result.total,
      limit,
      offset,
      data: postsData
    });
  } catch (error: any) {
    console.error('Error fetching posts:', error);
    return NextResponse.json(
      { success: false, error: 'Internal Server Error', message: error.message },
      { status: 500 }
    );
  }
}

// POST /api/posts - External AI Agent (Muse) and Admin Post Creation
export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rateCheck = checkWriteRateLimit(ip);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { success: false, error: 'Too Many Requests', message: 'Write rate limit exceeded. Please wait.' },
        { status: 429, headers: { 'Retry-After': String(rateCheck.retryAfterSeconds || 60) } }
      );
    }

    // Authenticate via X-API-KEY or Admin Session
    const apiAuth = validateApiKey(req);
    const isAdmin = validateAdminAuth(req);

    if (!apiAuth.isValid && !isAdmin) {
      return NextResponse.json(
        {
          success: false,
          error: 'Unauthorized',
          message: apiAuth.error || 'Authentication required via X-API-KEY header.'
        },
        { status: 401 }
      );
    }

    const body = await req.json();

    if (!body.title || typeof body.title !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Validation Error', message: 'Field "title" is required.' },
        { status: 400 }
      );
    }

    // Auto-generate SEO fields if not provided by the agent
    const content = body.content || '';
    const excerpt = body.excerpt || extractMetaDescription(content, 160);
    const seo_title = body.seo_title || body.title;
    const meta_description = body.meta_description || excerpt;
    const reading_time = body.reading_time || calculateReadingTime(content);

    const postPayload = {
      ...body,
      title: body.title,
      title_bn: body.title_bn || body.title,
      content,
      content_bn: body.content_bn || '',
      excerpt,
      excerpt_bn: body.excerpt_bn || '',
      seo_title,
      meta_description,
      reading_time,
      status: body.status || 'published',
      language: body.language || 'en',
      author_name: body.author_name || (apiAuth.isValid ? 'Muse AI Agent' : 'Editorial Team'),
      schema_type: body.schema_type || (body.affiliate_links?.length > 0 ? 'Review' : 'Article')
    };

    const newPost = await createPost(postPayload);

    // Revalidate public post lists and sitemap
    try {
      revalidatePath('/');
      revalidatePath('/blog');
      revalidatePath(`/blog/${newPost.slug}`);
      revalidatePath('/sitemap.xml');
    } catch (e) {
      // Background revalidation
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Post created successfully',
        data: newPost,
        urls: {
          public_url: `/blog/${newPost.slug}`,
          api_url: `/api/posts/${newPost.id}`
        }
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Error creating post:', error);
    return NextResponse.json(
      { success: false, error: 'Internal Server Error', message: error.message },
      { status: 500 }
    );
  }
}
