import type {
	CreatedPetResourceResponse,
	CreatePetBreedInput,
	PetBreedListResponse,
	PetListResponse,
	PetSpeciesListResponse,
	PetStatisticsResponse,
	PetStatusDto,
	PetsSearchParams,
	PetWeightListResponse,
} from "#/shared/schemas/pets.schema";
import type { Pet } from "../entities/pet.entity";
import type { WeightKg } from "../value-objects/weight-kg.vo";

export interface RecordPetWeightPersistenceInput {
	readonly petId: number;
	readonly weightKg: WeightKg;
	readonly measuredAt: string | null;
}

export interface IPetRepository {
	listPets(query: PetsSearchParams): Promise<PetListResponse>;
	getStatistics(): Promise<PetStatisticsResponse>;
	findById(petId: number): Promise<Pet | null>;
	create(pet: Pet): Promise<Pet>;
	update(pet: Pet): Promise<void>;
	updateStatus(petId: number, status: PetStatusDto): Promise<void>;
	deleteById(petId: number): Promise<void>;
	listSpecies(): Promise<PetSpeciesListResponse>;
	createSpecies(speciesCode: string): Promise<CreatedPetResourceResponse>;
	listBreeds(speciesId: number): Promise<PetBreedListResponse>;
	createBreed(input: CreatePetBreedInput): Promise<CreatedPetResourceResponse>;
	listWeights(petId: number): Promise<PetWeightListResponse>;
	recordWeight(
		input: RecordPetWeightPersistenceInput,
	): Promise<CreatedPetResourceResponse>;
}
