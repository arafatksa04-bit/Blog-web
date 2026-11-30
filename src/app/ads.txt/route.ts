import { NextResponse } from 'next/server';
import { isRealAdsenseClientId } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function GET() {
  const clientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || '';

  // No real AdSense ID yet: 404 instead of serving a fake publisher ID.
  // The old route defaulted to a demo pub ID (pub-9876543210123456) listed
  // as DIRECT — a false declaration that could get the account flagged.
  // Set NEXT_PUBLIC_ADSENSE_CLIENT_ID in Vercel to a real AdSense client ID
  // and this route serves the real ads.txt.
  if (!isRealAdsenseClientId(clientId)) {
    return new NextResponse('# ads.txt is not configured yet: no real AdSense publisher ID is set.\n', {
      status: 404,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' }
    });
  }

  // Strip ca- prefix if present for pub ID format
  const pubId = clientId.replace('ca-', '');

  const content = `# Google AdSense Authorized Digital Sellers
google.com, ${pubId}, DIRECT, f08c47fec0942fa0
`;

  return new NextResponse(content, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=86400'
    }
  });
}
