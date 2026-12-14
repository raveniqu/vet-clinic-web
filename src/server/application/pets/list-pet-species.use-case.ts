import type { IPetRepository } from "#/server/domain/pets/interfaces/pet.interface";
import type { PetSpeciesListResponse } from "#/shared/schemas/pets/pet-responses.schema";

export class ListPetSpeciesUseCase {
	constructor(private readonly petRepository: IPetRepository) {}

	async execute(): Promise<PetSpeciesListResponse> {
		return this.petRepository.listSpecies();
	}
}
