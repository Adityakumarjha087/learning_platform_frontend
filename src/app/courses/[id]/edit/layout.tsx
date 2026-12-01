import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Edit course | Learning Platform',
  description: 'Update the details of a course.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
