import { NextRequest, NextResponse } from 'next/server';
import { getSignedDownloadUrl, generateCertificateKey, generateThumbnailKey } from '@/lib/r2';

export async function GET(
  request: NextRequest,
  { params }: { params: { uniqueId: string } }
) {
  try {
    const { uniqueId } = params;

    // Generate signed URLs for all formats
    const [pngUrl, jpegUrl, webpUrl, pdfUrl, thumbnailUrl] = await Promise.all([
      getSignedDownloadUrl(generateCertificateKey(uniqueId, 'png'), 3600),
      getSignedDownloadUrl(generateCertificateKey(uniqueId, 'jpg'), 3600),
      getSignedDownloadUrl(generateCertificateKey(uniqueId, 'webp'), 3600),
      getSignedDownloadUrl(generateCertificateKey(uniqueId, 'pdf'), 3600),
      getSignedDownloadUrl(generateThumbnailKey(uniqueId), 3600),
    ]);

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    return NextResponse.json({
      uniqueId,
      verificationUrl: `${baseUrl}/verify/${uniqueId}`,
      downloadUrls: {
        png: pngUrl,
        jpeg: jpegUrl,
        webp: webpUrl,
        pdf: pdfUrl,
      },
      thumbnailUrl,
      directDownloadUrls: {
        png: `${baseUrl}/api/certificates/${uniqueId}/download?format=png`,
        jpeg: `${baseUrl}/api/certificates/${uniqueId}/download?format=jpg`,
        webp: `${baseUrl}/api/certificates/${uniqueId}/download?format=webp`,
        pdf: `${baseUrl}/api/certificates/${uniqueId}/download?format=pdf`,
      },
    });
  } catch (error) {
    console.error('Error fetching certificate:', error);
    return NextResponse.json(
      { error: 'Certificate not found' },
      { status: 404 }
    );
  }
}
