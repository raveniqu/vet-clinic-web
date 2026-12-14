import type { Context, ReactNode } from "react";
import { createContext, useContext, useMemo } from "react";
import type { AppFormSelectOption } from "#/client/shared/components/app-form";
import type { EmergencyRegistrationResponse } from "#/shared/schemas/emergency-registrations/emergency-registration-responses.schema";
import type {
	EmergencyQueueSubmitPayload,
	EmergencyRegistrationControllerState,
} from "../hooks/use-emergency-registration-controller";
import { useEmergencyRegistrationController } from "../hooks/use-emergency-registration-controller";
import type { EmergencyModalMode } from "../models/emergency-registration-form.model";

export type { EmergencyQueueSubmitPayload };

export interface EmergencyRegistrationProviderProps {
	children: ReactNode;
	mode: EmergencyModalMode;
	open?: boolean;
	onOpenChange?: (open: boolean) => void;
	vetOptions?: readonly AppFormSelectOption[];
	onQueueSubmit?: (payload: EmergencyQueueSubmitPayload) => Promise<void>;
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
	vetOptions,
	onQueueSubmit,
	onDuplicatePhoneJumpToWalkIn,
	onStandaloneSuccess,
}: EmergencyRegistrationProviderProps) {
	const controller = useEmergencyRegistrationController({
		mode,
		controlledOpen: open,
		onControlledOpenChange: onOpenChange,
		vetOptions,
		onQueueSubmit,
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
