import { NextResponse } from "next/server";

import { DuplicateSessionError } from "@/server/errors";
import { importFromFile, parseImportRequest } from "@/server/import/import-file";

export async function POST(request: Request) {
  try {
    const payload = parseImportRequest(await request.json());
    const session = await importFromFile(payload.contents, payload.filename);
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
