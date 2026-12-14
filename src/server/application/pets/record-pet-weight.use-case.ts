import type { IPetRepository } from "#/server/domain/pets/interfaces/pet.interface";
import type { RecordPetWeightInput } from "#/shared/schemas/pets/pet-inputs.schema";
import type { CreatedPetResourceResponse } from "#/shared/schemas/pets/pet-responses.schema";
import { PetMapper } from "../mappers/pet.mapper";

export interface RecordPetWeightUseCaseInput {
	readonly payload: RecordPetWeightInput;
}

export class RecordPetWeightUseCase {
	constructor(private readonly petRepository: IPetRepository) {}

	async execute(
		input: RecordPetWeightUseCaseInput,
	): Promise<CreatedPetResourceResponse> {
		const persistenceInput = PetMapper.toRecordWeightParams(input.payload);
		return this.petRepository.recordWeight(persistenceInput);
	}
}
