import { ValidationDomainError } from "#/server/domain/common/errors";
import { Pet } from "#/server/domain/pets/entities/pet.entity";
import type {
	IPetRepository,
	RecordPetWeightPersistenceInput,
} from "#/server/domain/pets/interfaces/pet.interface";
import { MicrochipNumber } from "#/server/domain/pets/value-objects/microchip-number.vo";
import { PetCalendarDate } from "#/server/domain/pets/value-objects/pet-calendar-date.vo";
import { PetCode } from "#/server/domain/pets/value-objects/pet-code.vo";
import { WeightKg } from "#/server/domain/pets/value-objects/weight-kg.vo";
import type {
	CreatedPetResourceResponse,
	CreatePetBreedInput,
	PetBreedListResponse,
	PetDetailOwnerSummaryDto,
	PetListItem,
	PetListResponse,
	PetSpeciesListResponse,
	PetStatisticsResponse,
	PetStatusDto,
	PetsSearchParams,
	PetWeightListResponse,
} from "#/shared/schemas/pets.schema";
import type { ApiClient } from "../http/api-client";
import { UpstreamServiceError } from "../http/errors";
import { getApiRequestContext } from "../http/request-context";
import type {
	PetApiCreateBreedRequest,
	PetApiCreateSpeciesRequest,
	PetApiDetailOwnerAddress,
	PetApiDetailOwnerSummary,
	PetApiDetailResponse,
	PetApiListItem,
	PetApiPatchStatusRequest,
	PetApiRecordWeightRequest,
	PetApiRegisterRequest,
	PetApiUpdateRequest,
} from "./pet-api.schemas";
import {
	petApiBreedListResponseSchema,
	petApiCreatedResourceResponseSchema,
	petApiDetailResponseSchema,
	petApiListResponseSchema,
	petApiSpeciesListResponseSchema,
	petApiStatisticsResponseSchema,
	petApiWeightListResponseSchema,
} from "./pet-api.schemas";

const DEFAULT_POST_CREATE_RETRY_DELAYS_MS = [150, 350] as const;

function assertPositiveId(value: number, fieldName: string): void {
	if (!Number.isInteger(value) || value <= 0) {
		throw new ValidationDomainError(`${fieldName} must be a positive integer.`);
	}
}

async function sleepWithAbort(
	delayMs: number,
	signal?: AbortSignal,
): Promise<void> {
	if (signal?.aborted) {
		throw new UpstreamServiceError("Upstream API request was cancelled.");
	}
	if (delayMs <= 0) {
		return;
	}

	await new Promise<void>((resolve, reject) => {
		const onAbort = () => {
			clearTimeout(timer);
			reject(new UpstreamServiceError("Upstream API request was cancelled."));
		};
		const timer = setTimeout(() => {
			signal?.removeEventListener("abort", onAbort);
			resolve();
		}, delayMs);

		signal?.addEventListener("abort", onAbort, { once: true });
	});
}

function mapWireListItem(wire: PetApiListItem): PetListItem {
	return {
		petId: wire.id,
		petName: wire.pet_name,
		petCode: wire.pet_code,
		speciesCode: wire.species_code,
		breedCode: wire.breed_code,
		dateOfBirth: wire.date_of_birth,
		isEstimatedDateOfBirth: wire.is_estimated_date_of_birth,
		latestWeightKg: wire.latest_weight_kg,
		reproductiveStatus: wire.reproductive_status,
		status: wire.status,
		createdAt: wire.created_at,
		owner: {
			ownerId: wire.owner.id,
			prefix: wire.owner.prefix,
			firstName: wire.owner.first_name,
			lastName: wire.owner.last_name,
			phoneNumber: wire.owner.phone_no,
		},
	};
}

function mapWireDetailOwnerAddress(
	wire: PetApiDetailOwnerAddress | null,
): PetDetailOwnerSummaryDto["residentialAddress"] {
	if (!wire) {
		return null;
	}
	return {
		addressId: wire.id,
		addressLine: wire.address_line,
		subdistrict: wire.subdistrict,
		district: wire.district,
		province: wire.province,
		postalCode: wire.postal_code,
	};
}

