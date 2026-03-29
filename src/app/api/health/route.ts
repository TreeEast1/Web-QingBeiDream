import { NextResponse } from "next/server";

import { getHealthState } from "@/lib/data-service";

export async function GET() {
  const health = await getHealthState();
  return NextResponse.json(health);
}

