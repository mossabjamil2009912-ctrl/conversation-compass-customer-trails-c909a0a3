/** Shorten only the app redirect, never a signed storage URL or a phone number. */
export async function shortenStudyLink(link: string): Promise<string> {
  const endpoint = new URL("https://is.gd/create.php");
  endpoint.searchParams.set("format", "simple");
  endpoint.searchParams.set("url", link);
  try {
    const response = await fetch(endpoint, {
      signal: AbortSignal.timeout(8000),
      redirect: "manual",
    });
    const shortLink = (await response.text()).trim();
    if (!response.ok || !/^https:\/\/is\.gd\/[A-Za-z0-9]{1,6}$/.test(shortLink)) {
      throw new Error("Invalid short link");
    }
    return shortLink;
  } catch {
    // Never silently spend the customer's balance on a multipart fallback.
    throw new Error("تعذر تقصير رابط الملف؛ لم تُرسل الرسالة، حاول مجدداً");
  }
}