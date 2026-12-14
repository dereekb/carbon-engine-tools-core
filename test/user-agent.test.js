import assert from "node:assert/strict";
import test from "node:test";

import { TOOLS_CORE_USER_AGENT, fetchWithUserAgent } from "../src/internal/CjsToolUserAgent.js";

test("the default fetch names the package as its User-Agent and keeps one the caller sets", async context =>
{
    const seen = [];
    context.mock.method(globalThis, "fetch", async (input, init) =>
    {
        seen.push(new Headers(init.headers).get("user-agent"));
        return new Response("ok");
    });

    await fetchWithUserAgent("https://example.invalid/a");
    await fetchWithUserAgent("https://example.invalid/b", { headers: { "User-Agent": "caller" } });

    assert.equal(TOOLS_CORE_USER_AGENT, "carbonenginejs-tools-core (+https://github.com/carbonenginejs/tools-core)");
    assert.deepEqual(seen, [ TOOLS_CORE_USER_AGENT, "caller" ]);
});
