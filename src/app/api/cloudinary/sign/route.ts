import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { createSignedUploadParams } from "@/lib/cloudinary";

export async function POST() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const params = createSignedUploadParams(session.userId);
    return NextResponse.json(params);
  } catch (err) {
    console.error("Cloudinary sign error:", err);
    return NextResponse.json(
      { message: "Gagal menyiapkan izin upload Cloudinary." },
      { status: 500 }
    );
  }
}
