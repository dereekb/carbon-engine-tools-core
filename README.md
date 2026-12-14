# @carbonenginejs/tools-core

Node.js tooling for exact-build acquisition, shared caches, deterministic
libraries, and local services.

Use tools-core when a build or application needs Node filesystems, persistent
caches, credentials, servers, command-line orchestration, or generated
artifacts. Browser clients belong in `@carbonenginejs/runtime/tools`; runtime
code never imports this package.

## Install

```sh
npm install @carbonenginejs/tools-core
```

Node.js 18 or newer is required.

## Quick start

```js
import { CjsToolIndex } from "@carbonenginejs/tools-core/index";

const source = await new CjsToolIndex().Open({
    target: "eve",
    build: "latest",
});

const resolved = source.Resolve(
    "res:/dx9/model/spaceobjectfactory/data.red",
);

console.log(resolved);
```

Friendly build names resolve once; subsequent reads retain the exact target and
numeric build. Provider and game are provenance metadata. Indexed payloads are
checked against declared size and MD5 before they are returned or cached.

## What it owns

- app/resource index acquisition and the shared exact-build cache;
- profile-driven exact-build cache preparation before tools or services start;
- prepared SDE databases, composed icon resource paths, and Node-side
  orchestration/publication of deterministic audio, SKIN, SKINR, weapon, and
  shader outputs;
- self-contained SOF bundles for consumers without Carbon or a DDS decoder;
- schema scanning and class-emission tooling;
- optional loopback HTTP and filesystem-watch services.

Each area is independently importable through a documented package subpath.
The runtime audio layer owns its raw-resource build algorithm; tools-core
supplies target-selected exact-build bytes and persists its `GetData()` output.

## Documentation

- [Package documentation](docs/README.md)
- [Architecture and boundaries](docs/architecture.md)
- [Build generated libraries](docs/guides/generated-libraries.md)
- [Build a profile-driven SDE](docs/guides/sde-builds.md)
- [Prepare exact-build cache inputs](docs/guides/prefetch.md)
- [Build a SOF bundle](docs/guides/sof-bundles.md)
- [Run the local service](docs/guides/local-service.md)

## Development

```sh
npm run check
```

The baseline check is offline and uses synthetic fixtures or injected network
implementations. Acquired data, caches, reports, SQLite files, credentials, and
private work material must not be committed or published.

## License

MIT. See [LICENSE](LICENSE), which also carries CarbonEngine's MIT notice, and
[NOTICE](NOTICE). CarbonEngine, Fenris Creations (CCP Games) and NetEase names
are used solely for interoperability and provenance. This project is not
affiliated with or endorsed by those organizations.

CCP's Developer License Agreement and
[Third Party Policy](https://developers.eveonline.com) cover ESI, EVE SSO, the
Static Data Export and other data this package reads. CCP's Content Creation
Terms cover the art, models, textures and audio it fetches, and anything built
from them. That content is CCP's intellectual property, used for a non-commercial
purpose.

> © 2014 CCP hf. All rights reserved. "EVE", "EVE Online", "CCP", and all related logos and images are trademarks or registered trademarks of CCP hf.

> This material is used with limited permission of CCP Games. No official affiliation or endorsement by CCP Games is stated or implied.
