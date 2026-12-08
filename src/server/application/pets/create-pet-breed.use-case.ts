import { normalizeRequiredString } from "#/server/domain/common/domain-guards";
import type { IPetRepository } from "#/server/domain/pets/interfaces/pet.interface";
import type {
	CreatedPetResourceResponse,
	CreatePetBreedInput,
} from "#/shared/schemas/pets.schema";
import { PET_BREED_CODE_MAX_LENGTH } from "#/shared/schemas/pets.schema";

export interface CreatePetBreedUseCaseInput {
	readonly payload: CreatePetBreedInput;
}

export class CreatePetBreedUseCase {
	constructor(private readonly petRepository: IPetRepository) {}

	async execute(
		input: CreatePetBreedUseCaseInput,
	): Promise<CreatedPetResourceResponse> {
		const normalizedCode = normalizeRequiredString(
			input.payload.breedCode,
			"breedCode",
			PET_BREED_CODE_MAX_LENGTH,
		);
		return this.petRepository.createBreed({
			speciesId: input.payload.speciesId,
			breedCode: normalizedCode,
		});
	}
}
