import { GeoThaiMapper } from "#/server/application/mappers/geo-thai.mapper";
import type { IGeoThaiRepository } from "#/server/domain/core/interfaces/geo-thai.interface";
import type { GeoPostalLookupInput } from "#/shared/schemas/core/core-inputs.schema";
import type { GeoPostalLookupResultDto } from "#/shared/schemas/core/core-responses.schema";

export interface LookupGeoPostalCodeUseCaseInput {
	readonly payload: GeoPostalLookupInput;
}

export class LookupGeoPostalCodeUseCase {
	constructor(private readonly geoThaiRepository: IGeoThaiRepository) {}

	execute(input: LookupGeoPostalCodeUseCaseInput): GeoPostalLookupResultDto {
		return GeoThaiMapper.toPostalLookupDto(
			this.geoThaiRepository.lookupByPostalCode(input.payload.postalCode),
		);
	}
}
