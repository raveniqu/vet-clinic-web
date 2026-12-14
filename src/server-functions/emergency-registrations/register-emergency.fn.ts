import { createServerFn } from "@tanstack/react-start";
import { registerEmergencyUseCase } from "#/server/composition/emergency-registrations.container";
import { registerEmergencyInputSchema } from "#/shared/schemas/emergency-registrations/emergency-registration-inputs.schema";
import type { EmergencyRegistrationResponse } from "#/shared/schemas/emergency-registrations/emergency-registration-responses.schema";
import { apiContextMiddleware } from "../middlewares/api-context.middleware";

export const registerEmergencyFn = createServerFn({ method: "POST" })
	.middleware([apiContextMiddleware])
	.validator(registerEmergencyInputSchema)
	.handler(async ({ data }): Promise<EmergencyRegistrationResponse> => {
		return registerEmergencyUseCase.execute({ payload: data });
	});
