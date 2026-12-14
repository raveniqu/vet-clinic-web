import type { EmergencyRegistration } from "#/server/domain/emergency-registrations/entities/emergency-registration.entity";
import type {
	IEmergencyRegistrationRepository,
	RegisterEmergencyPersistenceResult,
} from "#/server/domain/emergency-registrations/interfaces/emergency-registration.interface";
import type { ApiClient } from "#/server/infrastructure/http/api-client";
import {
	emergencyRegistrationApiRequestSchema,
	emergencyRegistrationApiResponseSchema,
} from "./emergency-registration-api.schemas";

export class ApiEmergencyRegistrationRepository
	implements IEmergencyRegistrationRepository
{
	constructor(private readonly apiClient: ApiClient) {}

	async register(
		registration: EmergencyRegistration,
	): Promise<RegisterEmergencyPersistenceResult> {
		const requestBody = emergencyRegistrationApiRequestSchema.parse({
			prefix: registration.prefix,
			first_name: registration.firstName,
			phone_no: registration.phoneNumber,
			pet_name: registration.petName,
			pet_species_id: registration.petSpeciesId,
		});

		const response = await this.apiClient.postJson(
			"/api/v1/emergency-registrations",
			requestBody,
			emergencyRegistrationApiResponseSchema,
		);

		return {
			ownerId: response.owner_id,
			petId: response.pet_id,
		};
	}
}
