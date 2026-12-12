"use client";

import { useEffect } from "react";

const CLEANUP_KEY = "browser-storage-cleared-v1";

let cleanupPromise: Promise<void> | null = null;

function clearCookies() {
    const cookieNames = document.cookie
        .split(";")
        .map((cookie) => cookie.split("=")[0].trim())
        .filter(Boolean);

    const paths = new Set(["/"]);
    let path = "";

    for (const segment of window.location.pathname.split("/").filter(Boolean)) {
        path += `/${segment}`;
        paths.add(path);
        paths.add(`${path}/`);
    }

    const hostnameParts = window.location.hostname.split(".");
    const domains = [""];

    for (let index = 0; index < hostnameParts.length - 1; index += 1) {
        domains.push(`; domain=${hostnameParts.slice(index).join(".")}`);
    }

    for (const name of cookieNames) {
        for (const cookiePath of paths) {
            for (const domain of domains) {
                const secure = window.location.protocol === "https:" ? "; Secure" : "";
                document.cookie = `${name}=; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=${cookiePath}${domain}; SameSite=Lax${secure}`;
            }
        }
    }
}

async function clearBrowserDataOnce() {
    if (localStorage.getItem(CLEANUP_KEY) === "true") {
        return;
    }

    const results = await Promise.allSettled([
        Promise.resolve().then(clearCookies),
        Promise.resolve().then(() => localStorage.clear()),
        Promise.resolve().then(() => sessionStorage.clear()),
        Promise.resolve().then(async () => {
            if ("caches" in window) {
                const cacheNames = await window.caches.keys();
                await Promise.all(cacheNames.map((cacheName) => window.caches.delete(cacheName)));
            }
        }),
        Promise.resolve().then(async () => {
            if ("serviceWorker" in navigator) {
                const registrations = await navigator.serviceWorker.getRegistrations();
                await Promise.all(registrations.map((registration) => registration.unregister()));
            }
        }),
    ]);

    const failures = results.filter((result) => result.status === "rejected");
    if (failures.length > 0) {
        console.error("Browser data cleanup failed; it will be retried on a later page load.", failures);
        return;
    }

    localStorage.setItem(CLEANUP_KEY, "true");
}

export default function ClearBrowserStorage() {
    useEffect(() => {
        cleanupPromise ??= clearBrowserDataOnce();
        void cleanupPromise.catch((error: unknown) => {
            console.error("Browser data cleanup failed.", error);
        });
    }, []);

    return null;
}
