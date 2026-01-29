import { NextRequest, NextResponse } from 'next/server';
import { getFileFromR2, generateCertificateKey } from '@/lib/r2';

const MIME_TYPES: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  pdf: 'application/pdf',
};

const FILE_EXTENSIONS: Record<string, string> = {
  png: 'png',
  jpg: 'jpg',
  jpeg: 'jpg',
  webp: 'webp',
  pdf: 'pdf',
};

export async function GET(
  request: NextRequest,
  { params }: { params: { uniqueId: string } }
) {
  try {
    const { uniqueId } = params;
    const { searchParams } = new URL(request.url);
    const format = searchParams.get('format') || 'pdf';

    const normalizedFormat = format.toLowerCase();
    if (!MIME_TYPES[normalizedFormat]) {
      return NextResponse.json(
        { error: 'Invalid format. Supported formats: png, jpg, webp, pdf' },
        { status: 400 }
      );
    }

    const fileKey = generateCertificateKey(
      uniqueId,
      FILE_EXTENSIONS[normalizedFormat]
    );
    const fileBuffer = await getFileFromR2(fileKey);

    const filename = `certificate_${uniqueId}.${FILE_EXTENSIONS[normalizedFormat]}`;

    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        'Content-Type': MIME_TYPES[normalizedFormat],
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Content-Length': fileBuffer.length.toString(),
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch (error) {
    console.error('Download error:', error);
    return NextResponse.json(
      { error: 'Certificate not found or download failed' },
      { status: 404 }
    );
  }
}
