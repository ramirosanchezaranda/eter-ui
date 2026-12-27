const LIMIT = 20; // requests…
const WINDOW = 10 * 60 * 1000; // …every ten minutes, for each address
const seen = new Map<string, number[]>();

/*
 * A small brake for the live demo, so nobody spends the API key in one go. It lives in the
 * memory of each server instance, so it isn't exact: the real cap is the monthly spend
 * limit set on the key, in the Claude Console.
 */
export function allowRequest(request: Request) {
  const address = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  const now = Date.now();
  const recent = (seen.get(address) ?? []).filter((time) => now - time < WINDOW);
  if (recent.length >= LIMIT) return false;
  seen.set(address, [...recent, now]);
  return true;
}
