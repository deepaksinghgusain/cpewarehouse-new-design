
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
    const frontendUrl = process.env.NEXT_PUBLIC_URL;
    const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

    const redirect = (path: string) =>  NextResponse.redirect(new URL(path, frontendUrl));

    // Strapi sends access_token, not just id_token
    const accessToken = request.nextUrl.searchParams.get('access_token');

    if (!accessToken) {
        console.error('Google callback: access_token missing');
        return redirect('/login?error=google_auth_failed');
    }

    if (!apiBaseUrl) {
        return redirect('/login?error=google_auth_unavailable');
    }

    try {
        const strapiCallback = new URL(
            '/api/auth/google/callback',
            apiBaseUrl
        );

        strapiCallback.searchParams.set('access_token', accessToken);

        const response = await fetch(strapiCallback.toString(), {
            method: 'GET',
            cache: 'no-store',
        });

        const result = await response.json();

        if (!response.ok || !result?.jwt) {
            console.error('Strapi callback failed:', response.status, result);
            return redirect('/login?error=google_auth_failed');
        }

        const callbackUrl = new URL(
            '/auth/google/callback',
            frontendUrl
        );

        callbackUrl.searchParams.set('status', 'success');
        callbackUrl.searchParams.set('jwt', result.jwt);

        return NextResponse.redirect(callbackUrl);

    } catch (error) {
        console.error('Google authentication error:', error);
        return redirect('/login?error=google_auth_failed');
    }
}
