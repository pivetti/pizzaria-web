export function buildWhatsAppUrl(baseUrl: string, message: string) {
  const url = new URL(baseUrl);
  url.search = "";
  url.hash = "";
  url.searchParams.set("text", message.trim());
  return url.toString();
}
