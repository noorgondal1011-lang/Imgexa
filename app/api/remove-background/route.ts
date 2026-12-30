
export async function POST(request: Request) {
  try {
    // API key check
    const apiKey = process.env.REMOVE_BG_API_KEY;

    if (!apiKey) {
      return Response.json(
        { error: "Background Remover is temporarily unavailable. Please try again later." },
        { status: 503 }
      );
    }

    // Get uploaded image
    const incoming = await request.formData();
    const file = incoming.get("image");

    if (!(file instanceof File)) {
      return Response.json(
        { error: "Please upload an image." },
        { status: 400 }
      );
    }

    // Image size validation (10 MB)
    if (file.size > 10 * 1024 * 1024) {
      return Response.json(
        { error: "Image must be smaller than 10 MB." },
        { status: 400 }
      );
    }

    // Prepare image for Remove.bg
    const formData = new FormData();
    formData.append("image_file", file);
    formData.append("size", "auto");

    // Send image to background removal service
    const response = await fetch(
      "https://api.remove.bg/v1.0/removebg",
      {
        method: "POST",
        headers: {
          "X-Api-Key": apiKey,
        },
        body: formData,
      }
    );

    if (!response.ok) {
      return Response.json(
        { error: "Background removal failed. Please try again." },
        { status: 502 }
      );
    }

    // Return transparent PNG
    const imageBuffer = await response.arrayBuffer();

    return new Response(imageBuffer, {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "no-store",
      },
    });

  } catch (error) {
    console.error("Background removal error:", error);

    return Response.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
