import "@tanstack/react-start/server-only";
import { RegisterEmergencyUseCase } from "#/server/application/emergency-registrations/register-emergency.use-case";
import { emergencyRegistrationRepository } from "./repositories";

export const registerEmergencyUseCase = new RegisterEmergencyUseCase(
	emergencyRegistrationRepository,
);
