import type { ReactNode } from "react";
import { createContext, useContext } from "react";
import type { ImpactedAppointmentItem } from "#/client/features/appointments-old/models/appointment-impact.helpers";

const ImpactedAppointmentRowContext =
	createContext<ImpactedAppointmentItem | null>(null);

export function ImpactedAppointmentRowProvider({
	item,
	children,
}: {
	item: ImpactedAppointmentItem;
	children: ReactNode;
}) {
	return (
		<ImpactedAppointmentRowContext.Provider value={item}>
			{children}
		</ImpactedAppointmentRowContext.Provider>
	);
}

export function useImpactedAppointmentRowContext(): ImpactedAppointmentItem {
	const context = useContext(ImpactedAppointmentRowContext);
	if (!context) {
		throw new Error(
			"useImpactedAppointmentRowContext must be used inside <ImpactedAppointmentRowProvider>",
		);
	}
	return context;
}
