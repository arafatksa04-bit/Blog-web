import type { Metadata } from 'next';

// The contact page is a client component and cannot export metadata itself.
export const metadata: Metadata = {
  title: 'Contact ArthoVerse',
  description: 'Get in touch with the ArthoVerse editorial team — feedback, corrections, partnerships, and press enquiries.',
  alternates: { canonical: 'https://arthoverse.vercel.app/contact' }
};

export default function ContactLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
