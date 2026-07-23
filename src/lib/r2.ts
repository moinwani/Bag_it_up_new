import { S3Client, DeleteObjectCommand, ListObjectsV2Command, DeleteObjectsCommand } from "@aws-sdk/client-s3";

const accountId = process.env.R2_ACCOUNT_ID!;
const accessKeyId = process.env.R2_ACCESS_KEY_ID!;
const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY!;
export const bucketName = process.env.R2_BUCKET_NAME || "bagitup-images";
export const r2PublicUrl = process.env.R2_PUBLIC_URL || "";

export const r2Client = new S3Client({
  region: "auto",
  endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId,
    secretAccessKey,
  },
});

export function extractKeyFromUrl(url: string): string | null {
  if (!url || !r2PublicUrl) return null;
  if (url.startsWith(r2PublicUrl)) {
    return url.replace(r2PublicUrl + "/", "");
  }
  return null;
}

export async function deleteFromR2(key: string) {
  await r2Client.send(
    new DeleteObjectCommand({
      Bucket: bucketName,
      Key: key,
    })
  );
}

// R2/S3 has no real folders — a "folder" is just a shared key prefix, and
// "deleting the folder" means deleting every object under that prefix.
// Used to sweep a product's whole image folder on delete, catching any
// stray uploads that never made it into (or fell out of) the saved images[].
export async function deleteR2Prefix(prefix: string) {
  if (!prefix) return;
  let continuationToken: string | undefined;
  do {
    const list = await r2Client.send(
      new ListObjectsV2Command({
        Bucket: bucketName,
        Prefix: prefix,
        ContinuationToken: continuationToken,
      })
    );
    const objects = (list.Contents || [])
      .map((o) => (o.Key ? { Key: o.Key } : null))
      .filter((o): o is { Key: string } => o !== null);
    if (objects.length) {
      await r2Client.send(
        new DeleteObjectsCommand({
          Bucket: bucketName,
          Delete: { Objects: objects },
        })
      );
    }
    continuationToken = list.IsTruncated ? list.NextContinuationToken : undefined;
  } while (continuationToken);
}
