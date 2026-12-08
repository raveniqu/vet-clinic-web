import type { IPetRepository } from "#/server/domain/pets/interfaces/pet.interface";

export interface DeletePetUseCaseInput {
	readonly petId: number;
}

export class DeletePetUseCase {
	constructor(private readonly petRepository: IPetRepository) {}

	async execute(input: DeletePetUseCaseInput): Promise<void> {
		await this.petRepository.deleteById(input.petId);
	}
}
