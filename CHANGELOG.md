# Changelog

## [1.5.1](https://github.com/chrischall/simplisafe-mcp/compare/v1.5.0...v1.5.1) (2026-12-23)


### Bug Fixes

* **deps:** bump @chrischall/mcp-utils to 3.17.1 ([#146](https://github.com/chrischall/simplisafe-mcp/issues/146)) ([4eb50f3](https://github.com/chrischall/simplisafe-mcp/commit/4eb50f3d8bf4879a156431d2c37ed9ea4e0369f1))
* **deps:** bump @modelcontextprotocol/server from 2.5.0 to 2.6.0 in the production-dependencies group ([#143](https://github.com/chrischall/simplisafe-mcp/issues/143)) ([ee85985](https://github.com/chrischall/simplisafe-mcp/commit/ee85985632df0aa65e601962e62baeed6d345a75))

## [1.5.0](https://github.com/chrischall/simplisafe-mcp/compare/v1.4.0...v1.5.0) (2026-12-18)


### Features

* answer "is the alarm on, are the doors locked?" with a brief view of the system ([#141](https://github.com/chrischall/simplisafe-mcp/issues/141)) ([9741598](https://github.com/chrischall/simplisafe-mcp/commit/9741598b83b9e23281f0e7970f516bb4c0d5eee9))


### Bug Fixes

* adopt mcp-utils 3.13 shared kit (brief view, mint hints, bridge port) ([#138](https://github.com/chrischall/simplisafe-mcp/issues/138)) ([db19ea5](https://github.com/chrischall/simplisafe-mcp/commit/db19ea5eaefdb2721cc54fc69c74d64410c0260e))
* **deps:** bump @chrischall/mcp-utils ([#129](https://github.com/chrischall/simplisafe-mcp/issues/129)) ([8ca37ad](https://github.com/chrischall/simplisafe-mcp/commit/8ca37ad8dd1fc00255da47c8d51c17a5a82d65a8))
* **deps:** bump cross-spawn ([#136](https://github.com/chrischall/simplisafe-mcp/issues/136)) ([34ac081](https://github.com/chrischall/simplisafe-mcp/commit/34ac0816fc1c246a8c0e19863a53bcae7925f786))
* **deps:** bump the production-dependencies group across 1 directory with 2 updates ([#140](https://github.com/chrischall/simplisafe-mcp/issues/140)) ([889757a](https://github.com/chrischall/simplisafe-mcp/commit/889757a8c07c84a6d0c8e04d7939fe90efd86cb5))
* **deps:** bump the production-dependencies group with 2 updates ([#131](https://github.com/chrischall/simplisafe-mcp/issues/131)) ([18ab3b9](https://github.com/chrischall/simplisafe-mcp/commit/18ab3b9a73ee0aa2922e80aaf87ec01c9953c6ab))

## [1.4.0](https://github.com/chrischall/simplisafe-mcp/compare/v1.3.2...v1.4.0) (2026-11-04)


### Features

* context-group hints ([#126](https://github.com/chrischall/simplisafe-mcp/issues/126)) ([3016dda](https://github.com/chrischall/simplisafe-mcp/commit/3016dda6574aab4ff657e897d43de9cef6f0e92a))


### Bug Fixes

* **brief:** align the brief view with the fleet contract ([#127](https://github.com/chrischall/simplisafe-mcp/issues/127)) ([a986ea5](https://github.com/chrischall/simplisafe-mcp/commit/a986ea5905982b03d105895b04f927ac16cc7a2e))
* **deps:** bump @chrischall/mcp-utils ([#125](https://github.com/chrischall/simplisafe-mcp/issues/125)) ([5b4795e](https://github.com/chrischall/simplisafe-mcp/commit/5b4795e605b2a3d18e47b26bcaaa781bda2766b7))
* **deps:** bump the production-dependencies group with 3 updates ([#121](https://github.com/chrischall/simplisafe-mcp/issues/121)) ([767f830](https://github.com/chrischall/simplisafe-mcp/commit/767f830758bda8038fc69026b1f4f5a9833a20e1))
* **deps:** bump the production-dependencies group with 3 updates ([#123](https://github.com/chrischall/simplisafe-mcp/issues/123)) ([2ce1ac8](https://github.com/chrischall/simplisafe-mcp/commit/2ce1ac8f8ffe704d3a0f3b1f4fb5c2267fd8f86e))


### Documentation

* **mint:** add sample prompts for the public catalog ([#118](https://github.com/chrischall/simplisafe-mcp/issues/118)) ([67c43dc](https://github.com/chrischall/simplisafe-mcp/commit/67c43dc474ce00997a0f5a23179fde22772e604e))

## [1.3.2](https://github.com/chrischall/simplisafe-mcp/compare/v1.3.1...v1.3.2) (2026-10-16)


### Bug Fixes

* **deps:** bump the production-dependencies group with 4 updates ([#112](https://github.com/chrischall/simplisafe-mcp/issues/112)) ([9e3d3ef](https://github.com/chrischall/simplisafe-mcp/commit/9e3d3ef06f280faba4bd7dda7f529fe08681ce0e))
* **plugin:** launch the published package so marketplace installs start ([#115](https://github.com/chrischall/simplisafe-mcp/issues/115)) ([1489e3b](https://github.com/chrischall/simplisafe-mcp/commit/1489e3b99d52a738fa31f9fa98f080ff81d637a1))

## [1.3.1](https://github.com/chrischall/simplisafe-mcp/compare/v1.3.0...v1.3.1) (2026-10-09)


### Bug Fixes

* annotate tools truthfully and sync manifests with the served tools ([#110](https://github.com/chrischall/simplisafe-mcp/issues/110)) ([dca79b6](https://github.com/chrischall/simplisafe-mcp/commit/dca79b6ac558d95bca6803b71b7cdf25c5d7cd2c))
* **auth:** keep .env at 0600 when bootstrap-auth writes into an existing file ([#106](https://github.com/chrischall/simplisafe-mcp/issues/106)) ([ddbadde](https://github.com/chrischall/simplisafe-mcp/commit/ddbadde9bba66eaaf6231d44f99d5690a24a40ae))
* **auth:** report token cache write failures instead of failing the tool call ([#108](https://github.com/chrischall/simplisafe-mcp/issues/108)) ([caf7343](https://github.com/chrischall/simplisafe-mcp/commit/caf734342ba0511f337f326fbe0c557ae63fe318))
* declare the plugin MCP config under the mcpServers key Claude Code reads ([#111](https://github.com/chrischall/simplisafe-mcp/issues/111)) ([4af8f4a](https://github.com/chrischall/simplisafe-mcp/commit/4af8f4a9ed7aebf6dc49708ef0317a0fe6039234))
* **deps:** update @chrischall/mcp-utils to 3.0.0 ([#109](https://github.com/chrischall/simplisafe-mcp/issues/109)) ([c2ee1ca](https://github.com/chrischall/simplisafe-mcp/commit/c2ee1caa5afd9ed191e07f4deda7c221e6d70814))

## [1.3.0](https://github.com/chrischall/simplisafe-mcp/compare/v1.2.4...v1.3.0) (2026-10-07)


### Features

* **deps:** support MCP_CONFIRM_ELICITATION=off for clients that never show confirm prompts (mcp-utils 2.15.0) ([#104](https://github.com/chrischall/simplisafe-mcp/issues/104)) ([940cb68](https://github.com/chrischall/simplisafe-mcp/commit/940cb68b2a6794893efc8c3ebb20d62dca5aa3ff))


### Bug Fixes

* **deps:** bump dotenv ([#101](https://github.com/chrischall/simplisafe-mcp/issues/101)) ([d2257d2](https://github.com/chrischall/simplisafe-mcp/commit/d2257d2d1615f846b47bc85e4ee1758183b58435))


### Documentation

* document MCP_CONFIRM_ELICITATION ([#105](https://github.com/chrischall/simplisafe-mcp/issues/105)) ([793220f](https://github.com/chrischall/simplisafe-mcp/commit/793220f819b96abec1458a8ac7287f8d0a4e1b4a))

## [1.2.4](https://github.com/chrischall/simplisafe-mcp/compare/v1.2.3...v1.2.4) (2026-10-05)


### Bug Fixes

* **deps:** require @chrischall/mcp-utils 2.14.0 and MCP SDK 2.3.0 ([#97](https://github.com/chrischall/simplisafe-mcp/issues/97)) ([a18d84b](https://github.com/chrischall/simplisafe-mcp/commit/a18d84bccb076672675eefe61defc2170d23ed5d))

## [1.2.3](https://github.com/chrischall/simplisafe-mcp/compare/v1.2.2...v1.2.3) (2026-10-03)


### Bug Fixes

* **deps:** adopt @chrischall/mcp-utils 2.12.0 verifyAfterWrite for lock and alarm checks ([#95](https://github.com/chrischall/simplisafe-mcp/issues/95)) ([31f6723](https://github.com/chrischall/simplisafe-mcp/commit/31f672369be4fee59ccc69d0c985a7479c88ec7b))
* **deps:** bump @chrischall/mcp-utils to 2.13.0 ([#96](https://github.com/chrischall/simplisafe-mcp/issues/96)) ([24f38c2](https://github.com/chrischall/simplisafe-mcp/commit/24f38c2ca5853b34bec5d03c9c7acf63f90ae43f))
* keep credentials and report edge_blocked on CDN/WAF blocks (mcp-utils 2.10.0) ([#93](https://github.com/chrischall/simplisafe-mcp/issues/93)) ([1f1ca85](https://github.com/chrischall/simplisafe-mcp/commit/1f1ca85a36c0877c32c2eed464dbe4f4c74b461c))
* keep write approvals valid across a hosted restart (mcp-utils 2.11.0) ([#94](https://github.com/chrischall/simplisafe-mcp/issues/94)) ([c076656](https://github.com/chrischall/simplisafe-mcp/commit/c0766568f0adfc806dd553daaeecbc40f120a7b1))
* report CDN/WAF blocks as edge_blocked, not a rejected credential (mcp-utils 2.9.0) ([#91](https://github.com/chrischall/simplisafe-mcp/issues/91)) ([958cea5](https://github.com/chrischall/simplisafe-mcp/commit/958cea5f5ea04d91466f2ee77ce6a5bd3b3e7fa6))

## [1.2.2](https://github.com/chrischall/simplisafe-mcp/compare/v1.2.1...v1.2.2) (2026-09-29)


### Bug Fixes

* **deps:** bump the production-dependencies group with 3 updates ([#89](https://github.com/chrischall/simplisafe-mcp/issues/89)) ([1884f5c](https://github.com/chrischall/simplisafe-mcp/commit/1884f5c10f23f4877cebb57aab682aa307d38061))

## [1.2.1](https://github.com/chrischall/simplisafe-mcp/compare/v1.2.0...v1.2.1) (2026-09-24)


### Bug Fixes

* **deps:** bump dotenv in the production-dependencies group ([#85](https://github.com/chrischall/simplisafe-mcp/issues/85)) ([a4d7846](https://github.com/chrischall/simplisafe-mcp/commit/a4d7846d953fcd5d30c43600f339b2f3e4d09b17))

## [1.2.0](https://github.com/chrischall/simplisafe-mcp/compare/v1.1.3...v1.2.0) (2026-09-24)


### Features

* confirm writes with a preview token instead of confirm: true ([#82](https://github.com/chrischall/simplisafe-mcp/issues/82)) ([ac0bf22](https://github.com/chrischall/simplisafe-mcp/commit/ac0bf229e3b3fd62c94d4a721385598f40d56bc4))

## [1.1.3](https://github.com/chrischall/simplisafe-mcp/compare/v1.1.2...v1.1.3) (2026-09-23)


### Bug Fixes

* harden SimpliSafe control verification, token cache and PIN disclosure (audit mediums) ([#80](https://github.com/chrischall/simplisafe-mcp/issues/80)) ([aa85292](https://github.com/chrischall/simplisafe-mcp/commit/aa852925866a28aad5ff8b38961be01454faa80d))

## [1.1.2](https://github.com/chrischall/simplisafe-mcp/compare/v1.1.1...v1.1.2) (2026-09-23)


### Bug Fixes

* **deps:** bump dotenv from 17.4.2 to 18.0.1 ([#76](https://github.com/chrischall/simplisafe-mcp/issues/76)) ([0dc7c21](https://github.com/chrischall/simplisafe-mcp/commit/0dc7c21eec40ce7db8231fde9a0ead37a402dd45))
* **deps:** bump zod in the production-dependencies group ([#75](https://github.com/chrischall/simplisafe-mcp/issues/75)) ([b972310](https://github.com/chrischall/simplisafe-mcp/commit/b972310f5c7fdf62a3213e6f385fd0fe96bed2b6))
* **deps:** require zod ^4.6.5 to match @chrischall/mcp-utils 2.4.0 ([#79](https://github.com/chrischall/simplisafe-mcp/issues/79)) ([654c568](https://github.com/chrischall/simplisafe-mcp/commit/654c5687a6b569dec67a5a775086f662a45be19a))
* **deps:** upgrade @chrischall/mcp-utils to 2.4.0 and @fetchproxy/* to 3.2.0 ([#78](https://github.com/chrischall/simplisafe-mcp/issues/78)) ([e3307ac](https://github.com/chrischall/simplisafe-mcp/commit/e3307acbc97248cabdd45a72a443858480ddf852))

## [1.1.1](https://github.com/chrischall/simplisafe-mcp/compare/v1.1.0...v1.1.1) (2026-09-21)


### Bug Fixes

* **tools:** say that arming and unlocking are destructive ([#71](https://github.com/chrischall/simplisafe-mcp/issues/71)) ([5f975b0](https://github.com/chrischall/simplisafe-mcp/commit/5f975b03ace0c3ad9aad99c5640146b37fad7844))

## [1.1.0](https://github.com/chrischall/simplisafe-mcp/compare/v1.0.0...v1.1.0) (2026-09-19)


### Features

* **deps:** take mcp-utils 1.0.0, booting through serveStdio ([#69](https://github.com/chrischall/simplisafe-mcp/issues/69)) ([623e622](https://github.com/chrischall/simplisafe-mcp/commit/623e622dff011db9f3a32913bca35049c1161b61))

## [1.0.0](https://github.com/chrischall/simplisafe-mcp/compare/v0.2.2...v1.0.0) (2026-09-19)


### ⚠ BREAKING CHANGES

* **mcp:** migrate server to SDK v2 ([#66](https://github.com/chrischall/simplisafe-mcp/issues/66))

### Features

* **mcp:** migrate server to SDK v2 ([#66](https://github.com/chrischall/simplisafe-mcp/issues/66)) ([dba30fe](https://github.com/chrischall/simplisafe-mcp/commit/dba30fe87b9774dc1d105d21fa44488b1617c1b9))

## [0.2.2](https://github.com/chrischall/simplisafe-mcp/compare/v0.2.1...v0.2.2) (2026-09-15)


### Bug Fixes

* **deps:** bump the production-dependencies group with 2 updates ([#63](https://github.com/chrischall/simplisafe-mcp/issues/63)) ([721e5e5](https://github.com/chrischall/simplisafe-mcp/commit/721e5e5451348c85f53693c9a3b79dc9a760db4a))

## [0.2.1](https://github.com/chrischall/simplisafe-mcp/compare/v0.2.0...v0.2.1) (2026-09-10)


### Bug Fixes

* **deps:** @chrischall/mcp-utils 0.26.1 ([#60](https://github.com/chrischall/simplisafe-mcp/issues/60)) ([433edce](https://github.com/chrischall/simplisafe-mcp/commit/433edce08cec037060cf220ae977df63bccd2a14))
* **deps:** bump hono from 4.13.0 to 4.13.7 ([#58](https://github.com/chrischall/simplisafe-mcp/issues/58)) ([6798cf7](https://github.com/chrischall/simplisafe-mcp/commit/6798cf737a720074ba8f7f1d55702e4a58596dbb))

## [0.2.0](https://github.com/chrischall/simplisafe-mcp/compare/v0.1.3...v0.2.0) (2026-09-04)


### Features

* **tools:** minify every response — no formatting whitespace on any payload ([#44](https://github.com/chrischall/simplisafe-mcp/issues/44)) ([35338d0](https://github.com/chrischall/simplisafe-mcp/commit/35338d0583bf2a3dfe2ba0c8f989c24c3a870834))


### Bug Fixes

* **build:** restore the literal em dash in the package description ([#48](https://github.com/chrischall/simplisafe-mcp/issues/48)) ([58f7d85](https://github.com/chrischall/simplisafe-mcp/commit/58f7d85014ba389660ac3fa7ac608694d69a1a12))


### Refactor

* **tools:** drop the unused src/view.ts scaffolding ([#49](https://github.com/chrischall/simplisafe-mcp/issues/49)) ([c93f9b5](https://github.com/chrischall/simplisafe-mcp/commit/c93f9b5a570d4532647b5557de7897bead5bb907))


### Documentation

* **api:** stop claiming two undocumented surfaces are "documented above" ([#51](https://github.com/chrischall/simplisafe-mcp/issues/51)) ([408f64b](https://github.com/chrischall/simplisafe-mcp/commit/408f64b15da9470348a1cba5f0fcba23eb904ef7))

## [0.1.3](https://github.com/chrischall/simplisafe-mcp/compare/v0.1.2...v0.1.3) (2026-08-28)


### Bug Fixes

* persist the rotated refresh token instead of losing it on exit ([#26](https://github.com/chrischall/simplisafe-mcp/issues/26)) ([0bce08f](https://github.com/chrischall/simplisafe-mcp/commit/0bce08fa8492476b567eccb5125cc81bb588acc2))


### Documentation

* publish the cache env vars in server.json and .env.example ([#31](https://github.com/chrischall/simplisafe-mcp/issues/31)) ([a0cd64c](https://github.com/chrischall/simplisafe-mcp/commit/a0cd64c332107fdb6022c921795d99e83c5cec33))

## [0.1.2](https://github.com/chrischall/simplisafe-mcp/compare/v0.1.1...v0.1.2) (2026-08-07)


### Bug Fixes

* **connector:** finish the retirement sweep ([#14](https://github.com/chrischall/simplisafe-mcp/issues/14)) ([63376d9](https://github.com/chrischall/simplisafe-mcp/commit/63376d9cf43948669dd07406fdd4babd7760c15a))


### Refactor

* **connector:** retire the standalone Cloudflare Worker connector ([#11](https://github.com/chrischall/simplisafe-mcp/issues/11)) ([8f47654](https://github.com/chrischall/simplisafe-mcp/commit/8f4765437b61392f7e09c5708679d9c5261d6887))

## [0.1.1](https://github.com/chrischall/simplisafe-mcp/compare/v0.1.0...v0.1.1) (2026-07-28)


### Bug Fixes

* **connector:** keep the callback box revealed when a retry fails ([#6](https://github.com/chrischall/simplisafe-mcp/issues/6)) ([c69410c](https://github.com/chrischall/simplisafe-mcp/commit/c69410cd7b9df24de2fca2da896e4ca37f70bb44)), closes [#4](https://github.com/chrischall/simplisafe-mcp/issues/4)
* **connector:** make the first login submit reachable ([#3](https://github.com/chrischall/simplisafe-mcp/issues/3)) ([0c42018](https://github.com/chrischall/simplisafe-mcp/commit/0c420183f2215933abbc21989e747d25a4c09a65))

## 0.1.0 (2026-07-28)


### Features

* SimpliSafe MCP server, curl access skill, and hosted connector ([3872429](https://github.com/chrischall/simplisafe-mcp/commit/3872429cb13662ea84cf87dbd8104d7e5cf7b7a5))


### Bug Fixes

* **connector:** point OAUTH_KV at the real KV namespace ([#2](https://github.com/chrischall/simplisafe-mcp/issues/2)) ([a01e637](https://github.com/chrischall/simplisafe-mcp/commit/a01e637363d9c26f7147fc17ceb0c12371ceb99d))
