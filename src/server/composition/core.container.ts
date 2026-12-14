import "@tanstack/react-start/server-only";
import { ListGeoDistrictsUseCase } from "#/server/application/core/list-geo-districts.use-case";
import { ListGeoProvincesUseCase } from "#/server/application/core/list-geo-provinces.use-case";
import { ListGeoSubdistrictsUseCase } from "#/server/application/core/list-geo-subdistricts.use-case";
import { LookupGeoPostalCodeUseCase } from "#/server/application/core/lookup-geo-postal-code.use-case";
import { SearchGeoAddressesUseCase } from "#/server/application/core/search-geo-addresses.use-case";
import { geoThaiRepository } from "./repositories";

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
