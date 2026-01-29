import { createCanvas, loadImage, registerFont, Canvas, CanvasRenderingContext2D } from 'canvas';
import QRCode from 'qrcode';
import sharp from 'sharp';

export interface CertificateField {
  type:
    | 'recipientName'
    | 'courseName'
    | 'completionDate'
    | 'certificateId'
    | 'instructorName'
    | 'qrCode'
    | 'customText';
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

export interface WatermarkConfig {
  text?: string;
  imageUrl?: string;
  opacity: number;
  position: 'center' | 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
}

export interface CertificateTemplate {
  backgroundImageUrl: string;
  width: number;
  height: number;
  fields: CertificateField[];
  watermark?: WatermarkConfig;
}

export interface CertificateData {
  recipientName: string;
  courseName: string;
  completionDate: Date;
  certificateId: string;
  instructorName?: string;
  verificationUrl: string;
}

export interface GeneratedCertificate {
  pngBuffer: Buffer;
  jpegBuffer: Buffer;
  webpBuffer: Buffer;
  pdfBuffer: Buffer;
  thumbnailBuffer: Buffer;
  qrCodeDataUrl: string;
}

function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

async function generateQRCode(url: string, size: number = 150): Promise<string> {
  return QRCode.toDataURL(url, {
    width: size,
    margin: 1,
    color: {
      dark: '#000000',
      light: '#ffffff',
    },
    errorCorrectionLevel: 'H',
  });
}

function getWatermarkPosition(
  position: WatermarkConfig['position'],
  canvasWidth: number,
  canvasHeight: number,
  elementWidth: number,
  elementHeight: number
): { x: number; y: number } {
  const padding = 50;
  switch (position) {
    case 'center':
      return {
        x: (canvasWidth - elementWidth) / 2,
        y: (canvasHeight - elementHeight) / 2,
      };
    case 'bottom-right':
      return {
        x: canvasWidth - elementWidth - padding,
        y: canvasHeight - elementHeight - padding,
      };
    case 'bottom-left':
      return {
        x: padding,
        y: canvasHeight - elementHeight - padding,
      };
    case 'top-right':
      return {
        x: canvasWidth - elementWidth - padding,
        y: padding,
      };
    case 'top-left':
      return {
        x: padding,
        y: padding,
      };
    default:
      return {
        x: (canvasWidth - elementWidth) / 2,
        y: (canvasHeight - elementHeight) / 2,
      };
  }
}

export async function generateCertificateImage(
  template: CertificateTemplate,
  data: CertificateData
): Promise<Canvas> {
  const canvas = createCanvas(template.width, template.height);
  const ctx = canvas.getContext('2d');

  // Load and draw background
  const backgroundImage = await loadImage(template.backgroundImageUrl);
  ctx.drawImage(backgroundImage, 0, 0, template.width, template.height);

  // Generate QR code
  const qrCodeDataUrl = await generateQRCode(data.verificationUrl, 150);
  const qrCodeImage = await loadImage(qrCodeDataUrl);

  // Draw each field
  for (const field of template.fields) {
    const fontSize = field.fontSize || 24;
    const fontFamily = field.fontFamily || 'Arial';
    const fontColor = field.fontColor || '#000000';
    const fontWeight = field.fontWeight || 'normal';
    const textAlign = field.textAlign || 'center';

    ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
    ctx.fillStyle = fontColor;
    ctx.textAlign = textAlign;
    ctx.textBaseline = 'middle';

    let text = '';
    switch (field.type) {
      case 'recipientName':
        text = data.recipientName;
        break;
      case 'courseName':
        text = data.courseName;
        break;
      case 'completionDate':
        text = formatDate(data.completionDate);
        break;
      case 'certificateId':
        text = data.certificateId;
        break;
      case 'instructorName':
        text = data.instructorName || '';
        break;
      case 'customText':
        text = field.content || '';
        break;
      case 'qrCode':
        ctx.drawImage(qrCodeImage, field.x - 75, field.y - 75, 150, 150);
        continue;
    }

    if (text && field.maxWidth) {
      wrapText(ctx, text, field.x, field.y, field.maxWidth, fontSize * 1.2);
    } else if (text) {
      ctx.fillText(text, field.x, field.y);
    }
  }

  // Apply watermark if configured
  if (template.watermark) {
    ctx.globalAlpha = template.watermark.opacity;

    if (template.watermark.text) {
      ctx.font = 'bold 48px Arial';
      ctx.fillStyle = '#808080';
      const metrics = ctx.measureText(template.watermark.text);
      const pos = getWatermarkPosition(
        template.watermark.position,
        template.width,
        template.height,
        metrics.width,
        48
      );
      ctx.fillText(template.watermark.text, pos.x + metrics.width / 2, pos.y + 24);
    } else if (template.watermark.imageUrl) {
      const watermarkImage = await loadImage(template.watermark.imageUrl);
      const pos = getWatermarkPosition(
        template.watermark.position,
        template.width,
        template.height,
        watermarkImage.width,
        watermarkImage.height
      );
      ctx.drawImage(watermarkImage, pos.x, pos.y);
    }

    ctx.globalAlpha = 1;
  }

  return canvas;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): void {
  const words = text.split(' ');
  let line = '';
  let currentY = y;

  for (const word of words) {
    const testLine = line + word + ' ';
    const metrics = ctx.measureText(testLine);

    if (metrics.width > maxWidth && line !== '') {
      ctx.fillText(line.trim(), x, currentY);
      line = word + ' ';
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line.trim(), x, currentY);
}

export async function generateCertificate(
  template: CertificateTemplate,
  data: CertificateData
): Promise<GeneratedCertificate> {
  const canvas = await generateCertificateImage(template, data);
  const pngBuffer = canvas.toBuffer('image/png');

  // Generate different formats using sharp
  const [jpegBuffer, webpBuffer, thumbnailBuffer] = await Promise.all([
    sharp(pngBuffer).jpeg({ quality: 90 }).toBuffer(),
    sharp(pngBuffer).webp({ quality: 90 }).toBuffer(),
    sharp(pngBuffer).resize(400, 283).png().toBuffer(),
  ]);

  // Generate PDF
  const pdfBuffer = await generatePDF(pngBuffer, template.width, template.height);

  // Generate QR code data URL
  const qrCodeDataUrl = await generateQRCode(data.verificationUrl, 200);

  return {
    pngBuffer,
    jpegBuffer,
    webpBuffer,
    pdfBuffer,
    thumbnailBuffer,
    qrCodeDataUrl,
  };
}

async function generatePDF(
  imageBuffer: Buffer,
  width: number,
  height: number
): Promise<Buffer> {
  // Dynamic import for jsPDF (works better with server-side)
  const { jsPDF } = await import('jspdf');

  // Convert dimensions from pixels to mm (assuming 96 DPI)
  const pxToMm = 25.4 / 96;
  const pdfWidth = width * pxToMm;
  const pdfHeight = height * pxToMm;

  const doc = new jsPDF({
    orientation: pdfWidth > pdfHeight ? 'landscape' : 'portrait',
    unit: 'mm',
    format: [pdfWidth, pdfHeight],
  });

  // Convert buffer to base64
  const base64Image = imageBuffer.toString('base64');
  const imageData = `data:image/png;base64,${base64Image}`;

  doc.addImage(imageData, 'PNG', 0, 0, pdfWidth, pdfHeight);

  return Buffer.from(doc.output('arraybuffer'));
}

export function generateUniqueId(): string {
  const timestamp = Date.now().toString(36);
  const randomPart = Math.random().toString(36).substring(2, 8);
  return `CERT-${timestamp}-${randomPart}`.toUpperCase();
}

export function createDigitalSignature(data: CertificateData): string {
  const crypto = require('crypto');
  const signatureData = JSON.stringify({
    recipientName: data.recipientName,
    courseName: data.courseName,
    completionDate: data.completionDate.toISOString(),
    certificateId: data.certificateId,
  });

  return crypto.createHash('sha256').update(signatureData).digest('hex');
}

export const DEFAULT_TEMPLATE: CertificateTemplate = {
  backgroundImageUrl: '', // Will be provided
  width: 1200,
  height: 850,
  fields: [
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
      content: 'has successfully completed the course',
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
      type: 'instructorName',
      x: 300,
      y: 700,
      fontSize: 16,
      fontColor: '#4a5568',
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
  ],
  watermark: {
    text: 'VERIFIED',
    opacity: 0.08,
    position: 'center',
  },
};
