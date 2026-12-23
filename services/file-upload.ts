export interface UploadFileData {
  id: number;
  name: string;
  url: string;
  mime: string;
}

export async function uploadFile(file: File): Promise<UploadFileData> {
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

  if (!apiBaseUrl) {
    throw new Error("API configuration is missing.");
  }

  const formData = new FormData();
  formData.append("files", file);

  const token =
    (typeof window !== "undefined"
      ? localStorage.getItem("token")
      : null) || Cookies.get("token");
  const response = await fetch(`${apiBaseUrl}/api/upload`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    body: formData,
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.error?.message ||
        "Profile image upload failed."
    );
  }

  const uploadedFile = Array.isArray(result) ? result[0] : result;

  if (!uploadedFile?.id) {
    throw new Error("The uploaded image data was not returned.");
  }

  return uploadedFile as UploadFileData;
}
import Cookies from "js-cookie";
