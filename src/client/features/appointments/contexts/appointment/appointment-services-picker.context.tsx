import type { ReactNode } from "react";
import { createContext, useContext } from "react";
import type { AppointmentTypeDto } from "#/shared/schemas/appointments/appointment-enums.schema";
import type { CoreSpeciesGroupDto } from "#/shared/schemas/core/core-enums.schema";
import type {
	ServiceCatalogItemDto,
	ServiceCategoryDto,
} from "#/shared/schemas/core/core-responses.schema";

export interface CreatedAppointmentServiceRef {
	readonly serviceCatalogId: number;
	readonly defaultDurationMinutes: number;
	readonly preBufferMinutes: number;
	readonly postBufferMinutes: number;
}

export interface AppointmentServicesPickerContextValue {
	hasDraft: boolean;
	appointmentType: AppointmentTypeDto;
	selectedServiceIds: readonly number[];
	selectedSpeciesGroup?: CoreSpeciesGroupDto;
	serviceCatalogs: readonly ServiceCatalogItemDto[];
	serviceCategories: readonly ServiceCategoryDto[];
	selectedCategoryId: number | "ALL";
	setSelectedCategoryId: (categoryId: number | "ALL") => void;
	onToggleService: (serviceId: number) => void;
	onAfterServiceCreated: (created: CreatedAppointmentServiceRef) => void;
}

const AppointmentServicesPickerContext =
	createContext<AppointmentServicesPickerContextValue | null>(null);

export function AppointmentServicesPickerProvider({
	value,
	children,
}: {
	value: AppointmentServicesPickerContextValue;
	children: ReactNode;
}) {
	return (
		<AppointmentServicesPickerContext.Provider value={value}>
			{children}
		</AppointmentServicesPickerContext.Provider>
	);
}

export function useAppointmentServicesPickerContext() {
	const context = useContext(AppointmentServicesPickerContext);
	if (!context) {
		throw new Error(
			"useAppointmentServicesPickerContext must be used within AppointmentServicesPickerProvider",
		);
	}
	return context;
}
