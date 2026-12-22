import { NextResponse } from "next/server";
import { getCloudinary, isCloudinaryConfigured } from "@/lib/cloudinary";
import { getCurrentAdmin } from "@/lib/auth";

const MAX_DATA_URL_BYTES = 4 * 1024 * 1024; // 4 MB limit

export async function POST(req: Request) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isCloudinaryConfigured()) {
    return NextResponse.json(
      {
        error: "Cloudinary credentials are not configured in .env.local",
        configured: false,
      },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const image = body?.image;
    if (
      !image ||
      typeof image !== "string" ||
      !image.startsWith("data:image/")
    ) {
      return NextResponse.json(
        { error: "Invalid image payload" },
        { status: 400 }
      );
    }

    if (image.length > MAX_DATA_URL_BYTES) {
      return NextResponse.json(
        { error: "Image exceeds 4 MB size limit" },
        { status: 413 }
      );
    }

    const cloudinary = getCloudinary();
    const result = await cloudinary.uploader.upload(image, {
      folder: "ma-ayuk-products",
      resource_type: "image",
      transformation: [{ quality: "auto", fetch_format: "auto" }],
    });

    return NextResponse.json({
      url: result.secure_url,
      publicId: result.public_id,
    });
  } catch (err) {
    console.error("POST /api/upload error:", err);
    return NextResponse.json(
      { error: "Cloudinary upload failed" },
      { status: 500 }
    );
  }
}
