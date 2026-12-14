import { GeoThaiMapper } from "#/server/application/mappers/geo-thai.mapper";
import type { IGeoThaiRepository } from "#/server/domain/core/interfaces/geo-thai.interface";
import type { GeoProvinceDto } from "#/shared/schemas/core/core-responses.schema";

export class ListGeoProvincesUseCase {
	constructor(private readonly geoThaiRepository: IGeoThaiRepository) {}

	execute(): GeoProvinceDto[] {
		return this.geoThaiRepository
			.listProvinces()
			.map(GeoThaiMapper.toProvinceDto);
	}
}
