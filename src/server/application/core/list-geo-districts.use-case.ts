import { GeoThaiMapper } from "#/server/application/mappers/geo-thai.mapper";
import type { IGeoThaiRepository } from "#/server/domain/core/interfaces/geo-thai.interface";
import type { GeoDistrictsQueryInput } from "#/shared/schemas/core/core-inputs.schema";
import type { GeoDistrictItemDto } from "#/shared/schemas/core/core-responses.schema";

export interface ListGeoDistrictsUseCaseInput {
	readonly payload: GeoDistrictsQueryInput;
}

export class ListGeoDistrictsUseCase {
	constructor(private readonly geoThaiRepository: IGeoThaiRepository) {}

	execute(input: ListGeoDistrictsUseCaseInput): GeoDistrictItemDto[] {
		return this.geoThaiRepository
			.listDistricts(input.payload)
			.map(GeoThaiMapper.toDistrictDto);
	}
}
