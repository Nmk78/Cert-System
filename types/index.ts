import { Id } from '@/convex/_generated/dataModel';

export interface Member {
  _id: Id<'memberAccounts'>;
  name: string;
  email: string;
  avatarUrl?: string;
  createdAt: number;
}

export interface Course {
  _id: Id<'courses'>;
  title: string;
  description?: string;
  instructorName?: string;
  templateId?: Id<'certificateTemplates'>;
  createdAt: number;
}

export interface CertificateTemplate {
  _id: Id<'certificateTemplates'>;
  name: string;
  description?: string;
  backgroundImageUrl: string;
  width: number;
  height: number;
  fields: TemplateField[];
  watermark?: Watermark;
  isActive: boolean;
  createdAt: number;
  updatedAt?: number;
}

export interface TemplateField {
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

export interface Watermark {
  text?: string;
  imageUrl?: string;
  opacity: number;
  position: 'center' | 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
}

export interface Certificate {
  _id: Id<'certificates'>;
  uniqueId: string;
  memberId: Id<'memberAccounts'>;
  courseId: Id<'courses'>;
  templateId?: Id<'certificateTemplates'>;
  recipientName: string;
  courseName: string;
  completionDate: number;
  instructorName?: string;
  fileKey: string;
  fileName?: string;
  fileUrl?: string;
  thumbnailKey?: string;
  thumbnailUrl?: string;
  qrCodeDataUrl?: string;
  verificationUrl: string;
  metadata?: CertificateMetadata;
  digitalSignature?: string;
  isRevoked: boolean;
  revokedAt?: number;
  revokedReason?: string;
  viewCount: number;
  downloadCount: number;
  lastViewedAt?: number;
  updatedAt?: number;
  createdAt: number;
}

export interface CertificateMetadata {
  fileSize?: number;
  mimeType?: string;
  generatedFormats?: string[];
}

export interface CertificateDownload {
  _id: Id<'certificateDownloads'>;
  certificateId: Id<'certificates'>;
  format: string;
  ipAddress?: string;
  userAgent?: string;
  downloadedAt: number;
}

export interface CertificateVerification {
  _id: Id<'certificateVerifications'>;
  certificateId: Id<'certificates'>;
  ipAddress?: string;
  userAgent?: string;
  verifiedAt: number;
}

export interface ShareLinks {
  direct: string;
  twitter: string;
  linkedin: string;
  facebook: string;
  whatsapp: string;
  email: string;
}

export interface DownloadUrls {
  png: string;
  jpeg: string;
  webp: string;
  pdf: string;
}

export interface GeneratedCertificateResponse {
  success: boolean;
  certificate: {
    uniqueId: string;
    verificationUrl: string;
    digitalSignature: string;
    qrCodeDataUrl: string;
    files: {
      png: FileUploadResult;
      jpeg: FileUploadResult;
      webp: FileUploadResult;
      pdf: FileUploadResult;
      thumbnail: FileUploadResult;
    };
    metadata: {
      memberId?: string;
      courseId?: string;
      recipientName: string;
      courseName: string;
      completionDate: string;
      instructorName?: string;
      generatedFormats: string[];
    };
  };
}

export interface FileUploadResult {
  key: string;
  url: string;
  publicUrl?: string;
}

export interface VerificationStats {
  totalVerifications: number;
  totalDownloads: number;
  recentVerifications: CertificateVerification[];
  downloadsByFormat: Record<string, number>;
}
