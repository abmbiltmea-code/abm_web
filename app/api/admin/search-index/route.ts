import { NextRequest, NextResponse } from "next/server";
import { verifyAdmin } from "@/lib/verifyAdmin";
import { getAdminSearchIndex } from "@/lib/adminSearch";

// CMS command-palette index: includes hidden items, so it is admin-only and never cached.
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  if (!(await verifyAdmin(request))) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  try {
    const items = await getAdminSearchIndex();
    return NextResponse.json(items);
  } catch (error) {
    console.error("Admin search index error:", error);
    return NextResponse.json(
      { message: "Search index unavailable" },
      { status: 500 },
    );
  }
}
