import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000/api/v1";
const COOKIE = "admin_access_token";

async function handler(
  req: NextRequest,
  { params }: { params: Promise<{ roomId: string }> }
) {
  const { roomId } = await params;
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE)?.value;

  const res = await fetch(`${API_BASE}/availability/room/${roomId}/block`, {
    method: req.method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: await req.text(),
  });

  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}

export const POST = handler;
export const DELETE = handler;