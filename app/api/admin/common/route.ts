import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Common from "@/app/models/Common";
import { verifyAdmin } from "@/lib/verifyAdmin";
import { revalidateTag } from "next/cache";
import { COMMON_DEFAULTS } from "@/app/components/client/layout/data";

export async function GET() {
  try {
    await connectDB();

    const doc = await Common.findOne({});

    // Nothing saved yet: return the current site defaults so the form is pre-filled.
    // The document is only created on the first save (PATCH).
    if (!doc) {
      return NextResponse.json(
        {
          data: COMMON_DEFAULTS,
          isDefault: true,
          message: "Showing current defaults (not saved yet)",
        },
        { status: 200 },
      );
    }

    return NextResponse.json(
      { data: doc, message: "Header & footer fetched successfully" },
      { status: 200 },
    );
  } catch (error: unknown) {
    console.error(error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 },
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const isAdmin = await verifyAdmin(request);
    if (!isAdmin) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const body = await request.json();

    const updated = await Common.findOneAndUpdate({}, body, {
      upsert: true,
      new: true,
    });

    revalidateTag("Common", "default");

    return NextResponse.json(
      { data: updated, message: "Header & footer updated successfully" },
      { status: 200 },
    );
  } catch (error: unknown) {
    console.error(error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 },
    );
  }
}
