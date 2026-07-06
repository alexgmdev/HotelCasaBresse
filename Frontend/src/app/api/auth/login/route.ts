import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { ADMIN_AUTH_COOKIE } from '@/lib/auth';
import { API_BASE_URL } from '@/lib/api';

type BackendLoginResponse = {
  accessToken: string;
};

type AuthMeResponse = {
  id: string;
  email: string;
  isSuperAdmin: boolean;
  staffProfileId: string | null;
  capabilityKeys: string[];
  permissions: string[];
};

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const loginResponse = await fetch(`${API_BASE_URL}/auth/admin/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      cache: 'no-store',
    });

    const loginRawText = await loginResponse.text();

    let loginData:
      | BackendLoginResponse
      | { message?: string; error?: string }
      | null = null;

    try {
      loginData = loginRawText ? JSON.parse(loginRawText) : null;
    } catch {
      loginData = { message: loginRawText || 'Invalid backend response' };
    }

    if (!loginResponse.ok) {
      return NextResponse.json(
        {
          message:
            loginData?.message ?? loginData?.error ?? 'Invalid login credentials',
        },
        { status: loginResponse.status },
      );
    }

    if (!loginData || !('accessToken' in loginData) || !loginData.accessToken) {
      return NextResponse.json(
        { message: 'Backend did not return a valid access token' },
        { status: 500 },
      );
    }

    const accessToken = loginData.accessToken;
    const cookieStore = await cookies();

    cookieStore.set(ADMIN_AUTH_COOKIE, accessToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24,
    });

    const meResponse = await fetch(`${API_BASE_URL}/auth/me`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      cache: 'no-store',
    });

    const meRawText = await meResponse.text();

    let meData: AuthMeResponse | { message?: string; error?: string } | null = null;

    try {
      meData = meRawText ? JSON.parse(meRawText) : null;
    } catch {
      meData = { message: meRawText || 'Invalid /auth/me response' };
    }

    if (!meResponse.ok || !meData || !('permissions' in meData)) {
      return NextResponse.json(
        {
          message:
            (meData && 'message' in meData && meData.message) ||
            'Unable to resolve authenticated user',
        },
        { status: meResponse.status || 500 },
      );
    }

    return NextResponse.json({
      user: meData,
    });
  } catch (error) {
    console.error('Login route error:', error);

    return NextResponse.json(
      { message: 'Unable to login at this time' },
      { status: 500 },
    );
  }
}