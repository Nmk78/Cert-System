'use client';

import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Certificate System
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Generate, verify, and share digital certificates with QR codes,
            multiple download formats, and public verification.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <Link
            href="/certificates"
            className="group p-8 bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all border border-gray-100"
          >
            <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center mb-6 group-hover:bg-blue-200 transition-colors">
              <svg
                className="w-7 h-7 text-blue-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Generate Certificates
            </h2>
            <p className="text-gray-600">
              Create beautiful certificates with customizable templates, QR
              codes, and digital signatures.
            </p>
          </Link>

          <Link
            href="/verify"
            className="group p-8 bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all border border-gray-100"
          >
            <div className="w-14 h-14 bg-green-100 rounded-xl flex items-center justify-center mb-6 group-hover:bg-green-200 transition-colors">
              <svg
                className="w-7 h-7 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Verify Certificates
            </h2>
            <p className="text-gray-600">
              Verify certificate authenticity using unique IDs or QR codes. Public
              verification page included.
            </p>
          </Link>

          <Link
            href="/templates"
            className="group p-8 bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all border border-gray-100"
          >
            <div className="w-14 h-14 bg-purple-100 rounded-xl flex items-center justify-center mb-6 group-hover:bg-purple-200 transition-colors">
              <svg
                className="w-7 h-7 text-purple-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z"
                />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Manage Templates
            </h2>
            <p className="text-gray-600">
              Design and customize certificate templates with drag-and-drop
              fields and watermarks.
            </p>
          </Link>
        </div>

        <div className="mt-16 text-center">
          <h3 className="text-2xl font-semibold text-gray-900 mb-8">
            Features
          </h3>
          <div className="grid md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            {[
              { icon: '📄', title: 'Multiple Formats', desc: 'PDF, PNG, JPEG, WebP' },
              { icon: '🔐', title: 'Digital Signature', desc: 'SHA-256 verification' },
              { icon: '📱', title: 'QR Codes', desc: 'Scan to verify instantly' },
              { icon: '🔗', title: 'Share Links', desc: 'Social media integration' },
            ].map((feature, i) => (
              <div key={i} className="p-4 bg-white rounded-xl border border-gray-100">
                <div className="text-3xl mb-2">{feature.icon}</div>
                <h4 className="font-medium text-gray-900">{feature.title}</h4>
                <p className="text-sm text-gray-500">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
