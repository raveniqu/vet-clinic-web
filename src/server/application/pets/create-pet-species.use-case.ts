import { normalizeRequiredString } from "#/server/domain/common/domain-guards";
import type { IPetRepository } from "#/server/domain/pets/interfaces/pet.interface";
import type {
	CreatedPetResourceResponse,
	CreatePetSpeciesInput,
} from "#/shared/schemas/pets.schema";
import { PET_SPECIES_CODE_MAX_LENGTH } from "#/shared/schemas/pets.schema";

export interface CreatePetSpeciesUseCaseInput {
	readonly payload: CreatePetSpeciesInput;
}

export class CreatePetSpeciesUseCase {
	constructor(private readonly petRepository: IPetRepository) {}

	async execute(
		input: CreatePetSpeciesUseCaseInput,
	): Promise<CreatedPetResourceResponse> {
		const normalizedCode = normalizeRequiredString(
			input.payload.speciesCode,
			"speciesCode",
			PET_SPECIES_CODE_MAX_LENGTH,
		);
		return this.petRepository.createSpecies(normalizedCode);
	}
}
