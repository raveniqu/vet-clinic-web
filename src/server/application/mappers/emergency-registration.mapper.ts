import type { CreateEmergencyRegistrationParams } from "#/server/domain/emergency-registrations/entities/emergency-registration.entity";
import type { RegisterEmergencyPersistenceResult } from "#/server/domain/emergency-registrations/interfaces/emergency-registration.interface";
import type { RegisterEmergencyInput } from "#/shared/schemas/emergency-registrations/emergency-registration-inputs.schema";
import type { EmergencyRegistrationResponse } from "#/shared/schemas/emergency-registrations/emergency-registration-responses.schema";

export class EmergencyRegistrationMapper {
	static toCreateParams(
		payload: RegisterEmergencyInput,
	): CreateEmergencyRegistrationParams {
		return {
			prefix: payload.prefix,
			firstName: payload.firstName,
			phoneNumber: payload.phoneNumber,
			petName: payload.petName,
			petSpeciesId: payload.petSpeciesId,
		};
	}

	static toDto(
		result: RegisterEmergencyPersistenceResult,
	): EmergencyRegistrationResponse {
		return {
			ownerId: result.ownerId,
			petId: result.petId,
		};
	}
}
