'use client';

import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import Image from 'next/image';

interface CertificateData {
  uniqueId: string;
  recipientName: string;
  courseName: string;
  completionDate: number;
  isRevoked: boolean;
  thumbnailUrl?: string;
}

export default function EmbedPage({
  params,
}: {
  params: { uniqueId: string };
}) {
  const certificate = useQuery(api.certificates.getByUniqueId, {
    uniqueId: params.uniqueId,
  }) as CertificateData | null | undefined;

  if (certificate === undefined) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-50">
        <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (certificate === null) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-50">
        <p className="text-gray-500">Certificate not found</p>
      </div>
    );
  }

  const isValid = !certificate.isRevoked;

  return (
    <div className="w-full h-full bg-white p-4">
      <div className="flex items-start gap-4">
        {certificate.thumbnailUrl && (
          <div className="w-32 h-24 relative flex-shrink-0">
            <Image
              src={certificate.thumbnailUrl}
              alt="Certificate"
              fill
              className="object-contain rounded"
            />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            {isValid ? (
              <svg
                className="w-5 h-5 text-green-600 flex-shrink-0"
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
            ) : (
              <svg
                className="w-5 h-5 text-red-600 flex-shrink-0"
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
            )}
            <span
              className={`text-sm font-medium ${isValid ? 'text-green-700' : 'text-red-700'}`}
            >
              {isValid ? 'Verified' : 'Revoked'}
            </span>
          </div>
          <h3 className="font-semibold text-gray-900 truncate">
            {certificate.recipientName}
          </h3>
          <p className="text-sm text-gray-600 truncate">{certificate.courseName}</p>
          <p className="text-xs text-gray-400 mt-1">
            {new Date(certificate.completionDate).toLocaleDateString()}
          </p>
        </div>
      </div>
    </div>
  );
}
