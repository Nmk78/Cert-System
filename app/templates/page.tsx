'use client';

import { useState } from 'react';
import { useQuery, useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import Link from 'next/link';

interface TemplateField {
  type: string;
  x: number;
  y: number;
  fontSize?: number;
  fontFamily?: string;
  fontColor?: string;
  fontWeight?: string;
  textAlign?: 'left' | 'center' | 'right';
  maxWidth?: number;
  content?: string;
}

export default function TemplatesPage() {
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    backgroundImageUrl: '',
    width: 1200,
    height: 850,
  });

  const templates = useQuery(api.templates.list, {});
  const createTemplate = useMutation(api.templates.create);
  const setActive = useMutation(api.templates.setActive);
  const removeTemplate = useMutation(api.templates.remove);

  const defaultFields: TemplateField[] = [
    {
      type: 'customText',
      content: 'CERTIFICATE OF COMPLETION',
      x: 600,
      y: 100,
      fontSize: 42,
      fontWeight: 'bold',
      fontColor: '#1a365d',
      textAlign: 'center',
    },
    {
      type: 'customText',
      content: 'This is to certify that',
      x: 600,
      y: 200,
      fontSize: 18,
      fontColor: '#4a5568',
      textAlign: 'center',
    },
    {
      type: 'recipientName',
      x: 600,
      y: 280,
      fontSize: 36,
      fontWeight: 'bold',
      fontColor: '#2d3748',
      textAlign: 'center',
    },
    {
      type: 'customText',
      content: 'has successfully completed',
      x: 600,
      y: 360,
      fontSize: 18,
      fontColor: '#4a5568',
      textAlign: 'center',
    },
    {
      type: 'courseName',
      x: 600,
      y: 430,
      fontSize: 28,
      fontWeight: 'bold',
      fontColor: '#2b6cb0',
      textAlign: 'center',
      maxWidth: 800,
    },
    {
      type: 'completionDate',
      x: 600,
      y: 520,
      fontSize: 16,
      fontColor: '#718096',
      textAlign: 'center',
    },
    {
      type: 'certificateId',
      x: 600,
      y: 780,
      fontSize: 12,
      fontColor: '#a0aec0',
      textAlign: 'center',
    },
    {
      type: 'qrCode',
      x: 1050,
      y: 700,
    },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);

    try {
      await createTemplate({
        name: formData.name,
        description: formData.description,
        backgroundImageUrl: formData.backgroundImageUrl,
        width: formData.width,
        height: formData.height,
        fields: defaultFields as any,
        isActive: true,
      });

      setFormData({
        name: '',
        description: '',
        backgroundImageUrl: '',
        width: 1200,
        height: 850,
      });
    } catch (error) {
      console.error('Failed to create template:', error);
    } finally {
      setIsCreating(false);
    }
  };

  const handleToggleActive = async (id: any, isActive: boolean) => {
    await setActive({ id, isActive: !isActive });
  };

  const handleDelete = async (id: any) => {
    if (confirm('Are you sure you want to delete this template?')) {
      await removeTemplate({ id });
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="container mx-auto px-4 py-16">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">Templates</h1>
            <p className="text-gray-600 mt-2">
              Create and manage certificate templates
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
          {/* Create Template Form */}
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">
              Create New Template
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Template Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, name: e.target.value }))
                  }
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Professional Certificate"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="A professional certificate template..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Background Image URL *
                </label>
                <input
                  type="url"
                  value={formData.backgroundImageUrl}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      backgroundImageUrl: e.target.value,
                    }))
                  }
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="https://example.com/background.png"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Recommended size: 1200x850 pixels
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Width (px)
                  </label>
                  <input
                    type="number"
                    value={formData.width}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        width: parseInt(e.target.value),
                      }))
                    }
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Height (px)
                  </label>
                  <input
                    type="number"
                    value={formData.height}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        height: parseInt(e.target.value),
                      }))
                    }
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="p-4 bg-purple-50 rounded-xl">
                <h4 className="font-medium text-purple-900 mb-2">
                  Default Fields Included:
                </h4>
                <ul className="text-sm text-purple-700 space-y-1">
                  <li>- Certificate title</li>
                  <li>- Recipient name (dynamic)</li>
                  <li>- Course name (dynamic)</li>
                  <li>- Completion date (dynamic)</li>
                  <li>- Certificate ID (dynamic)</li>
                  <li>- QR code for verification</li>
                </ul>
              </div>

              <button
                type="submit"
                disabled={isCreating}
                className="w-full py-4 px-6 bg-purple-600 text-white font-semibold rounded-xl hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
              >
                {isCreating ? 'Creating...' : 'Create Template'}
              </button>
            </form>
          </div>

          {/* Templates List */}
          <div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">
              Existing Templates
            </h2>

            {templates === undefined ? (
              <div className="text-center py-12">
                <div className="animate-spin w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full mx-auto" />
              </div>
            ) : templates.length === 0 ? (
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
                    d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z"
                  />
                </svg>
                <p className="text-gray-500">No templates yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {templates.map((template: any) => (
                  <div
                    key={template._id}
                    className="bg-white rounded-xl shadow-md p-6"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-gray-900">
                          {template.name}
                        </h3>
                        {template.description && (
                          <p className="text-sm text-gray-600 mt-1">
                            {template.description}
                          </p>
                        )}
                        <p className="text-xs text-gray-400 mt-2">
                          {template.width}x{template.height} •{' '}
                          {template.fields.length} fields
                        </p>
                      </div>
                      <span
                        className={`px-2 py-1 text-xs font-medium rounded-full ${
                          template.isActive
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {template.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>

                    <div className="mt-4 flex gap-2">
                      <button
                        onClick={() =>
                          handleToggleActive(template._id, template.isActive)
                        }
                        className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                      >
                        {template.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                      <button
                        onClick={() => handleDelete(template._id)}
                        className="px-3 py-1.5 text-sm font-medium text-red-700 bg-red-100 rounded-lg hover:bg-red-200 transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
