import type { ReactNode } from "react";
import { createContext, useContext } from "react";
import type { AppointmentRecallItemView } from "#/client/features/appointments/models/appointment/appointment-recall.model";

const AppointmentRecallItemContext =
	createContext<AppointmentRecallItemView | null>(null);

interface AppointmentRecallItemProviderProps {
	readonly item: AppointmentRecallItemView;
	readonly children: ReactNode;
}

export function AppointmentRecallItemProvider({
	item,
	children,
}: AppointmentRecallItemProviderProps) {
	return (
		<AppointmentRecallItemContext.Provider value={item}>
			{children}
		</AppointmentRecallItemContext.Provider>
	);
}

export function useAppointmentRecallItemContext(): AppointmentRecallItemView {
	const context = useContext(AppointmentRecallItemContext);
	if (!context) {
		throw new Error(
			"useAppointmentRecallItemContext must be used inside AppointmentRecallItemProvider",
		);
	}
	return context;
}
