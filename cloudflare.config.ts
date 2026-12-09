import { bindings, defineConfig, exports } from "cf/config";

// The Deploy button and self-hosted copies customize the Worker and KV namespace here.
import { unstable_readConfig } from "wrangler";
const installation = unstable_readConfig({ config: "wrangler.jsonc" });
export default defineConfig({
	worker: {
		name: installation.name!,
		compatibilityDate: "2026-08-08",
		compatibilityFlags: [
			"nodejs_compat",
		],
		entrypoint: "src/index.ts",
		observability: {
			enabled: true,
		},
		env: {
			MCP_API_TOKEN: bindings.secret(),
			GITHUB_CLIENT_ID: bindings.secret(),
			GITHUB_CLIENT_SECRET: bindings.secret(),
			OAUTH_KV: bindings.kv({
				id: installation.kv_namespaces.find(({ binding }) => binding === "OAUTH_KV")!.id,
			}),
			THOUGHT_STORE: bindings.durableObject({
				worker: installation.name!,
				exportName: "ThoughtStore",
			}),
		},
		exports: {
			ThoughtStore: exports.durableObject({
				storage: "sqlite",
			}),
		},
	},
});
