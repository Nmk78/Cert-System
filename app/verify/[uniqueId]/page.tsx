'use client';

import { useEffect, useState } from 'react';
import { useQuery, useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import Image from 'next/image';
import Link from 'next/link';

interface CertificateData {
  _id: string;
  uniqueId: string;
  recipientName: string;
  courseName: string;
  completionDate: number;
  instructorName?: string;
  verificationUrl: string;
  digitalSignature?: string;
  isRevoked: boolean;
  revokedReason?: string;
  viewCount: number;
  downloadCount: number;
  createdAt: number;
  thumbnailUrl?: string;
  qrCodeDataUrl?: string;
}

export default function VerifyPage({
  params,
}: {
  params: { uniqueId: string };
}) {
  const [shareUrls, setShareUrls] = useState<Record<string, string> | null>(null);
  const [downloadUrls, setDownloadUrls] = useState<Record<string, string> | null>(null);
  const [isLoadingShare, setIsLoadingShare] = useState(false);

  const certificate = useQuery(api.certificates.getByUniqueId, {
    uniqueId: params.uniqueId,
  }) as CertificateData | null | undefined;

  const incrementView = useMutation(api.certificates.incrementViewCount);
  const recordVerification = useMutation(api.certificates.recordVerification);

  useEffect(() => {
    if (certificate?._id) {
      incrementView({ id: certificate._id as any });
      recordVerification({ certificateId: certificate._id as any });
    }
  }, [certificate?._id]);

  useEffect(() => {
    const fetchShareUrls = async () => {
      setIsLoadingShare(true);
      try {
        const response = await fetch(
          `/api/certificates/${params.uniqueId}/share`
        );
        const data = await response.json();
        setShareUrls(data.shareLinks);
      } catch (error) {
        console.error('Failed to fetch share URLs:', error);
      }
      setIsLoadingShare(false);
    };

    const fetchDownloadUrls = async () => {
      try {
        const response = await fetch(`/api/certificates/${params.uniqueId}`);
        const data = await response.json();
        setDownloadUrls(data.directDownloadUrls);
      } catch (error) {
        console.error('Failed to fetch download URLs:', error);
      }
    };

    fetchShareUrls();
    fetchDownloadUrls();
  }, [params.uniqueId]);

  if (certificate === undefined) {
    return (
      <main className="min-h-screen bg-gradient-to-b from-gray-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-gray-600">Verifying certificate...</p>
        </div>
      </main>
    );
  }

  if (certificate === null) {
    return (
      <main className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-xl mx-auto text-center">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg
                className="w-10 h-10 text-red-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              Certificate Not Found
            </h1>
            <p className="text-gray-600 mb-8">
              The certificate with ID <strong>{params.uniqueId}</strong> could
              not be found. Please check the ID and try again.
            </p>
            <Link
              href="/verify"
              className="inline-flex items-center px-6 py-3 bg-gray-900 text-white font-semibold rounded-xl hover:bg-gray-800 transition-colors"
            >
              Try Another ID
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const isValid = !certificate.isRevoked;
  const formattedDate = new Date(certificate.completionDate).toLocaleDateString(
    'en-US',
    {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }
  );

  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-3xl mx-auto">
          {/* Status Banner */}
          <div
            className={`mb-8 p-4 rounded-xl ${
              isValid
                ? 'bg-green-50 border border-green-200'
                : 'bg-red-50 border border-red-200'
            }`}
          >
            <div className="flex items-center">
              {isValid ? (
                <>
                  <svg
                    className="w-8 h-8 text-green-600 mr-3"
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
                  <div>
                    <h2 className="text-lg font-semibold text-green-800">
                      Certificate Verified
                    </h2>
                    <p className="text-green-700 text-sm">
                      This is a valid and authentic certificate.
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <svg
                    className="w-8 h-8 text-red-600 mr-3"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                    />
                  </svg>
                  <div>
                    <h2 className="text-lg font-semibold text-red-800">
                      Certificate Revoked
                    </h2>
                    <p className="text-red-700 text-sm">
                      {certificate.revokedReason ||
                        'This certificate has been revoked.'}
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Certificate Preview */}
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-8">
            {certificate.thumbnailUrl && (
              <div className="relative aspect-[1200/850] bg-gray-100">
                <Image
                  src={certificate.thumbnailUrl}
                  alt="Certificate Preview"
                  fill
                  className="object-contain"
                />
              </div>
            )}

            <div className="p-8">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">
                    Recipient
                  </h3>
                  <p className="text-xl font-semibold text-gray-900">
                    {certificate.recipientName}
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">
                    Course
                  </h3>
                  <p className="text-xl font-semibold text-gray-900">
                    {certificate.courseName}
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">
                    Completion Date
                  </h3>
                  <p className="text-lg text-gray-800">{formattedDate}</p>
                </div>
                {certificate.instructorName && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-1">
                      Instructor
                    </h3>
                    <p className="text-lg text-gray-800">
                      {certificate.instructorName}
                    </p>
                  </div>
                )}
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">
                    Certificate ID
                  </h3>
                  <p className="text-sm font-mono text-gray-700 bg-gray-100 px-3 py-1 rounded inline-block">
                    {certificate.uniqueId}
                  </p>
                </div>
                {certificate.digitalSignature && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-1">
                      Digital Signature
                    </h3>
                    <p className="text-xs font-mono text-gray-500 truncate">
                      {certificate.digitalSignature}
                    </p>
                  </div>
                )}
              </div>

              {/* Stats */}
              <div className="mt-8 pt-6 border-t border-gray-100 flex items-center gap-8 text-sm text-gray-500">
                <div className="flex items-center">
                  <svg
                    className="w-5 h-5 mr-2"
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
                  {certificate.viewCount} views
                </div>
                <div className="flex items-center">
                  <svg
                    className="w-5 h-5 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                    />
                  </svg>
                  {certificate.downloadCount} downloads
                </div>
              </div>
            </div>
          </div>

          {/* Download Section */}
          {downloadUrls && (
            <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Download Certificate
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Object.entries(downloadUrls).map(([format, url]) => (
                  <a
                    key={format}
                    href={url}
                    className="flex flex-col items-center p-4 border border-gray-200 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all"
                  >
                    <svg
                      className="w-8 h-8 text-gray-600 mb-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                      />
                    </svg>
                    <span className="font-medium text-gray-900 uppercase">
                      {format}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Share Section */}
          {shareUrls && (
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Share Certificate
              </h3>

              {/* QR Code */}
              {certificate.qrCodeDataUrl && (
                <div className="flex justify-center mb-6">
                  <div className="p-4 bg-white border border-gray-200 rounded-xl">
                    <Image
                      src={certificate.qrCodeDataUrl}
                      alt="QR Code"
                      width={150}
                      height={150}
                    />
                    <p className="text-xs text-gray-500 text-center mt-2">
                      Scan to verify
                    </p>
                  </div>
                </div>
              )}

              {/* Copy Link */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Share Link
                </label>
                <div className="flex">
                  <input
                    type="text"
                    readOnly
                    value={shareUrls.direct}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-l-lg bg-gray-50 text-sm"
                  />
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(shareUrls.direct);
                    }}
                    className="px-4 py-2 bg-gray-900 text-white font-medium rounded-r-lg hover:bg-gray-800 transition-colors"
                  >
                    Copy
                  </button>
                </div>
              </div>

              {/* Social Share */}
              <div className="flex flex-wrap gap-3">
                <a
                  href={shareUrls.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center px-4 py-2 bg-blue-700 text-white rounded-lg hover:bg-blue-800 transition-colors"
                >
                  <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                  </svg>
                  LinkedIn
                </a>
                <a
                  href={shareUrls.twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors"
                >
                  <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                  Twitter
                </a>
                <a
                  href={shareUrls.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                  Facebook
                </a>
                <a
                  href={shareUrls.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                  </svg>
                  WhatsApp
                </a>
                <a
                  href={shareUrls.email}
                  className="flex items-center px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                >
                  <svg
                    className="w-5 h-5 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                  Email
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
