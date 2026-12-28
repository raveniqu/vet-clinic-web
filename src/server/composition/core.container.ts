import "@tanstack/react-start/server-only";
import { GetClinicBusinessHoursUseCase } from "#/server/application/core/get-clinic-business-hours.use-case";
import { GetClinicProfileUseCase } from "#/server/application/core/get-clinic-profile.use-case";
import { ListGeoDistrictsUseCase } from "#/server/application/core/list-geo-districts.use-case";
import { ListGeoProvincesUseCase } from "#/server/application/core/list-geo-provinces.use-case";
import { ListGeoSubdistrictsUseCase } from "#/server/application/core/list-geo-subdistricts.use-case";
import { LookupGeoPostalCodeUseCase } from "#/server/application/core/lookup-geo-postal-code.use-case";
import { SearchGeoAddressesUseCase } from "#/server/application/core/search-geo-addresses.use-case";
import { UpdateClinicBusinessHoursUseCase } from "#/server/application/core/update-clinic-business-hours.use-case";
import { UpdateClinicProfileUseCase } from "#/server/application/core/update-clinic-profile.use-case";
import {
	clinicBusinessHoursRepository,
	clinicProfileRepository,
	geoThaiRepository,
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
