import type { IPetRepository } from "#/server/domain/pets/interfaces/pet.interface";
import type { PetBreedListResponse } from "#/shared/schemas/pets/pet-responses.schema";

export interface ListPetBreedsUseCaseInput {
	readonly speciesId: number;
}

export class ListPetBreedsUseCase {
	constructor(private readonly petRepository: IPetRepository) {}

	async execute(
		input: ListPetBreedsUseCaseInput,
	): Promise<PetBreedListResponse> {
		return this.petRepository.listBreeds(input.speciesId);
	}
}
