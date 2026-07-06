import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

const API_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000/api/v1";

const ADMIN_AUTH_COOKIE = "admin_access_token";

async function getAuthHeader() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_AUTH_COOKIE)?.value;

  if (!token) return null;

  return { Authorization: `Bearer ${token}` };
}

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(_: NextRequest, context: RouteContext) {
  const authHeader = await getAuthHeader();

  if (!authHeader) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;

  const response = await fetch(`${API_URL}/rooms/admin/${id}/images`, {
    method: "GET",
    cache: "no-store",
    headers: {
      ...authHeader,
    },
  });

  const bodyText = await response.text();

  return new NextResponse(bodyText, {
    status: response.status,
    headers: {
      "Content-Type": response.headers.get("Content-Type") ?? "application/json",
    },
  });
}

export async function POST(request: NextRequest, context: RouteContext) {
  const authHeader = await getAuthHeader();

  if (!authHeader) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const incoming = await request.formData();

  const formData = new FormData();

  const file = incoming.get("file");
  if (file) formData.append("file", file);

  const alt = incoming.get("alt");
  if (typeof alt === "string" && alt.trim()) {
    formData.append("alt", alt);
  }

  const sortOrder = incoming.get("sortOrder");
  if (typeof sortOrder === "string" && sortOrder.trim()) {
    formData.append("sortOrder", sortOrder);
  }

  const isCover = incoming.get("isCover");
  if (typeof isCover === "string" && isCover.trim()) {
    formData.append("isCover", isCover);
  }

  const response = await fetch(`${API_URL}/rooms/admin/${id}/images`, {
    method: "POST",
    cache: "no-store",
    headers: {
      ...authHeader,
    },
    body: formData,
  });

  const bodyText = await response.text();

  return new NextResponse(bodyText, {
    status: response.status,
    headers: {
      "Content-Type": response.headers.get("Content-Type") ?? "application/json",
    },
  });
}