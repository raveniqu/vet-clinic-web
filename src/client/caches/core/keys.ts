export const coreKeys = {
	all: ["core"] as const,
	serviceCategories: () => [...coreKeys.all, "service-categories"] as const,
	serviceCatalogs: () => [...coreKeys.all, "service-catalogs"] as const,
	servicePrices: () => [...coreKeys.all, "service-prices"] as const,
	clinicScheduleConfig: () =>
		[...coreKeys.all, "clinic-schedule-config"] as const,
};
