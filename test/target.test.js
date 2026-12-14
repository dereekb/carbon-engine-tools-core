import assert from "node:assert/strict";
import test from "node:test";

import { CjsToolIndex, CjsToolTargetRegistry } from "../src/index.js";

test("maps short public targets to internal source identities", () =>
{
    const targets = new CjsToolTargetRegistry();
    const eve = targets.Get("EVE");
    const serenity = targets.Get("serenity");
    const infinity = targets.Get("infinity");

    assert.deepEqual(eve.toJSON(), {
        id: "eve",
        game: "Eve",
        provider: "ccp",
        client: "tranquility",
        libraries: [ "audio", "shader", "skin", "skinr", "weapons" ],
        topics: [ "app", "icons", "map", "res", "sde", "skin", "skinr", "types", "weapons" ],
    });
    // Two Chinese targets share provider metadata but each names one client.
    // The single `netease` target they replace named none, so `latest` on it
    // resolved to whichever of two different games had the higher build.
    for (const [ target, id ] of [ [ serenity, "serenity" ], [ infinity, "infinity" ] ])
    {
        assert.equal(target.game, "Eve");
        assert.equal(target.provider, "netease");
        assert.equal(target.client, id);
        assert.deepEqual(target.overlaySources, [ {
            target: "eve",
            names: [ "legacy-gles" ],
        } ]);
        // The topics stand — they are what this target may serve once an
        // externally generated or custom SDE is supplied. What is gone is the
        // sources map, so `sde` now resolves to the target itself rather than
        // to EVE, and a request it cannot answer fails instead of being
        // answered by somebody else's data.
        assert.deepEqual(target.topics, [ "app", "icons", "map", "res", "sde", "skin", "skinr", "types", "weapons" ]);
        assert.deepEqual(target.topicSources, {});
        assert.equal(targets.ResolveTopicSource(id, "sde"), target);
    }
    assert.throws(
        () => targets.Resolve({ game: "Eve", provider: "ccp" }),
        /requires target/,
    );
});

test("keeps unaudited library targets disabled", () =>
{
    const targets = new CjsToolTargetRegistry();

    assert.equal(targets.RequireLibrary("eve", "audio").id, "eve");
    assert.equal(targets.RequireLibrary("eve", "shader").id, "eve");
    assert.equal(targets.RequireLibrary("eve", "skin").id, "eve");
    assert.equal(targets.RequireLibrary("eve", "skinr").id, "eve");
    assert.equal(targets.RequireLibrary("eve", "weapons").id, "eve");
    assert.equal(targets.RequireTopic("eve", "sde").id, "eve");
    assert.equal(targets.RequireTopic("eve", "icons").id, "eve");
    assert.equal(targets.RequireTopic("eve", "skin").id, "eve");
    assert.equal(targets.RequireTopic("eve", "skinr").id, "eve");
    assert.equal(targets.RequireTopic("eve", "weapons").id, "eve");
    assert.throws(
        () => targets.RequireLibrary("serenity", "audio"),
        /does not support target serenity/,
    );
    assert.throws(
        () => targets.Resolve({ target: "eve", provider: "netease" }),
        /does not use provider netease/,
    );
});

test("creates exact internal options without losing the public target", () =>
{
    const target = new CjsToolTargetRegistry().Get("serenity");

    assert.deepEqual(target.CreateIndexOptions({ build: 3438337 }), {
        target: "serenity",
        game: "Eve",
        provider: "netease",
        build: "3438337",
        client: "serenity",
    });
});

test("CjsToolIndex validates target identity on its generic front door", async () =>
{
    const indexes = new CjsToolIndex({
        cache: null,
        fetch: async () =>
        {
            throw new Error("Exact build resolution must not fetch");
        },
    });
    const serenity = await indexes.ResolveBuild({
        target: "serenity",
        build: "3438337",
    });

    assert.equal(serenity.target, "serenity");
    assert.equal(serenity.game, "Eve");
    assert.equal(serenity.provider, "netease");
    assert.equal(serenity.client, "serenity");
    await assert.rejects(
        () => indexes.ResolveBuild({
            target: "serenity",
            provider: "ccp",
            build: "3438337",
        }),
        /does not use provider ccp/,
    );
});
