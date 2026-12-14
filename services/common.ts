import { apiFetch } from "./http";

export interface ApiResponse {
    data: any;
}

export async function getHeader() {
    const url = process.env.NEXT_PUBLIC_API_BASE_URL + "/api/global?populate=deep";
    return await apiFetch(url)
}

export async function getCommonData() {
    const url = process.env.NEXT_PUBLIC_API_BASE_URL + "/api/global?populate=deep";
    return await apiFetch(url)
}

export async function getCommonLogoUrl(): Promise<string | null> {
    const response = await getCommonData();
    const logoPath = response?.data?.attributes?.headerLogo?.data?.attributes?.url;
    const imageEndpoint = process.env.NEXT_PUBLIC_IMAGE_END_POINT?.trim();

    if (typeof logoPath !== "string" || !logoPath.trim()) return null;

    const normalizedLogoPath = logoPath.trim();
    const isAbsoluteUrl = /^https?:\/\//i.test(normalizedLogoPath);
    if (!imageEndpoint && !isAbsoluteUrl) return null;

    const logoUrl = imageEndpoint
        ? new URL(
            normalizedLogoPath.replace(/^\/+/, ""),
            `${imageEndpoint.replace(/\/+$/, "")}/`
        )
        : new URL(normalizedLogoPath);

    return logoUrl.protocol === "http:" || logoUrl.protocol === "https:"
        ? logoUrl.href
        : null;
}

export async function getHomePageSection() {
    const url = process.env.NEXT_PUBLIC_API_BASE_URL + "/api/homepage?populate=deep";
    return await apiFetch(url)
}

export async function getAboutus() {
    const url = process.env.NEXT_PUBLIC_API_BASE_URL + "/api/pages?populate=deep&filters[slug][$eq]=about-us";
    return await apiFetch(url)
}

export async function getPageContent(slug: string) {
    const url = process.env.NEXT_PUBLIC_API_BASE_URL + `/api/pages?filters[slug][$eq]=${slug}&populate=deep,15`;
    return await apiFetch(url)
}
