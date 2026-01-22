'use client';

import Link from 'next/link';

interface ViewButtonProps {
  viewPath: string;
}

export default function ViewButton({ viewPath }: ViewButtonProps) {
  return (
    <Link
      href={viewPath}
      className="fixed bottom-8 right-8 z-50 bg-primary-500 hover:bg-primary-600 text-neutral-900 font-semibold px-6 py-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 flex items-center gap-2 no-underline group"
      title="View the published page"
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
          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
        />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
        />
      </svg>
      <span className="hidden sm:inline">View Page</span>
      <span className="sm:hidden">View</span>
    </Link>
  );
}
