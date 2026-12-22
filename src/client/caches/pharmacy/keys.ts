import type {
	ListPharmacyDispensingsFilterInput,
	ListPharmacyProductLotsFilterInput,
	ListPharmacyProductsFilterInput,
	ListPharmacyStockMovementsFilterInput,
} from "#/shared/schemas/pharmacy/pharmacy-inputs.schema";

export const pharmacyKeys = {
	all: ["pharmacy"] as const,
	products: (filters?: ListPharmacyProductsFilterInput) =>
		[...pharmacyKeys.all, "products", filters ?? {}] as const,
	productLots: (filters?: ListPharmacyProductLotsFilterInput) =>
		[...pharmacyKeys.all, "product-lots", filters ?? {}] as const,
	dispensings: (filters?: ListPharmacyDispensingsFilterInput) =>
		[...pharmacyKeys.all, "dispensings", filters ?? {}] as const,
	stockMovements: (filters?: ListPharmacyStockMovementsFilterInput) =>
		[...pharmacyKeys.all, "stock-movements", filters ?? {}] as const,
};
