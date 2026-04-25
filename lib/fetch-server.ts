import { getBaseUrl } from "@/lib/api-client";
import { headers } from "next/headers";

export async function fetchServer<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const baseUrl = getBaseUrl();

  // Await the headers promise before using .get()
  const headersList = await headers();
  const cookie = headersList.get("cookie") || "";

  const res = await fetch(`${baseUrl}${endpoint}`, {
    ...options,
    headers: {
      ...options.headers,
      ...(cookie && { Cookie: cookie }),
    },
  });

  if (!res.ok) {
    const errorBody = await res.text();
    throw new Error(`Fetch failed: ${res.status} ${errorBody}`);
  }

  return res.json();
}