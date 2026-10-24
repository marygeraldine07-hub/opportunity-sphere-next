
import { cacheLife } from "next/cache";

async function getAdcashLibrary(): Promise<string> {
  "use cache";

  cacheLife({
    stale: 300,
    revalidate: 300,
    expire: 3600,
  });

  const response = await fetch(
    "https://adbpage.com/adblock?v=3&format=js",
    {
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error(
      `Adcash library request failed: ${response.status}`
    );
  }

  return response.text();
}

export async function GET() {
  try {
    const library = await getAdcashLibrary();

    return new Response(library, {
      status: 200,
      headers: {
        "Content-Type": "application/javascript; charset=utf-8",
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Failed to load Adcash library:", error);

    return new Response("Adcash library unavailable", {
      status: 502,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  }
}