function mapWireDetailOwnerSummary(
	wire: PetApiDetailOwnerSummary,
): PetDetailOwnerSummaryDto {
	return {
		ownerId: wire.id,
		ownerType: wire.type,
		prefix: wire.prefix,
		firstName: wire.first_name,
		lastName: wire.last_name,
		ownerCode: wire.owner_code,
		phoneNumber: wire.phone_no,
		lineId: wire.line_id,
		email: wire.email,
		residentialAddress: mapWireDetailOwnerAddress(wire.residential_address),
	};
}

function mapCommonWriteRequestFields(pet: Pet): PetApiUpdateRequest {
	return {
		owner_id: pet.ownerId,
		name: pet.name,
		species_id: pet.speciesId,
		breed_id: pet.breedId,
		sex: pet.sex,
		reproductive_status: pet.reproductiveStatus,
		date_of_birth: pet.dateOfBirth ? pet.dateOfBirth.isoDate : null,
		is_estimated_date_of_birth: pet.isEstimatedDateOfBirth,
		color: pet.color,
		temperament: pet.temperament,
		microchip_number: pet.microchipNumber ? pet.microchipNumber.value : null,
	};
}

export class ApiPetRepository implements IPetRepository {
	constructor(
		private readonly apiClient: ApiClient,
		private readonly postCreateRetryDelaysMs: readonly number[] = DEFAULT_POST_CREATE_RETRY_DELAYS_MS,
	) {}

	async listPets(query: PetsSearchParams): Promise<PetListResponse> {
		const wire = await this.apiClient.getJson(
			"/api/v1/pets",
			petApiListResponseSchema,
			{
				query: {
					page: query.page,
					limit: query.limit,
					search: query.search,
					owner_id: query.ownerId,
					sort: query.sort,
				},
			},
		);

		return {
			page: wire.page,
			limit: wire.limit,
			totalItems: wire.total_items,
			totalPages: wire.total_pages,
			hasNext: wire.has_next,
			hasPrev: wire.has_prev,
			data: wire.data.map(mapWireListItem),
		};
	}

	async getStatistics(): Promise<PetStatisticsResponse> {
		const wire = await this.apiClient.getJson(
			"/api/v1/pets/statistics",
			petApiStatisticsResponseSchema,
		);

		return {
			totalPets: wire.total_pets,
			totalDogs: wire.total_dogs,
			totalCats: wire.total_cats,
		};
	}

	async findById(petId: number): Promise<Pet | null> {
		assertPositiveId(petId, "petId");

		const wire = await this.apiClient.getOptionalJson(
			`/api/v1/pets/${petId}`,
			petApiDetailResponseSchema,
		);

		if (!wire) {
			return null;
		}

		return this.toEntity(wire);
	}

	async create(pet: Pet): Promise<Pet> {
		const requestBody: PetApiRegisterRequest = {
			...mapCommonWriteRequestFields(pet),
			initial_allergy_history: pet.initialAllergyHistory,
			initial_medical_history: pet.initialMedicalHistory,
			registration_weight_kg: pet.registrationWeightKg
				? pet.registrationWeightKg.value
				: null,
		};

		const createdRef = await this.apiClient.postJson(
			"/api/v1/pets",
			requestBody,
			petApiCreatedResourceResponseSchema,
		);

		return this.findCreatedByIdWithRetry(createdRef.id);
	}

	async update(pet: Pet): Promise<void> {
		assertPositiveId(pet.id, "petId");
		const requestBody: PetApiUpdateRequest = mapCommonWriteRequestFields(pet);
		await this.apiClient.putNoContent(`/api/v1/pets/${pet.id}`, requestBody);
	}

	async updateStatus(petId: number, status: PetStatusDto): Promise<void> {
		assertPositiveId(petId, "petId");
		const requestBody: PetApiPatchStatusRequest = { status };
		await this.apiClient.patchNoContent(`/api/v1/pets/${petId}`, requestBody);
	}

	async deleteById(petId: number): Promise<void> {
		assertPositiveId(petId, "petId");
		await this.apiClient.deleteNoContent(`/api/v1/pets/${petId}`);
	}

	async listSpecies(): Promise<PetSpeciesListResponse> {
		const wire = await this.apiClient.getJson(
			"/api/v1/pet-species",
			petApiSpeciesListResponseSchema,
		);

		return {
			species: wire.species.map((item) => ({
				id: item.id,
				speciesCode: item.species_code,
				createdAt: item.created_at,
			})),
		};
	}

