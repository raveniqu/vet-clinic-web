import { Pet } from "#/server/domain/pets/entities/pet.entity";
import type { IPetRepository } from "#/server/domain/pets/interfaces/pet.interface";
import type {
	PetDetailResponse,
	RegisterPetInput,
} from "#/shared/schemas/pets.schema";
import { PetMapper } from "../mappers/pet.mapper";

export interface RegisterPetUseCaseInput {
	readonly payload: RegisterPetInput;
}

export class RegisterPetUseCase {
	constructor(private readonly petRepository: IPetRepository) {}

	async execute(input: RegisterPetUseCaseInput): Promise<PetDetailResponse> {
		const newPet = Pet.create(PetMapper.toCreateParams(input.payload));
		const createdPet = await this.petRepository.create(newPet);
		return PetMapper.toDto(createdPet);
	}
}
