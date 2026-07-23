import { NextRequest, NextResponse } from "next/server";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import sharp from "sharp";
import { r2Client, bucketName, r2PublicUrl } from "@/lib/r2";
import { requireAdmin } from "@/lib/admin-auth";

const IMAGE_CONFIG = {
  maxWidth: 1600,
  quality: 85,
  format: "webp" as const,
};

async function processImage(buffer: Buffer): Promise<Buffer> {
  // Phone photos store pixels in the sensor's raw orientation plus an EXIF
  // tag saying how to display them upright. .rotate() with no args reads
  // that tag, physically rotates the pixels to match, and discards the tag
  // — without it, resize() operates on the raw (often sideways) pixels and
  // the tag is lost on save, so the output comes out rotated.
  let pipeline = sharp(buffer).rotate();
  const metadata = await pipeline.metadata();

  if (metadata.width && metadata.width > IMAGE_CONFIG.maxWidth) {
    pipeline = pipeline.resize(IMAGE_CONFIG.maxWidth, undefined, {
      fit: "inside",
      withoutEnlargement: true,
    });
  }

  return pipeline.webp({ quality: IMAGE_CONFIG.quality }).toBuffer();
}

async function uploadToR2(key: string, buffer: Buffer, contentType: string) {
  await r2Client.send(
    new PutObjectCommand({
      Bucket: bucketName,
      Key: key,
      Body: buffer,
      ContentType: contentType,
      CacheControl: "public, max-age=31536000, immutable",
    })
  );
}

function generateKey(folder: string): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  return `${folder}/${timestamp}-${random}.${IMAGE_CONFIG.format}`;
}

export async function POST(request: NextRequest) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Admin access required" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const folder = (formData.get("folder") as string) || "products";

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const inputBuffer = Buffer.from(await file.arrayBuffer());
    const isImage = file.type.startsWith("image/") && file.type !== "image/svg+xml";

    if (isImage) {
      const optimizedBuffer = await processImage(inputBuffer);
      const key = generateKey(folder);
      await uploadToR2(key, optimizedBuffer, `image/${IMAGE_CONFIG.format}`);
      const url = r2PublicUrl ? `${r2PublicUrl}/${key}` : key;

      return NextResponse.json({
        url,
        key,
        format: IMAGE_CONFIG.format,
        message: "Image uploaded and optimized",
      });
    }

    const ext = file.name.split(".").pop() || "bin";
    const key = `${folder}/${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${ext}`;
    await uploadToR2(key, inputBuffer, file.type);
    const url = r2PublicUrl ? `${r2PublicUrl}/${key}` : key;

    return NextResponse.json({
      url,
      key,
      format: ext,
      message: "File uploaded",
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
