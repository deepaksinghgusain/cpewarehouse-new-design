export function getSafeRedirectPath(destination: string | null, origin: string) {
    if (!destination) return '/learner/dashboard';

    try {
        const url = new URL(destination, origin);
        if (url.origin !== origin || url.pathname.startsWith('//')) {
            return '/learner/dashboard';
        }

        return `${url.pathname}${url.search}${url.hash}`;
    } catch {
        return '/learner/dashboard';
    }
}
