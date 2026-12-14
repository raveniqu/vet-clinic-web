import type { IPetRepository } from "#/server/domain/pets/interfaces/pet.interface";
import type { PatchPetStatusInput } from "#/shared/schemas/pets/pet-inputs.schema";

export interface UpdatePetStatusUseCaseInput {
	readonly payload: PatchPetStatusInput;
}

export class UpdatePetStatusUseCase {
	constructor(private readonly petRepository: IPetRepository) {}

	async execute(input: UpdatePetStatusUseCaseInput): Promise<void> {
		await this.petRepository.updateStatus(
			input.payload.petId,
			input.payload.status,
		);
	}
}
