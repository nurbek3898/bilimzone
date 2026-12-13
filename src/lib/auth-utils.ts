/** Only allows internal paths, so a crafted "next" parameter can't redirect to another site. */
export function safeNext(value: unknown): string {
  const v = typeof value === "string" ? value : "";
  if (v.startsWith("/") && !v.startsWith("//") && !v.startsWith("/\\")) return v;
  return "/dashboard";
}

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
