"use server";

import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { r2 } from "@/src/lib/r2";
import { randomUUID } from "crypto";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

const ALLOWED_TYPES = [
  "application/pdf",
  "image/png",
  "image/jpeg",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

export async function createUploadUrl(
  fileName: string,
  contentType: string,
  size: number
) {
  // TODO: Check the user's session and role here.

  if (!ALLOWED_TYPES.includes(contentType)) {
    return { error: "Unsupported file type" };
  }

  if (size <= 0 || size > MAX_FILE_SIZE) {
    return { error: "File must be smaller than 10 MB" };
  }

  const key = `attachments/${randomUUID()}`;

  const command = new PutObjectCommand({
    Bucket: process.env.R2_BUCKET_NAME!,
    Key: key,
    ContentType: contentType,
  });

  const url = await getSignedUrl(r2, command, {
    expiresIn: 300,
  });

  return { url, key, error: null };
}