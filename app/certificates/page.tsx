'use client';

import { useState } from 'react';
import { useQuery, useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import Link from 'next/link';

interface CertificateFormData {
  recipientName: string;
  recipientEmail: string;
  courseName: string;
  courseDescription: string;
  instructorName: string;
  completionDate: string;
}

export default function CertificatesPage() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedCertificate, setGeneratedCertificate] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<CertificateFormData>({
    recipientName: '',
    recipientEmail: '',
    courseName: '',
    courseDescription: '',
    instructorName: '',
    completionDate: new Date().toISOString().split('T')[0],
  });

  const certificates = useQuery(api.certificates.list, { limit: 20 });
  const createMember = useMutation(api.members.create);
  const createCourse = useMutation(api.courses.create);
  const createCertificate = useMutation(api.certificates.create);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    setError(null);

    try {
      // 1. Create or get member
      const memberId = await createMember({
        name: formData.recipientName,
        email: formData.recipientEmail,
      });

      // 2. Create course
      const courseId = await createCourse({
        title: formData.courseName,
        description: formData.courseDescription,
        instructorName: formData.instructorName,
      });

      // 3. Generate certificate via API
      const response = await fetch('/api/certificates/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          memberId,
          courseId,
          recipientName: formData.recipientName,
          courseName: formData.courseName,
          completionDate: new Date(formData.completionDate).toISOString(),
          instructorName: formData.instructorName,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate certificate');
      }

      const data = await response.json();

      // 4. Save certificate to Convex
      await createCertificate({
        memberId,
        courseId,
        uniqueId: data.certificate.uniqueId,
        recipientName: formData.recipientName,
        courseName: formData.courseName,
        completionDate: new Date(formData.completionDate).getTime(),
        instructorName: formData.instructorName,
        fileKey: data.certificate.files.png.key,
        fileName: `certificate_${data.certificate.uniqueId}.png`,
        fileUrl: data.certificate.files.png.url,
        thumbnailKey: data.certificate.files.thumbnail.key,
        thumbnailUrl: data.certificate.files.thumbnail.url,
        qrCodeDataUrl: data.certificate.qrCodeDataUrl,
        verificationUrl: data.certificate.verificationUrl,
        digitalSignature: data.certificate.digitalSignature,
        metadata: {
          generatedFormats: data.certificate.metadata.generatedFormats,
        },
      });

      setGeneratedCertificate(data.certificate);
      setFormData({
        recipientName: '',
        recipientEmail: '',
        courseName: '',
        courseDescription: '',
        instructorName: '',
        completionDate: new Date().toISOString().split('T')[0],
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="container mx-auto px-4 py-16">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">Certificates</h1>
            <p className="text-gray-600 mt-2">
              Generate and manage digital certificates
            </p>
          </div>
          <Link
            href="/"
            className="text-gray-600 hover:text-gray-900 transition-colors"
          >
            Back to Home
          </Link>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Generation Form */}
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">
              Generate New Certificate
            </h2>

            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700">
                {error}
              </div>
            )}

            {generatedCertificate && (
              <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl">
                <h3 className="font-semibold text-green-800 mb-2">
                  Certificate Generated!
                </h3>
                <p className="text-sm text-green-700 mb-3">
                  ID: {generatedCertificate.uniqueId}
                </p>
                <div className="flex gap-3">
                  <Link
                    href={`/verify/${generatedCertificate.uniqueId}`}
                    className="text-sm px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    View Certificate
                  </Link>
                  <a
                    href={generatedCertificate.files.pdf.url}
                    className="text-sm px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors"
                  >
                    Download PDF
                  </a>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Recipient Name *
                  </label>
                  <input
                    type="text"
                    name="recipientName"
                    value={formData.recipientName}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="John Doe"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Recipient Email *
                  </label>
                  <input
                    type="email"
                    name="recipientEmail"
                    value={formData.recipientEmail}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="john@example.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Course Name *
                </label>
                <input
                  type="text"
                  name="courseName"
                  value={formData.courseName}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Introduction to Web Development"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Course Description
                </label>
                <textarea
                  name="courseDescription"
                  value={formData.courseDescription}
                  onChange={handleInputChange}
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="A comprehensive course covering..."
                />
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Instructor Name
                  </label>
                  <input
                    type="text"
                    name="instructorName"
                    value={formData.instructorName}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Jane Smith"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Completion Date *
                  </label>
                  <input
                    type="date"
                    name="completionDate"
                    value={formData.completionDate}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isGenerating}
                className="w-full py-4 px-6 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
              >
                {isGenerating ? (
                  <span className="flex items-center justify-center">
                    <svg
                      className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Generating...
                  </span>
                ) : (
                  'Generate Certificate'
                )}
              </button>
            </form>
          </div>

          {/* Recent Certificates */}
          <div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">
              Recent Certificates
            </h2>

            {certificates === undefined ? (
              <div className="text-center py-12">
                <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto" />
              </div>
            ) : certificates.length === 0 ? (
              <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
                <svg
                  className="w-16 h-16 text-gray-300 mx-auto mb-4"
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
                <p className="text-gray-500">No certificates yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {certificates.map((cert: any) => (
                  <Link
                    key={cert._id}
                    href={`/verify/${cert.uniqueId}`}
                    className="block bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">
                          {cert.recipientName}
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          {cert.courseName}
                        </p>
                        <p className="text-xs text-gray-400 mt-2 font-mono">
                          {cert.uniqueId}
                        </p>
                      </div>
                      <div className="flex items-center">
                        {cert.isRevoked ? (
                          <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded-full">
                            Revoked
                          </span>
                        ) : (
                          <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                            Active
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="mt-4 flex items-center text-xs text-gray-500 gap-4">
                      <span>
                        {new Date(cert.completionDate).toLocaleDateString()}
                      </span>
                      <span>{cert.viewCount} views</span>
                      <span>{cert.downloadCount} downloads</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
