import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
    const accessToken = request.nextUrl.searchParams.get('access_token');

    if (!accessToken) {
        return NextResponse.redirect(new URL('/login?error=google_auth_failed', request.url));
    }

    const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
    if (!apiBaseUrl) {
        return NextResponse.redirect(new URL('/login?error=google_auth_unavailable', request.url));
    }

    try {
        const callbackUrl = new URL('/api/auth/google/callback', apiBaseUrl);
        callbackUrl.searchParams.set('access_token', accessToken);

        const response = await fetch(callbackUrl, { cache: 'no-store' });
        if (!response.ok) {
            return NextResponse.redirect(new URL('/login?error=google_auth_failed', request.url));
        }

        const result: unknown = await response.json();
        if (
            typeof result !== 'object' ||
            result === null ||
            !('jwt' in result) ||
            typeof result.jwt !== 'string' ||
            result.jwt.length === 0
        ) {
            return NextResponse.redirect(new URL('/login?error=google_auth_failed', request.url));
        }

        const clientCallbackUrl = new URL('/auth/google/callback', request.url);
        clientCallbackUrl.searchParams.set('status', 'success');
        clientCallbackUrl.searchParams.set('jwt', result.jwt);

        return NextResponse.redirect(clientCallbackUrl);
    } catch {
        return NextResponse.redirect(new URL('/login?error=google_auth_failed', request.url));
    }
}