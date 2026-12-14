import { GeoThaiMapper } from "#/server/application/mappers/geo-thai.mapper";
import type { IGeoThaiRepository } from "#/server/domain/core/interfaces/geo-thai.interface";
import type { GeoAddressSearchInput } from "#/shared/schemas/core/core-inputs.schema";
import type { GeoAddressSuggestionDto } from "#/shared/schemas/core/core-responses.schema";

export interface SearchGeoAddressesUseCaseInput {
	readonly payload: GeoAddressSearchInput;
}

export class SearchGeoAddressesUseCase {
	constructor(private readonly geoThaiRepository: IGeoThaiRepository) {}

	execute(input: SearchGeoAddressesUseCaseInput): GeoAddressSuggestionDto[] {
		return this.geoThaiRepository
			.searchAddresses(input.payload)
			.map(GeoThaiMapper.toSuggestionDto);
	}
}
