import type { IPetRepository } from "#/server/domain/pets/interfaces/pet.interface";
import type {
	PetListResponse,
	PetsSearchParams,
} from "#/shared/schemas/pets.schema";

export interface ListPetsUseCaseInput {
	readonly payload: PetsSearchParams;
}

export class ListPetsUseCase {
	constructor(private readonly petRepository: IPetRepository) {}

	async execute(input: ListPetsUseCaseInput): Promise<PetListResponse> {
		return this.petRepository.listPets(input.payload);
	}
}
