import type {
	GeoAddressSearchInput,
	GeoDistrictsQueryInput,
	GeoPostalLookupInput,
	GeoSubdistrictsQueryInput,
} from "#/shared/schemas/core/core-inputs.schema";

export const coreKeys = {
	all: ["core"] as const,
	clinicProfile: () => [...coreKeys.all, "clinic-profile"] as const,
	serviceCategories: () => [...coreKeys.all, "service-categories"] as const,
	serviceCatalogs: () => [...coreKeys.all, "service-catalogs"] as const,
	servicePrices: () => [...coreKeys.all, "service-prices"] as const,
	clinicBusinessHours: () =>
		[...coreKeys.all, "clinic-business-hours"] as const,
	clinicClosures: () => [...coreKeys.all, "clinic-closures"] as const,
	geoProvinces: () => [...coreKeys.all, "geo-provinces"] as const,
	geoDistricts: (params: GeoDistrictsQueryInput) =>
		[
			...coreKeys.all,
			"geo-districts",
			params.provinceName ?? "",
			params.searchQuery ?? "",
		] as const,
	geoSubdistricts: (params: GeoSubdistrictsQueryInput) =>
		[
			...coreKeys.all,
			"geo-subdistricts",
			params.provinceName,
			params.districtName,
			params.searchQuery ?? "",
		] as const,
	geoAddressSearch: (params: GeoAddressSearchInput) =>
		[
			...coreKeys.all,
			"geo-address-search",
			params.query,
			params.limit,
		] as const,
	geoPostalLookup: (params: GeoPostalLookupInput) =>
		[...coreKeys.all, "geo-postal-lookup", params.postalCode] as const,
};
