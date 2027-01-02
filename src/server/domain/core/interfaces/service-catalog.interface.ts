import type { ServiceCatalogStatusDto } from "#/shared/schemas/core/core-enums.schema";
import type { ServiceCatalog } from "../entities/service-catalog.entity";

export interface ListServiceCatalogsFilter {
	readonly categoryId?: number;
	readonly status?: ServiceCatalogStatusDto;
}

export interface CreatedServiceCatalogResult {
	readonly id: number;
	readonly initialPriceId: number;
}

export interface IServiceCatalogRepository {
	findAll(filter?: ListServiceCatalogsFilter): Promise<ServiceCatalog[]>;
	findById(serviceCatalogId: number): Promise<ServiceCatalog | null>;
	create(catalog: ServiceCatalog): Promise<CreatedServiceCatalogResult>;
	update(catalog: ServiceCatalog): Promise<void>;
}
