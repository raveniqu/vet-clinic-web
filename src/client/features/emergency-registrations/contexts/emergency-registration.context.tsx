import type { Context, ReactNode } from "react";
import { createContext, useContext, useMemo } from "react";
import type { EmergencyRegistrationResponse } from "#/shared/schemas/emergency-registrations/emergency-registration-responses.schema";
import type {
	EmergencyRegistrationControllerState,
	EmergencyWalkInSubmitPayload,
} from "../hooks/use-emergency-registration-controller";
import { useEmergencyRegistrationController } from "../hooks/use-emergency-registration-controller";
import type { EmergencyModalMode } from "../models/emergency-registration-form.model";

export type { EmergencyWalkInSubmitPayload };

export interface EmergencyRegistrationProviderProps {
	children: ReactNode;
	mode: EmergencyModalMode;
	open?: boolean;
	onOpenChange?: (open: boolean) => void;
	onWalkInSubmit?: (payload: EmergencyWalkInSubmitPayload) => Promise<void>;
	onDuplicatePhoneJumpToWalkIn?: (phoneNumber: string) => void;
	onStandaloneSuccess?: (registration: EmergencyRegistrationResponse) => void;
}

const EmergencyRegistrationContext: Context<EmergencyRegistrationControllerState | null> =
	(import.meta.hot?.data.emergencyRegistrationContext as
		| Context<EmergencyRegistrationControllerState | null>
		| undefined) ??
	createContext<EmergencyRegistrationControllerState | null>(null);

if (import.meta.hot) {
	import.meta.hot.data.emergencyRegistrationContext =
		EmergencyRegistrationContext;
}

export function EmergencyRegistrationProvider({
	children,
	mode,
	open,
	onOpenChange,
	onWalkInSubmit,
	onDuplicatePhoneJumpToWalkIn,
	onStandaloneSuccess,
}: EmergencyRegistrationProviderProps) {
	const controller = useEmergencyRegistrationController({
		mode,
		controlledOpen: open,
		onControlledOpenChange: onOpenChange,
		onWalkInSubmit,
		onDuplicatePhoneJumpToWalkIn,
		onStandaloneSuccess,
	});

	const value = useMemo<EmergencyRegistrationControllerState>(
		() => controller,
		[controller],
	);

	return (
		<EmergencyRegistrationContext.Provider value={value}>
			<controller.form.AppForm>{children}</controller.form.AppForm>
		</EmergencyRegistrationContext.Provider>
	);
}

export function useEmergencyRegistrationContext(): EmergencyRegistrationControllerState {
	const context = useContext(EmergencyRegistrationContext);
	if (!context) {
		throw new Error(
			"useEmergencyRegistrationContext must be used inside <EmergencyRegistrationProvider>",
		);
	}
	return context;
}
