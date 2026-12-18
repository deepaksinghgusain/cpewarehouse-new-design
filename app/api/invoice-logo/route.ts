import { NextResponse } from "next/server";

const INVOICE_LOGO_URL =
  "https://admin.cpewarehouse.com/uploads/CPEW_Logo_230_42_light_bg_f108e1dbca_facb24bbf8_2a1ae13df4_600164e3d2.webp?updated_at=2026-12-17T08:21:41.207Z";

export async function GET() {
  try {
    const response = await fetch(INVOICE_LOGO_URL, {
      cache: "force-cache",
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "Unable to load the invoice logo" },
        { status: 502 }
      );
    }

    const contentType = response.headers.get("content-type") || "image/webp";
    const logo = await response.arrayBuffer();

    return new NextResponse(logo, {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (error) {
    console.error("Invoice logo proxy failed:", error);
    return NextResponse.json(
      { error: "Unable to load the invoice logo" },
      { status: 502 }
    );
  }
}
