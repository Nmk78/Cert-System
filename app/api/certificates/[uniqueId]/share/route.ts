import { NextRequest, NextResponse } from 'next/server';
import QRCode from 'qrcode';

export async function GET(
  request: NextRequest,
  { params }: { params: { uniqueId: string } }
) {
  try {
    const { uniqueId } = params;
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const verificationUrl = `${baseUrl}/verify/${uniqueId}`;

    // Generate QR code as data URL
    const qrCodeDataUrl = await QRCode.toDataURL(verificationUrl, {
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#ffffff',
      },
      errorCorrectionLevel: 'H',
    });

    // Generate shareable links
    const shareLinks = {
      direct: verificationUrl,
      twitter: `https://twitter.com/intent/tweet?text=Check%20out%20my%20certificate!&url=${encodeURIComponent(verificationUrl)}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(verificationUrl)}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(verificationUrl)}`,
      whatsapp: `https://api.whatsapp.com/send?text=Check%20out%20my%20certificate!%20${encodeURIComponent(verificationUrl)}`,
      email: `mailto:?subject=Check%20out%20my%20certificate&body=I%20earned%20this%20certificate!%20${encodeURIComponent(verificationUrl)}`,
    };

    return NextResponse.json({
      uniqueId,
      verificationUrl,
      qrCodeDataUrl,
      shareLinks,
      embedCode: `<iframe src="${verificationUrl}/embed" width="600" height="400" frameborder="0"></iframe>`,
    });
  } catch (error) {
    console.error('Share error:', error);
    return NextResponse.json(
      { error: 'Failed to generate share links' },
      { status: 500 }
    );
  }
}
