import Link from 'next/link';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-neutral-900 text-neutral-300 mt-auto">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Column */}
          <div className="md:col-span-1">
            <h3 className="text-white font-bold text-lg mb-4">
              Content Publisher
            </h3>
            <p className="text-sm text-neutral-400 leading-relaxed">
              Powerful headless CMS integrated with Puck's visual page builder.
            </p>
          </div>

          {/* Product Column */}
          <div>
            <h4 className="text-white font-semibold mb-4">Product</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/" className="hover:text-primary-500 transition-colors no-underline">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/articles" className="hover:text-primary-500 transition-colors no-underline">
                  Articles
                </Link>
              </li>
              <li>
                <Link href="/test-components" className="hover:text-primary-500 transition-colors no-underline">
                  Components
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources Column */}
          <div>
            <h4 className="text-white font-semibold mb-4">Resources</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href="https://docs.content.pantheon.io"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-primary-500 transition-colors no-underline"
                >
                  Documentation
                </a>
              </li>
              <li>
                <a
                  href="https://puckeditor.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-primary-500 transition-colors no-underline"
                >
                  Puck Editor
                </a>
              </li>
              <li>
                <a
                  href="https://pantheon.io"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-primary-500 transition-colors no-underline"
                >
                  Pantheon
                </a>
              </li>
            </ul>
          </div>

          {/* Company Column */}
          <div>
            <h4 className="text-white font-semibold mb-4">Company</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href="https://pantheon.io/about"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-primary-500 transition-colors no-underline"
                >
                  About
                </a>
              </li>
              <li>
                <a
                  href="https://pantheon.io/contact"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-primary-500 transition-colors no-underline"
                >
                  Contact Sales
                </a>
              </li>
              <li>
                <a
                  href="https://pantheon.io/careers"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-primary-500 transition-colors no-underline"
                >
                  Careers
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-neutral-800 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-neutral-500">
            © {currentYear} Pantheon Systems, Inc. All rights reserved.
          </p>
          <div className="flex gap-6 text-sm">
            <a
              href="https://pantheon.io/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-neutral-500 hover:text-primary-500 transition-colors no-underline"
            >
              Privacy
            </a>
            <a
              href="https://pantheon.io/terms"
              target="_blank"
              rel="noopener noreferrer"
              className="text-neutral-500 hover:text-primary-500 transition-colors no-underline"
            >
              Terms
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
