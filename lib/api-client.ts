export function getBaseUrl() {
  if (typeof window !== "undefined") return ""; // browser relative
  if (process.env.NEXTAUTH_URL) return process.env.NEXTAUTH_URL;
  return `http://localhost:${process.env.PORT || 3000}`;
}