	async createSpecies(
		speciesCode: string,
	): Promise<CreatedPetResourceResponse> {
		const requestBody: PetApiCreateSpeciesRequest = {
			species_code: speciesCode,
		};
		return this.apiClient.postJson(
			"/api/v1/pet-species",
			requestBody,
			petApiCreatedResourceResponseSchema,
		);
	}

	async listBreeds(speciesId: number): Promise<PetBreedListResponse> {
		assertPositiveId(speciesId, "speciesId");
		const wire = await this.apiClient.getJson(
			`/api/v1/pet-species/${speciesId}/breeds`,
			petApiBreedListResponseSchema,
		);

		return {
			breeds: wire.breeds.map((item) => ({
				id: item.id,
				breedCode: item.breed_code,
				createdAt: item.created_at,
			})),
		};
	}

	async createBreed(
		input: CreatePetBreedInput,
	): Promise<CreatedPetResourceResponse> {
		assertPositiveId(input.speciesId, "speciesId");
		const requestBody: PetApiCreateBreedRequest = {
			breed_code: input.breedCode,
		};
		return this.apiClient.postJson(
			`/api/v1/pet-species/${input.speciesId}/breeds`,
			requestBody,
			petApiCreatedResourceResponseSchema,
		);
	}

	async listWeights(petId: number): Promise<PetWeightListResponse> {
		assertPositiveId(petId, "petId");
		const wire = await this.apiClient.getJson(
			`/api/v1/pets/${petId}/weights`,
			petApiWeightListResponseSchema,
		);

		return {
			weights: wire.weights.map((item) => ({
				weightId: item.id,
				weightKg: item.weight_kg,
				measuredAt: item.measured_at,
				createdAt: item.created_at,
			})),
		};
	}

	async recordWeight(
		input: RecordPetWeightPersistenceInput,
	): Promise<CreatedPetResourceResponse> {
		assertPositiveId(input.petId, "petId");
		const requestBody: PetApiRecordWeightRequest = {
			new_weight_kg: input.weightKg.value,
			...(input.measuredAt ? { measured_at: input.measuredAt } : {}),
		};
		return this.apiClient.postJson(
			`/api/v1/pets/${input.petId}/weights`,
			requestBody,
			petApiCreatedResourceResponseSchema,
		);
	}

	private async findCreatedByIdWithRetry(petId: number): Promise<Pet> {
		const signal = getApiRequestContext()?.signal;

		const immediate = await this.findById(petId);
		if (immediate) {
			return immediate;
		}

		// Bounded backoff absorbs db.rw -> db.ro read-replica lag right after POST 201.
		for (const delayMs of this.postCreateRetryDelaysMs) {
			await sleepWithAbort(delayMs, signal);
			const retried = await this.findById(petId);
			if (retried) {
				return retried;
			}
		}

		throw new UpstreamServiceError(
			`Created pet ${petId} could not be retrieved from upstream API.`,
		);
	}

	private toEntity(wire: PetApiDetailResponse): Pet {
		return Pet.reconstitute(wire.id, {
			petCode: PetCode.create(wire.pet_code),
			ownerId: wire.owner.id,
			name: wire.pet_name,
			speciesId: wire.species_id,
			speciesCode: wire.species_code,
			speciesGroup: wire.species_group,
			breedId: wire.breed_id,
			breedCode: wire.breed_code,
			sex: wire.sex,
			reproductiveStatus: wire.reproductive_status,
			dateOfBirth: wire.date_of_birth
				? PetCalendarDate.create(wire.date_of_birth)
				: null,
			isEstimatedDateOfBirth: wire.is_estimated_date_of_birth,
			color: wire.color,
			temperament: wire.temperament,
			status: wire.status,
			microchipNumber: wire.microchip_number
				? MicrochipNumber.create(wire.microchip_number)
				: null,
			initialAllergyHistory: wire.initial_allergy_history,
			initialMedicalHistory: wire.initial_medical_history,
			registrationWeightKg:
				wire.registration_weight_kg === null
					? null
					: WeightKg.create(wire.registration_weight_kg),
			latestWeightKg:
				wire.latest_weight_kg === null
					? null
					: WeightKg.create(wire.latest_weight_kg),
			owner: mapWireDetailOwnerSummary(wire.owner),
			createdAt: new Date(wire.created_at),
			updatedAt: new Date(wire.updated_at),
		});
	}
}
