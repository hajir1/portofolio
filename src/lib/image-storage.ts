import { getR2Config } from "@/lib/r2";

export type ImageStorageProvider = "blob" | "r2";

export function getImageStorageProvider(): ImageStorageProvider {
  const provider = process.env.IMAGE_STORAGE_PROVIDER?.trim().toLowerCase() || "blob";
  if (provider !== "blob" && provider !== "r2") {
    throw new Error('IMAGE_STORAGE_PROVIDER harus bernilai "blob" atau "r2".');
  }
  return provider;
}

export function getImageStorageStatus(): {
  provider: ImageStorageProvider;
  enabled: boolean;
} {
  const provider = getImageStorageProvider();
  const enabled =
    provider === "blob"
      ? Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim())
      : Boolean(getR2Config());

  return { provider, enabled };
}
