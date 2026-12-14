import type { IPetRepository } from "#/server/domain/pets/interfaces/pet.interface";
import type { PetStatisticsResponse } from "#/shared/schemas/pets/pet-responses.schema";

export class GetPetsStatisticsUseCase {
	constructor(private readonly petRepository: IPetRepository) {}

	async execute(): Promise<PetStatisticsResponse> {
		return this.petRepository.getStatistics();
	}
}
