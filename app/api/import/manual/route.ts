import { NextResponse } from "next/server";

import { importManualSession } from "@/server/import/manual-import";
import { DuplicateSessionError } from "@/server/errors";

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as Parameters<typeof importManualSession>[0];
    const session = await importManualSession(payload);
    return NextResponse.json({ id: session.id });
  } catch (error) {
    if (error instanceof DuplicateSessionError) {
      return NextResponse.json({ message: error.message }, { status: 409 });
    }

    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 400 });
    }

    return NextResponse.json({ message: "Unknown import error" }, { status: 500 });
  }
}
