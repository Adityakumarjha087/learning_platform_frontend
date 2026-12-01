import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Admin dashboard | Learning Platform',
  description: 'Manage courses, chapters and enrolled students.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
