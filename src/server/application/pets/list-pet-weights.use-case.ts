import type { IPetRepository } from "#/server/domain/pets/interfaces/pet.interface";
import type { PetWeightListResponse } from "#/shared/schemas/pets/pet-responses.schema";

export interface ListPetWeightsUseCaseInput {
	readonly petId: number;
}

export class ListPetWeightsUseCase {
	constructor(private readonly petRepository: IPetRepository) {}

	async execute(
		input: ListPetWeightsUseCaseInput,
	): Promise<PetWeightListResponse> {
		return this.petRepository.listWeights(input.petId);
	}
}
