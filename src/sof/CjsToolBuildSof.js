import { EveSOF } from "@carbonenginejs/runtime/sof";
import { CjsToolBlueHost } from "../indexing/CjsToolBlueHost.js";
import { PrepareSofDefaults } from "./ExpandSofDefaults.js";

/**
 * The SOF of one exact build: the documents a build of a DNA inlines come from that build.
 *
 * The runtime's EveSOF loads each by its `res:` path. tools-core serves many builds over one `blue.paths`, so here the
 * path is read under the build's own protocol, in a shared run of `CjsToolBlueHost`, which keeps resMan's frame going
 * while it loads.
 */
export class CjsToolBuildSof extends EveSOF
{

    /** The exact-build source the documents come from. */
    _source = null;

    /**
     * @param {{ target: string, build: string|number, Match: Function, Fetch: Function }} source The exact-build source.
     */
    constructor(source)
    {
        super();
        this._source = source;
    }

    /**
     * One document as model values, read from this build. resMan builds it as an object first, so the graph classes
     * are loaded by then.
     * @param {string} path The document's `res:` path.
     * @returns {Promise<object|null>} The document's values, or null for a file resMan cannot load.
     */
    async _LoadDocument(path)
    {
        await PrepareSofDefaults();
        const buildPath = CjsToolBlueHost.toBuildPath(path, CjsToolBlueHost.registerBuild(this._source));
        return CjsToolBlueHost.runShared(() => super._LoadDocument(buildPath));
    }

}
