import assert from "node:assert/strict";
import test from "node:test";

import { CjsToolShaderTargetRegistry } from "../src/index.js";

const StandardPbr = "res:/graphics/effect.dx11/managed/space/characters/standardpbr.sm_hi";

test("catalogs EVE WebGL2 outputs under its profile and exact build", () =>
{
    const targets = new CjsToolShaderTargetRegistry();
    const target = targets.Get("eve-webgl2");
    const catalog = target.CreateCatalog([ StandardPbr ], { build: 3438337 });

    assert.deepEqual(target.toJSON(), {
        id: "eve-webgl2",
        target: "eve",
        sourceProfile: "effect.dx11",
        outputProfile: "effect.webgl2",
        qualityTiers: [ "depth", "hi" ],
        sourceFamilies: [ "dx11-sm5.0" ],
        selectionPolicy: {
            sourceFamily: "dx11-sm5.0",
            permutationMode: "all",
        },
        qualificationPolicy: {
            level: "structural",
            nativeComparison: "not-applicable",
        },
        overlay: "webgl2",
    });
    assert.deepEqual(catalog, {
        id: "eve-webgl2",
        target: "eve",
        game: "Eve",
        provider: "ccp",
        client: "tranquility",
        build: "3438337",
        sourceProfile: "effect.dx11",
        outputProfile: "effect.webgl2",
        sourceFamilies: [ "dx11-sm5.0" ],
        selectionPolicy: {
            sourceFamily: "dx11-sm5.0",
            permutationMode: "all",
        },
        qualificationPolicy: {
            level: "structural",
            nativeComparison: "not-applicable",
        },
        overlay: "webgl2-3438337",
        entries: [ {
            sourcePath: StandardPbr,
            outputPath: "res:/graphics/effect.webgl2/managed/space/characters/standardpbr.sm_hi",
        } ],
    });
});

test("keeps shader targets separate by output profile and unaudited tiers", () =>
{
    const targets = new CjsToolShaderTargetRegistry();
    const target = targets.Get("eve-webgl2");

    assert.equal(target.SupportsSourcePath(StandardPbr), true);
    assert.equal(target.SupportsSourcePath(StandardPbr.replace(".sm_hi", ".sm_lo")), false);
    assert.equal(targets.Find("eve", "effect.webgl2"), target);
    assert.equal(targets.Find("eve", "effect.webgpu").id, "eve-webgpu");
    assert.throws(
        () => target.CreateCatalog([ StandardPbr ], { build: "latest" }),
        /requires an exact build/,
    );
});

test("catalogs WebGPU targets without weakening exact-build validation", () =>
{
    const target = new CjsToolShaderTargetRegistry().Get("eve-webgpu");
    const sourcePath = "res:/graphics/effect.dx11/managed/space/standard.sm_hi";
    const catalog = target.CreateCatalog([ sourcePath ], { build: 3430261 });

    assert.equal(target.outputProfile, "effect.webgpu");
    assert.equal(target.selectionPolicy.permutationMode, "selected");
    assert.deepEqual(target.qualificationPolicy, {
        level: "structural",
        nativeComparison: "pending-audit",
    });
    assert.equal(
        catalog.entries[0].outputPath,
        "res:/graphics/effect.webgpu/managed/space/standard.sm_hi",
    );
    assert.throws(() => target.CreateCatalog([ sourcePath ], { build: "latest" }), /exact build/u);
});

test("catalogs only index resolutions from one exact build", () =>
{
    const target = new CjsToolShaderTargetRegistry().Get("eve-webgl2");
    const resolution = {
        target: "eve",
        game: "Eve",
        provider: "ccp",
        build: "3438337",
        logicalPath: StandardPbr,
    };
    const catalog = target.CreateCatalogFromResolutions([ resolution ]);

    assert.equal(catalog.build, "3438337");
    assert.equal(catalog.entries[0].sourcePath, StandardPbr);
    assert.throws(
        () => target.CreateCatalogFromResolutions([
            resolution,
            { ...resolution, build: "3438336", logicalPath: StandardPbr.replace("standardpbr", "other") }
        ]),
        /builds are mixed/,
    );
    assert.throws(
        () => target.CreateCatalogFromResolutions([ { ...resolution, target: "serenity" } ]),
        /does not match target eve/,
    );
});
