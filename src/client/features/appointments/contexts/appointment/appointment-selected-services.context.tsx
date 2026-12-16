import type { ReactNode } from "react";
import { createContext, useContext } from "react";

export interface AppointmentSelectedServiceRow {
	readonly serviceCatalogId: number;
	readonly serviceName: string;
	readonly categoryName: string;
	readonly defaultDurationMinutes: number;
	readonly durationMinutes: number;
	readonly notes: string;
}

export interface AppointmentSelectedServicesContextValue {
	readonly items: readonly AppointmentSelectedServiceRow[];
	readonly totalDurationMinutes: number;
	readonly isDisabled?: boolean;
	readonly headerAction?: {
		readonly label: string;
		readonly onClick: () => void;
	} | null;
	readonly durationExceedsSlotNotice?: string | null;
	readonly onUpdateService: (
		serviceCatalogId: number,
		patch: { readonly durationMinutes: number; readonly notes: string },
	) => void;
	readonly onRemoveService: (serviceCatalogId: number) => void;
}

const AppointmentSelectedServicesContext =
	createContext<AppointmentSelectedServicesContextValue | null>(null);

export function AppointmentSelectedServicesProvider({
	value,
	children,
}: {
	value: AppointmentSelectedServicesContextValue;
	children: ReactNode;
}) {
	return (
		<AppointmentSelectedServicesContext.Provider value={value}>
			{children}
		</AppointmentSelectedServicesContext.Provider>
	);
}

export function useAppointmentSelectedServicesContext() {
	const context = useContext(AppointmentSelectedServicesContext);
	if (!context) {
		throw new Error(
			"useAppointmentSelectedServicesContext must be used within AppointmentSelectedServicesProvider",
		);
	}
	return context;
}
