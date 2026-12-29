import "@tanstack/react-start/server-only";
import { env } from "#/server/config/env";
import { ApiAuthRepository } from "#/server/infrastructure/auth/auth-api.repository";
import { ApiClinicBusinessHoursRepository } from "#/server/infrastructure/core/clinic-business-hour-api.repository";
import { ApiClinicProfileRepository } from "#/server/infrastructure/core/clinic-profile-api.repository";
import { GeoThaiCoreRepository } from "#/server/infrastructure/core/geothai-core.repository";
import { ApiServiceCatalogRepository } from "#/server/infrastructure/core/service-catalog-api.repository";
import { ApiServiceCategoryRepository } from "#/server/infrastructure/core/service-category-api.repository";
import { ApiServicePriceRepository } from "#/server/infrastructure/core/service-price-api.repository";
import { ApiEmergencyRegistrationRepository } from "#/server/infrastructure/emergency-registrations/emergency-registration-api.repository";
import { ApiClient } from "#/server/infrastructure/http/api-client";
import { ApiOwnerRepository } from "#/server/infrastructure/owners/owner-api.repository";
import { ApiPetRepository } from "#/server/infrastructure/pets/pet-api.repository";

export const apiClient = new ApiClient({
	baseUrl: env.API_BASE_URL,
	timeoutMs: env.API_TIMEOUT_MS,
	apidogToken: env.APIDOG_TOKEN,
});

export const authRepository = new ApiAuthRepository(
	apiClient,
	env.REQUIRE_SESSION_COOKIE,
);
export const ownerRepository = new ApiOwnerRepository(apiClient);
export const petRepository = new ApiPetRepository(apiClient);
export const emergencyRegistrationRepository =
	new ApiEmergencyRegistrationRepository(apiClient);
export const clinicBusinessHoursRepository =
	new ApiClinicBusinessHoursRepository(apiClient);
export const clinicProfileRepository = new ApiClinicProfileRepository(
	apiClient,
);
export const serviceCategoryRepository = new ApiServiceCategoryRepository(
	apiClient,
);
export const serviceCatalogRepository = new ApiServiceCatalogRepository(
	apiClient,
);
export const servicePriceRepository = new ApiServicePriceRepository(apiClient);
export const geoThaiRepository = new GeoThaiCoreRepository();
