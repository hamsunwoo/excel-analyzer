import { z } from "zod";

export interface FileAnalysisResponse {
  success: boolean;
  data?: {
    summary: string;
    fileName: string;
    fileSize: number;
  };
  error?: string;
}

/**
 * Validate file upload
 */
export function validateFileUpload(fileName: string, fileSize: number): void {
  const maxSize = 50 * 1024 * 1024; // 50MB

  if (fileSize > maxSize) {
    throw new Error(`파일 크기가 너무 큽니다. (최대: 50MB, 현재: ${(fileSize / 1024 / 1024).toFixed(2)}MB)`);
  }

  const supportedExtensions = [".xlsx", ".xls", ".csv"];
  const fileExtension = fileName.toLowerCase().substring(fileName.lastIndexOf("."));

  if (!supportedExtensions.includes(fileExtension)) {
    throw new Error(
      `지원하지 않는 파일 형식입니다. (지원: ${supportedExtensions.join(", ")})`
    );
  }
}

/**
 * Parse file to base64 string
 */
export async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(",")[1] || result;
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Input schema for file upload
 */
export const fileUploadSchema = z.object({
  fileBase64: z.string(),
  fileName: z.string(),
  fileSize: z.number(),
});

export type FileUploadInput = z.infer<typeof fileUploadSchema>;
