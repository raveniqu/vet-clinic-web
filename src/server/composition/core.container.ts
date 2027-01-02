import "@tanstack/react-start/server-only";
import { CreateServiceCatalogUseCase } from "#/server/application/core/create-service-catalog.use-case";
import { CreateServiceCategoryUseCase } from "#/server/application/core/create-service-category.use-case";
import { CreateServicePriceUseCase } from "#/server/application/core/create-service-price.use-case";
import { DeleteServiceCategoryUseCase } from "#/server/application/core/delete-service-category.use-case";
import { GetClinicBusinessHoursUseCase } from "#/server/application/core/get-clinic-business-hours.use-case";
import { GetClinicProfileUseCase } from "#/server/application/core/get-clinic-profile.use-case";
import { GetServiceCatalogByIdUseCase } from "#/server/application/core/get-service-catalog-by-id.use-case";
import { ListGeoDistrictsUseCase } from "#/server/application/core/list-geo-districts.use-case";
import { ListGeoProvincesUseCase } from "#/server/application/core/list-geo-provinces.use-case";
import { ListGeoSubdistrictsUseCase } from "#/server/application/core/list-geo-subdistricts.use-case";
import { ListServiceCatalogsUseCase } from "#/server/application/core/list-service-catalogs.use-case";
import { ListServiceCategoriesUseCase } from "#/server/application/core/list-service-categories.use-case";
import { ListServicePricesUseCase } from "#/server/application/core/list-service-prices.use-case";
import { LookupGeoPostalCodeUseCase } from "#/server/application/core/lookup-geo-postal-code.use-case";
import { ReorderServiceCategoriesUseCase } from "#/server/application/core/reorder-service-categories.use-case";
import { SearchGeoAddressesUseCase } from "#/server/application/core/search-geo-addresses.use-case";
import { UpdateClinicBusinessHoursUseCase } from "#/server/application/core/update-clinic-business-hours.use-case";
import { UpdateClinicProfileUseCase } from "#/server/application/core/update-clinic-profile.use-case";
import { UpdateServiceCatalogUseCase } from "#/server/application/core/update-service-catalog.use-case";
import { UpdateServiceCategoryUseCase } from "#/server/application/core/update-service-category.use-case";
import { UpdateServicePriceUseCase } from "#/server/application/core/update-service-price.use-case";
import { UpdateServicePriceStatusUseCase } from "#/server/application/core/update-service-price-status.use-case";
import {
	clinicBusinessHoursRepository,
	clinicProfileRepository,
	geoThaiRepository,
	serviceCatalogRepository,
	serviceCategoryRepository,
	servicePriceRepository,
} from "./repositories";

export const getClinicBusinessHoursUseCase = new GetClinicBusinessHoursUseCase(
	clinicBusinessHoursRepository,
);
export const updateClinicBusinessHoursUseCase =
	new UpdateClinicBusinessHoursUseCase(clinicBusinessHoursRepository);
export const getClinicProfileUseCase = new GetClinicProfileUseCase(
	clinicProfileRepository,
);
export const updateClinicProfileUseCase = new UpdateClinicProfileUseCase(
	clinicProfileRepository,
);
export const listServiceCategoriesUseCase = new ListServiceCategoriesUseCase(
	serviceCategoryRepository,
);
export const createServiceCategoryUseCase = new CreateServiceCategoryUseCase(
	serviceCategoryRepository,
);
export const updateServiceCategoryUseCase = new UpdateServiceCategoryUseCase(
	serviceCategoryRepository,
);
export const reorderServiceCategoriesUseCase =
	new ReorderServiceCategoriesUseCase(serviceCategoryRepository);
export const deleteServiceCategoryUseCase = new DeleteServiceCategoryUseCase(
	serviceCategoryRepository,
);
export const listServiceCatalogsUseCase = new ListServiceCatalogsUseCase(
	serviceCatalogRepository,
);
export const getServiceCatalogByIdUseCase = new GetServiceCatalogByIdUseCase(
	serviceCatalogRepository,
);
export const createServiceCatalogUseCase = new CreateServiceCatalogUseCase(
	serviceCatalogRepository,
);
export const updateServiceCatalogUseCase = new UpdateServiceCatalogUseCase(
	serviceCatalogRepository,
);
export const listServicePricesUseCase = new ListServicePricesUseCase(
	servicePriceRepository,
);
export const createServicePriceUseCase = new CreateServicePriceUseCase(
	servicePriceRepository,
);
export const updateServicePriceUseCase = new UpdateServicePriceUseCase(
	servicePriceRepository,
);
export const updateServicePriceStatusUseCase =
	new UpdateServicePriceStatusUseCase(servicePriceRepository);
export const listGeoProvincesUseCase = new ListGeoProvincesUseCase(
	geoThaiRepository,
);
export const listGeoDistrictsUseCase = new ListGeoDistrictsUseCase(
	geoThaiRepository,
);
export const listGeoSubdistrictsUseCase = new ListGeoSubdistrictsUseCase(
	geoThaiRepository,
);
export const searchGeoAddressesUseCase = new SearchGeoAddressesUseCase(
	geoThaiRepository,
);
export const lookupGeoPostalCodeUseCase = new LookupGeoPostalCodeUseCase(
	geoThaiRepository,
);
