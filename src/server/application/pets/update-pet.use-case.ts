import { Pet } from "#/server/domain/pets/entities/pet.entity";
import type { IPetRepository } from "#/server/domain/pets/interfaces/pet.interface";
import type { UpdatePetInput } from "#/shared/schemas/pets/pet-inputs.schema";
import { PetMapper } from "../mappers/pet.mapper";

export interface UpdatePetUseCaseInput {
	readonly payload: UpdatePetInput;
}

export class UpdatePetUseCase {
	constructor(private readonly petRepository: IPetRepository) {}

	async execute(input: UpdatePetUseCaseInput): Promise<void> {
		const { petId, payload } = input.payload;
		const pet = Pet.prepareForUpdate(petId, PetMapper.toUpdateParams(payload));
		await this.petRepository.update(pet);
	}
}
