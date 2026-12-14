import assert from "node:assert/strict";
import test from "node:test";
import { parseArguments } from "../../src/indexing/cli/parseArguments.js";

test("accepts colon, equals, and separate CLI option values", () =>
{
    const args = parseArguments([
        "--profile-file:profiles.json",
        "--target:serenity",
        "--build=latest",
        "--all",
        "--audio-individual-media",
        "--sof-full",
        "--res",
        "staticdata/types.bin",
        "--out:D:\\source-files",
    ]);

    assert.deepEqual(args, {
        _: [],
        target: "serenity",
        profileFile: "profiles.json",
        build: "latest",
        res: "staticdata/types.bin",
        out: "D:\\source-files",
        all: true,
        audioIndividualMedia: true,
        sofFull: true,
    });
});
