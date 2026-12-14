import "@tanstack/react-start/server-only";
import { env } from "#/server/config/env";
import { GeoThaiCoreRepository } from "#/server/infrastructure/core/geothai-core.repository";
import { ApiEmergencyRegistrationRepository } from "#/server/infrastructure/emergency-registrations/emergency-registration-api.repository";
import { ApiClient } from "#/server/infrastructure/http/api-client";
import { ApiOwnerRepository } from "#/server/infrastructure/owners/owner-api.repository";
import { ApiPetRepository } from "#/server/infrastructure/pets/pet-api.repository";

export const apiClient = new ApiClient({
	baseUrl: env.API_BASE_URL,
	timeoutMs: env.API_TIMEOUT_MS,
	apidogToken: env.APIDOG_TOKEN,
});

export const ownerRepository = new ApiOwnerRepository(apiClient);
export const petRepository = new ApiPetRepository(apiClient);
export const emergencyRegistrationRepository =
	new ApiEmergencyRegistrationRepository(apiClient);
export const geoThaiRepository = new GeoThaiCoreRepository();
