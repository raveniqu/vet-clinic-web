import tailwindcss from "@tailwindcss/vite";
import { devtools } from "@tanstack/devtools-vite";

import { tanstackStart } from "@tanstack/react-start/plugin/vite";

import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";

// Preserve Nitro's built-in ignored warning codes when providing a custom onwarn.
const NITRO_IGNORED_WARNING_CODES = new Set([
	"EVAL",
	"CIRCULAR_DEPENDENCY",
	"THIS_IS_UNDEFINED",
	"EMPTY_BUNDLE",
]);

const IGNORED_DIRECTIVE_MODULES_RE =
	/[/\\]node_modules[/\\](?:@tanstack|@base-ui)[/\\]/;

const config = defineConfig({
	resolve: { tsconfigPaths: true },
	environments: {
		client: {
			build: {
				rolldownOptions: {
					output: {
						codeSplitting: {
							groups: [
								{
									name: "vendor-react",
									test: /[\\/]node_modules[\\/](?:react|react-dom|scheduler)[\\/]/,
									priority: 40,
								},
								{
									name: "vendor-tanstack-router",
									test: /[\\/]node_modules[\\/]@tanstack[\\/](?:react-router|router-core|history)[\\/]/,
									priority: 35,
								},
								{
									name: "vendor-tanstack-data",
									test: /[\\/]node_modules[\\/]@tanstack[\\/](?:react-query|query-core|react-form|form-core|react-table|table-core|react-store|store|react-router-ssr-query)[\\/]/,
									priority: 34,
								},
								{
									name: "vendor-base-ui",
									test: /[\\/]node_modules[\\/]@base-ui[\\/]/,
									priority: 30,
								},
								{
									name: "vendor-zod",
									test: /[\\/]node_modules[\\/]zod[\\/]/,
									priority: 28,
								},
								{
									name: "vendor-charts",
									test: /[\\/]node_modules[\\/](?:recharts|d3-|victory-vendor|decimal\.js-light|es-toolkit|@reduxjs[\\/]toolkit|immer|reselect|eventemitter3)[\\/]/,
									priority: 26,
								},
								{
									name: "vendor-dnd-kit",
									test: /[\\/]node_modules[\\/]@dnd-kit[\\/]/,
									priority: 25,
								},
								{
									name: "vendor-day-picker",
									test: /[\\/]node_modules[\\/]react-day-picker[\\/]/,
									priority: 24,
								},
								{
									name: "vendor-date-fns",
									test: /[\\/]node_modules[\\/](?:date-fns|@date-fns)[\\/]/,
									priority: 23,
								},
								{
									name: "vendor-icons",
									test: /[\\/]node_modules[\\/]lucide-react[\\/]/,
									priority: 22,
								},
							],
						},
					},
				},
			},
		},
	},
	server: {
		host: "127.0.0.1",
		port: 3000,
	},
	preview: {
		host: "127.0.0.1",
		port: 8080,
	},
	plugins: [
		devtools(),
		nitro({
			rollupConfig: { external: [/^@sentry\//] },
			rolldownConfig: {
				onwarn(warning, warn) {
					if (warning.code && NITRO_IGNORED_WARNING_CODES.has(warning.code)) {
						return;
					}
					// @tanstack/react-router and @base-ui/react ship "use client" for RSC; Rolldown warns when bundling for Nitro SSR.
					const target = warning.id ?? warning.loc?.file ?? warning.message;
					if (
						warning.code === "MODULE_LEVEL_DIRECTIVE" &&
						IGNORED_DIRECTIVE_MODULES_RE.test(target)
					) {
						return;
					}
					warn(warning);
				},
			},
		}),
		tailwindcss(),
		tanstackStart(),
		viteReact(),
	],
});

export default config;
