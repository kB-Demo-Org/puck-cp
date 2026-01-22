'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';

export default function EditButton() {
  const pathname = usePathname();

  // Don't show on /edit pages or editor-specific routes
  if (pathname?.includes('/edit')) {
    return null;
  }

  // Handle root path specially, otherwise append /edit
  const editUrl = pathname === '/' ? '/edit' : `${pathname}/edit`;

  return (
    <Link
      href={editUrl}
      className="fixed bottom-8 right-8 z-50 bg-primary-500 hover:bg-primary-600 text-neutral-900 font-semibold px-6 py-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 flex items-center gap-2 no-underline group"
      title="Edit this page in Puck Editor"
    >
      <svg
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
        />
      </svg>
      <span className="hidden sm:inline">Edit Page</span>
      <span className="sm:hidden">Edit</span>
    </Link>
  );
}
