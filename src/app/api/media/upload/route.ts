import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { validateApiKey, validateAdminAuth } from '@/lib/auth';
import { isSupabaseConfigured, supabaseAdmin } from '@/lib/supabase';
import { getClientIp, checkWriteRateLimit } from '@/lib/rateLimit';

export async function POST(req: NextRequest) {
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
        { success: false, error: 'Unauthorized', message: 'Authentication required via X-API-KEY or Bearer token header.' },
        { status: 401 }
      );
    }

    const contentType = req.headers.get('content-type') || '';
    let buffer: Buffer | null = null;
    let fileName = '';
    let mimeType = 'image/jpeg';
    let fileSize = 0;

    // 1. Handle JSON payload (remote URL or base64 data)
    if (contentType.includes('application/json')) {
      const body = await req.json();
      const imageUrl = body.url || body.image_url;
      if (imageUrl && !body.file_data && !body.base64) {
        return NextResponse.json({
          success: true,
          url: imageUrl,
          file_name: path.basename(imageUrl.split('?')[0]) || 'external-image.jpg',
          alt_text: body.alt_text || 'Blog image'
        });
      }

      const base64Data = body.file_data || body.base64 || body.image;
      if (base64Data) {
        const matches = base64Data.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
        if (matches && matches.length === 3) {
          mimeType = matches[1];
          buffer = Buffer.from(matches[2], 'base64');
        } else {
          buffer = Buffer.from(base64Data, 'base64');
        }
        const ext = mimeType.includes('png') ? '.png' : mimeType.includes('webp') ? '.webp' : mimeType.includes('gif') ? '.gif' : '.jpg';
        const rawName = (body.file_name || body.name || 'uploaded-image').replace(/\.[^/.]+$/, '');
        const cleanBaseName = rawName.replace(/[^a-zA-Z0-9_-]/g, '_');
        fileName = `${Date.now()}-${cleanBaseName}${ext}`;
        fileSize = buffer.length;
      } else {
        return NextResponse.json(
          { success: false, error: 'Bad Request', message: 'JSON body must provide "url", "image_url", or base64 "file_data".' },
          { status: 400 }
        );
      }
    } else {
      // 2. Handle Multipart Form Data
      const formData = await req.formData();
      const file = formData.get('file') as File | null;

      if (!file) {
        return NextResponse.json(
          { success: false, error: 'Bad Request', message: 'No file provided in form data.' },
          { status: 400 }
        );
      }

      const bytes = await file.arrayBuffer();
      buffer = Buffer.from(bytes);
      mimeType = file.type || 'image/jpeg';
      fileSize = file.size;

      const ext = path.extname(file.name) || '.jpg';
      const cleanBaseName = path.basename(file.name, ext).replace(/[^a-zA-Z0-9_-]/g, '_');
      fileName = `${Date.now()}-${cleanBaseName}${ext}`;
    }

    if (!buffer) {
      return NextResponse.json(
        { success: false, error: 'Bad Request', message: 'Could not parse image data.' },
        { status: 400 }
      );
    }

    // 1. Try Supabase Storage bucket 'media'
    if (isSupabaseConfigured && supabaseAdmin) {
      try {
        const { data, error } = await supabaseAdmin.storage
          .from('media')
          .upload(fileName, buffer, {
            contentType: mimeType,
            upsert: true
          });

        if (!error && data) {
          const { data: publicData } = supabaseAdmin.storage
            .from('media')
            .getPublicUrl(fileName);

          return NextResponse.json({
            success: true,
            url: publicData.publicUrl,
            file_name: fileName,
            size: fileSize,
            mime_type: mimeType
          });
        }
      } catch (e) {
        console.warn('Supabase storage upload failed, saving to local public/uploads:', e);
      }
    }

    // 2. Save to local public/uploads directory
    const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const filePath = path.join(uploadsDir, fileName);
    fs.writeFileSync(filePath, buffer);

    const publicUrl = `/uploads/${fileName}`;

    return NextResponse.json({
      success: true,
      url: publicUrl,
      file_name: fileName,
      size: fileSize,
      mime_type: mimeType
    });
  } catch (error: any) {
    console.error('Error handling media upload:', error);
    return NextResponse.json(
      { success: false, error: 'Internal Server Error', message: error.message },
      { status: 500 }
    );
  }
}
