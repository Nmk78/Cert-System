import { NextRequest, NextResponse } from 'next/server';
import {
  generateCertificate,
  generateUniqueId,
  createDigitalSignature,
  CertificateTemplate,
  CertificateData,
  DEFAULT_TEMPLATE,
} from '@/lib/certificate-generator';
import {
  uploadToR2,
  generateCertificateKey,
  generateThumbnailKey,
} from '@/lib/r2';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      memberId,
      courseId,
      recipientName,
      courseName,
      completionDate,
      instructorName,
      template,
      backgroundImageUrl,
    } = body;

    if (!recipientName || !courseName) {
      return NextResponse.json(
        { error: 'Missing required fields: recipientName, courseName' },
        { status: 400 }
      );
    }

    const uniqueId = generateUniqueId();
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const verificationUrl = `${baseUrl}/verify/${uniqueId}`;

    const certificateData: CertificateData = {
      recipientName,
      courseName,
      completionDate: completionDate ? new Date(completionDate) : new Date(),
      certificateId: uniqueId,
      instructorName,
      verificationUrl,
    };

    // Use provided template or default
    const certificateTemplate: CertificateTemplate = template || {
      ...DEFAULT_TEMPLATE,
      backgroundImageUrl:
        backgroundImageUrl ||
        'https://via.placeholder.com/1200x850/f8f9fa/333333?text=Certificate+Background',
    };

    // Generate all certificate formats
    const generated = await generateCertificate(
      certificateTemplate,
      certificateData
    );

    // Upload to R2
    const [pngResult, jpegResult, webpResult, pdfResult, thumbnailResult] =
      await Promise.all([
        uploadToR2(
          generated.pngBuffer,
          generateCertificateKey(uniqueId, 'png'),
          'image/png'
        ),
        uploadToR2(
          generated.jpegBuffer,
          generateCertificateKey(uniqueId, 'jpg'),
          'image/jpeg'
        ),
        uploadToR2(
          generated.webpBuffer,
          generateCertificateKey(uniqueId, 'webp'),
          'image/webp'
        ),
        uploadToR2(
          generated.pdfBuffer,
          generateCertificateKey(uniqueId, 'pdf'),
          'application/pdf'
        ),
        uploadToR2(
          generated.thumbnailBuffer,
          generateThumbnailKey(uniqueId),
          'image/png'
        ),
      ]);

    // Create digital signature
    const digitalSignature = createDigitalSignature(certificateData);

    return NextResponse.json({
      success: true,
      certificate: {
        uniqueId,
        verificationUrl,
        digitalSignature,
        qrCodeDataUrl: generated.qrCodeDataUrl,
        files: {
          png: pngResult,
          jpeg: jpegResult,
          webp: webpResult,
          pdf: pdfResult,
          thumbnail: thumbnailResult,
        },
        metadata: {
          memberId,
          courseId,
          recipientName,
          courseName,
          completionDate: certificateData.completionDate.toISOString(),
          instructorName,
          generatedFormats: ['png', 'jpeg', 'webp', 'pdf'],
        },
      },
    });
  } catch (error) {
    console.error('Certificate generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate certificate', details: String(error) },
      { status: 500 }
    );
  }
}
