import type { ReactNode } from "react";
import { createContext, useContext } from "react";
import type { AppointmentImpactedItemView } from "#/client/features/appointments/models/appointment/appointment-impacted.model";

const AppointmentImpactedItemContext =
	createContext<AppointmentImpactedItemView | null>(null);

export function AppointmentImpactedItemProvider({
	item,
	children,
}: {
	item: AppointmentImpactedItemView;
	children: ReactNode;
}) {
	return (
		<AppointmentImpactedItemContext.Provider value={item}>
			{children}
		</AppointmentImpactedItemContext.Provider>
	);
}

export function useAppointmentImpactedItemContext(): AppointmentImpactedItemView {
	const context = useContext(AppointmentImpactedItemContext);
	if (!context) {
		throw new Error(
			"useAppointmentImpactedItemContext must be used inside AppointmentImpactedItemProvider",
		);
	}
	return context;
}
