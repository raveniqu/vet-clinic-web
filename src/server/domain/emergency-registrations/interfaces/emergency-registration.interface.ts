import type { EmergencyRegistration } from "../entities/emergency-registration.entity";

export interface RegisterEmergencyPersistenceResult {
	readonly ownerId: number;
	readonly petId: number;
}

export interface IEmergencyRegistrationRepository {
	register(
		registration: EmergencyRegistration,
	): Promise<RegisterEmergencyPersistenceResult>;
}
