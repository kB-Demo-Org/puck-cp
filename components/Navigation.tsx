'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Navigation() {
  const pathname = usePathname();

  const isActive = (path: string) => {
    if (path === '/') {
      return pathname === '/';
    }
    return pathname.startsWith(path);
  };

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/test-components', label: 'Components' },
    { href: '/articles', label: 'Articles' },
  ];

  return (
    <nav className="border-b border-neutral-200 bg-white sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo/Brand */}
          <Link
            href="/"
            className="text-lg font-bold text-neutral-900 no-underline hover:text-primary-500 transition-colors"
          >
            Content Publisher + Puck
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`
                  text-sm font-medium no-underline transition-colors relative
                  ${isActive(link.href)
                    ? 'text-primary-500'
                    : 'text-neutral-600 hover:text-neutral-900'
                  }
                `}
              >
                {link.label}
                {isActive(link.href) && (
                  <span className="absolute -bottom-[17px] left-0 right-0 h-0.5 bg-primary-500" />
                )}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}
