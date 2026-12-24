import { z } from "zod";
import {
	encounterDetailTabSchema,
	encounterStatusSchema,
	encounterTypeSchema,
} from "#/shared/schemas/encounters/encounter-enums.schema";
import type { EncounterListQueryInput } from "#/shared/schemas/encounters/encounter-inputs.schema";
import {
	DEFAULT_PAGE,
	DEFAULT_PAGE_SIZE,
} from "#/shared/schemas/pagination.schema";

function normalizeArraySearchParam(value: unknown): unknown {
	if (value === undefined || value === null || value === "") {
		return undefined;
	}
	return Array.isArray(value) ? value : [value];
}

function normalizeBooleanSearchParam(value: unknown): boolean | undefined {
	if (value === true || value === "true") return true;
	if (value === false || value === "false") return false;
	return undefined;
}

export const encountersRouteSearchSchema = z.object({
	page: z.coerce.number().int().min(1).default(DEFAULT_PAGE),
	limit: z.coerce.number().int().min(1).max(100).default(DEFAULT_PAGE_SIZE),
	search: z.string().trim().max(100).optional(),
	statuses: z.preprocess(
		normalizeArraySearchParam,
		z.array(encounterStatusSchema).optional(),
	),
	encounterTypes: z.preprocess(
		normalizeArraySearchParam,
		z.array(encounterTypeSchema).optional(),
	),
	vetIds: z.preprocess(
		normalizeArraySearchParam,
		z.array(z.coerce.number().int().positive()).optional(),
	),
	closedTodayOnly: z.preprocess(
		normalizeBooleanSearchParam,
		z.boolean().optional(),
	),
});

export type EncountersRouteSearch = z.infer<typeof encountersRouteSearchSchema>;

export function pickEncountersApiSearchParams(
	routeSearch: EncountersRouteSearch,
): EncounterListQueryInput {
	return {
		page: routeSearch.page,
		limit: routeSearch.limit,
		search: routeSearch.search || undefined,
		statuses:
			routeSearch.statuses && routeSearch.statuses.length > 0
				? routeSearch.statuses
				: undefined,
		encounterTypes:
			routeSearch.encounterTypes && routeSearch.encounterTypes.length > 0
				? routeSearch.encounterTypes
				: undefined,
		vetIds:
			routeSearch.vetIds && routeSearch.vetIds.length > 0
				? routeSearch.vetIds
				: undefined,
		closedTodayOnly: routeSearch.closedTodayOnly ? true : undefined,
	};
}

export const encounterSafetySectionSchema = z.enum(["safety", "vaccines"]);
export type EncounterSafetySectionDto = z.infer<
	typeof encounterSafetySectionSchema
>;

export const encounterDocumentsSectionSchema = z.enum([
	"follow-ups",
	"documents",
]);
export type EncounterDocumentsSectionDto = z.infer<
	typeof encounterDocumentsSectionSchema
>;

export const encounterDetailRouteSearchSchema = z.object({
	tab: encounterDetailTabSchema.catch("clinical").default("clinical"),
	section: encounterSafetySectionSchema.optional().catch(undefined),
	docSection: encounterDocumentsSectionSchema.optional().catch(undefined),
	highlightId: z.coerce.number().int().positive().optional(),
});

export type EncounterDetailRouteSearch = z.infer<
	typeof encounterDetailRouteSearchSchema
>;
