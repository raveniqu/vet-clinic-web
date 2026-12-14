import { GeoThaiMapper } from "#/server/application/mappers/geo-thai.mapper";
import type { IGeoThaiRepository } from "#/server/domain/core/interfaces/geo-thai.interface";
import type { GeoSubdistrictsQueryInput } from "#/shared/schemas/core/core-inputs.schema";
import type { GeoSubdistrictItemDto } from "#/shared/schemas/core/core-responses.schema";

export interface ListGeoSubdistrictsUseCaseInput {
	readonly payload: GeoSubdistrictsQueryInput;
}

export class ListGeoSubdistrictsUseCase {
	constructor(private readonly geoThaiRepository: IGeoThaiRepository) {}

	execute(input: ListGeoSubdistrictsUseCaseInput): GeoSubdistrictItemDto[] {
		return this.geoThaiRepository
			.listSubdistricts(input.payload)
			.map(GeoThaiMapper.toSubdistrictDto);
	}
}
