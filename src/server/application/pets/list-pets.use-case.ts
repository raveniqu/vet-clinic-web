import type { IPetRepository } from "#/server/domain/pets/interfaces/pet.interface";
import type { PetsSearchParams } from "#/shared/schemas/pets/pet-inputs.schema";
import type { PetListResponse } from "#/shared/schemas/pets/pet-responses.schema";

export interface ListPetsUseCaseInput {
	readonly payload: PetsSearchParams;
}

export class ListPetsUseCase {
	constructor(private readonly petRepository: IPetRepository) {}

	async execute(input: ListPetsUseCaseInput): Promise<PetListResponse> {
		return this.petRepository.listPets(input.payload);
	}
}
