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
    imageId: string;
  }>;
};

export async function PATCH(request: NextRequest, context: RouteContext) {
  const authHeader = await getAuthHeader();

  if (!authHeader) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { id, imageId } = await context.params;
  const payload = await request.json();

  const response = await fetch(
    `${API_URL}/rooms/admin/${id}/images/${imageId}`,
    {
      method: "PATCH",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        ...authHeader,
      },
      body: JSON.stringify(payload),
    }
  );

  const bodyText = await response.text();

  return new NextResponse(bodyText, {
    status: response.status,
    headers: {
      "Content-Type": response.headers.get("Content-Type") ?? "application/json",
    },
  });
}

export async function DELETE(_: NextRequest, context: RouteContext) {
  const authHeader = await getAuthHeader();

  if (!authHeader) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { id, imageId } = await context.params;

  const response = await fetch(
    `${API_URL}/rooms/admin/${id}/images/${imageId}`,
    {
      method: "DELETE",
      cache: "no-store",
      headers: {
        ...authHeader,
      },
    }
  );

  const bodyText = await response.text();

  return new NextResponse(bodyText, {
    status: response.status,
    headers: {
      "Content-Type": response.headers.get("Content-Type") ?? "application/json",
    },
  });
}