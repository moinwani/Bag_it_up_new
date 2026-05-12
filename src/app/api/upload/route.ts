import { NextRequest, NextResponse } from "next/server";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import sharp from "sharp";
import { r2Client, bucketName, r2PublicUrl } from "@/lib/r2";

const IMAGE_CONFIG = {
  maxWidth: 1600,
  quality: 85,
  format: "webp" as const,
};

async function processImage(buffer: Buffer, contentType: string): Promise<Buffer> {
  let pipeline = sharp(buffer);

  const metadata = await pipeline.metadata();
  if (metadata.width && metadata.width > IMAGE_CONFIG.maxWidth) {
    pipeline = pipeline.resize(IMAGE_CONFIG.maxWidth, undefined, {
      fit: "inside",
      withoutEnlargement: true,
    });
  }

  return pipeline
    .webp({ quality: IMAGE_CONFIG.quality })
    .toBuffer();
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

function generateKey(folder: string, ext: string): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  return `${folder}/${timestamp}-${random}.${ext}`;
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const folder = (formData.get("folder") as string) || "products";
    const skipOptimization = formData.get("skipOptimization") === "true";

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const inputBuffer = Buffer.from(await file.arrayBuffer());
    const originalKey = generateKey(`${folder}/originals`, getExtension(file));
    const optimizedKey = generateKey(`${folder}/optimized`, IMAGE_CONFIG.format);

    const isImage = file.type.startsWith("image/") && file.type !== "image/svg+xml";

    await uploadToR2(originalKey, inputBuffer, file.type);

    let finalUrl: string;
    let finalKey: string;

    if (isImage && !skipOptimization) {
      try {
        const optimizedBuffer = await processImage(inputBuffer, file.type);
        await uploadToR2(optimizedKey, optimizedBuffer, `image/${IMAGE_CONFIG.format}`);
        finalUrl = r2PublicUrl ? `${r2PublicUrl}/${optimizedKey}` : optimizedKey;
        finalKey = optimizedKey;
      } catch (procError) {
        finalUrl = r2PublicUrl ? `${r2PublicUrl}/${originalKey}` : originalKey;
        finalKey = originalKey;
      }
    } else {
      finalUrl = r2PublicUrl ? `${r2PublicUrl}/${originalKey}` : originalKey;
      finalKey = originalKey;
    }

    return NextResponse.json({
      url: finalUrl,
      key: finalKey,
      originalKey,
      optimizedKey: isImage ? optimizedKey : undefined,
      format: isImage ? IMAGE_CONFIG.format : getExtension(file),
      message: "File uploaded successfully",
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

function getExtension(file: File): string {
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  return ext === "heic" || ext === "heif" ? "jpg" : ext;
}
