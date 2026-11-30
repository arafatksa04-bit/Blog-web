import { ImageResponse } from '@vercel/og';
import { NextRequest } from 'next/server';

export const runtime = 'edge';
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const title = (searchParams.get('title') || 'Ideas for work, money, and better living').slice(0, 180);
  const category = (searchParams.get('category') || 'ArthoVerse').slice(0, 60);
  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '64px', color: 'white', background: 'linear-gradient(135deg,#071426 0%,#123c75 55%,#16235a 100%)', fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', fontSize: 28, fontWeight: 700, color: '#93c5fd' }}>ARTHOVERSE <span style={{ marginLeft: 18, color: '#cbd5e1', fontSize: 23 }}>· {category}</span></div>
      <div style={{ display: 'flex', fontSize: 62, fontWeight: 800, lineHeight: 1.12, letterSpacing: '-2px', maxWidth: 1050 }}>{title}</div>
      <div style={{ display: 'flex', fontSize: 24, color: '#cbd5e1' }}>Make Money, Learn Tech, Live Better</div>
    </div>,
    { width: 1200, height: 630 }
  ) as unknown as Response;
}
