import { NotFoundDomainError } from "#/server/domain/common/errors";
import type { IPetRepository } from "#/server/domain/pets/interfaces/pet.interface";
import type { PetDetailResponse } from "#/shared/schemas/pets/pet-responses.schema";
import { PetMapper } from "../mappers/pet.mapper";

export interface GetPetByIdUseCaseInput {
	readonly petId: number;
}

export class GetPetByIdUseCase {
	constructor(private readonly petRepository: IPetRepository) {}

	async execute(input: GetPetByIdUseCaseInput): Promise<PetDetailResponse> {
		const pet = await this.petRepository.findById(input.petId);
		if (!pet) {
			throw new NotFoundDomainError(`Pet ${input.petId} was not found.`);
		}
		return PetMapper.toDto(pet);
	}
}
