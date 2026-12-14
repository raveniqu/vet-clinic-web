import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { searchGeoAddressesQuery } from "#/client/caches/core/queries/search-geo-addresses.query";
import type { GeoAddressSuggestionDto } from "#/shared/schemas/core/core-responses.schema";
import { useDebouncedValue } from "./use-debounced-value";

export type GeoAddressSuggestion = GeoAddressSuggestionDto;

export function useGeoThai() {
	const [query, setQuery] = useState("");
	const trimmedQuery = query.trim();
	const debouncedQuery = useDebouncedValue(trimmedQuery, 200);
	const canSearch = debouncedQuery.length >= 2;

	const { data } = useQuery({
		...searchGeoAddressesQuery({
			query: canSearch ? debouncedQuery : "__idle__",
			limit: 8,
		}),
		enabled: canSearch,
	});

	return {
		query,
		setQuery,
		suggestions: canSearch ? (data ?? []) : [],
	};
}
