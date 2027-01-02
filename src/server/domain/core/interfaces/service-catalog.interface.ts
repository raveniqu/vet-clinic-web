import type { ServiceCatalog } from "../entities/service-catalog.entity";

export interface CreatedServiceCatalogResult {
	readonly id: number;
	readonly initialPriceId: number;
}

export interface IServiceCatalogRepository {
	findAll(): Promise<ServiceCatalog[]>;
	create(catalog: ServiceCatalog): Promise<CreatedServiceCatalogResult>;
	update(catalog: ServiceCatalog): Promise<void>;
}
