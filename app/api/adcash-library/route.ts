
export const revalidate = 300;

export async function GET() {
  try {
    const response = await fetch(
      "https://adbpage.com/adblock?v=3&format=js",
      {
        next: { revalidate: 300 },
      }
    );

    if (!response.ok) {
      return new Response("Adcash library unavailable", {
        status: 502,
        headers: {
          "Cache-Control": "no-store",
        },
      });
    }

    const library = await response.text();

    return new Response(library, {
      status: 200,
      headers: {
        "Content-Type": "application/javascript; charset=utf-8",
        "Cache-Control":
          "public, s-maxage=300, stale-while-revalidate=600",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Unable to retrieve Adcash library", {
      status: 502,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  }
}
