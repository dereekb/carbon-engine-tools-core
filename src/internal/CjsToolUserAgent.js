/** The User-Agent every CDN, ESI and SSO request sends: the package and where it lives, no personal details. */
export const TOOLS_CORE_USER_AGENT = "carbonenginejs-tools-core (+https://github.com/carbonenginejs/tools-core)";

/**
 * The default network fetch: the platform's `fetch` with `TOOLS_CORE_USER_AGENT` added when the caller sets none.
 * A caller that injects its own fetch keeps full control of its headers.
 *
 * @param {string|URL|Request} input The request target.
 * @param {RequestInit} [init] Request options.
 * @returns {Promise<Response>} The response.
 */
export function fetchWithUserAgent(input, init = {})
{
    const headers = new Headers(init.headers);
    if (!headers.has("user-agent")) headers.set("user-agent", TOOLS_CORE_USER_AGENT);
    return globalThis.fetch(input, { ...init, headers });
}
