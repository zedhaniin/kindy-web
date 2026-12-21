import { NextResponse, type NextRequest } from "next/server";
import { clearSessionCookie } from "@/lib/auth";

export async function GET(request: NextRequest) {
  await clearSessionCookie();
  return NextResponse.redirect(new URL("/login", request.url));
}

export async function POST() {
  await clearSessionCookie();
  return NextResponse.json({
    message: "Sampai jumpa lagi!",
    redirectTo: "/login",
  });
}
