import type { ReactNode } from "react";
import {
	createContext,
	useContext,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments-old/contexts/appointments-overlays.context";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments-old/contexts/appointments-workspace.context";
import { getParentCategoryIdForAppointmentType } from "#/client/features/appointments-old/models/appointment-service-matching.helpers";
import type { AppointmentTypeDto } from "#/shared/schemas/appointments-old.schema";
import type { ServiceCategoryDto } from "#/shared/schemas/core/core-responses.schema";

export type CategoryFilterSelection = "ALL" | number;

interface BookingServicesFilterContextValue {
	selectedCategoryId: CategoryFilterSelection;
	setSelectedCategoryId: (next: CategoryFilterSelection) => void;
	activeCategories: readonly ServiceCategoryDto[];
	selectedCategory: ServiceCategoryDto | null;
}

const BookingServicesFilterContext =
	createContext<BookingServicesFilterContextValue | null>(null);

export function BookingServicesFilterProvider({
	children,
}: {
	children: ReactNode;
}) {
	const { serviceCategories } = useAppointmentsWorkspaceContext();
	const { bookingDraft } = useAppointmentsOverlaysContext();

	const activeCategories = useMemo(
		() =>
			serviceCategories
				.filter((cat) => cat.status === "ACTIVE")
				.sort((a, b) => a.displayOrder - b.displayOrder),
		[serviceCategories],
	);

	const currentAppointmentType = bookingDraft?.appointmentType ?? null;

	const [selectedCategoryId, setSelectedCategoryId] =
		useState<CategoryFilterSelection>(() => {
			if (!currentAppointmentType || activeCategories.length === 0) {
				return "ALL";
			}
			return getParentCategoryIdForAppointmentType(
				currentAppointmentType,
				activeCategories,
			);
		});

	const prevAppointmentTypeRef = useRef<AppointmentTypeDto | null>(
		currentAppointmentType,
	);

	useEffect(() => {
		if (!currentAppointmentType) {
			prevAppointmentTypeRef.current = null;
			return;
		}
		if (prevAppointmentTypeRef.current !== currentAppointmentType) {
			prevAppointmentTypeRef.current = currentAppointmentType;
			if (activeCategories.length > 0) {
				setSelectedCategoryId(
					getParentCategoryIdForAppointmentType(
						currentAppointmentType,
						activeCategories,
					),
				);
			}
		}
	}, [activeCategories, currentAppointmentType]);

	const selectedCategory = useMemo(() => {
		if (selectedCategoryId === "ALL") return null;
		return (
			activeCategories.find(
				(cat) => cat.serviceCategoryId === selectedCategoryId,
			) ?? null
		);
	}, [activeCategories, selectedCategoryId]);

	const value = useMemo<BookingServicesFilterContextValue>(
		() => ({
			selectedCategoryId,
			setSelectedCategoryId,
			activeCategories,
			selectedCategory,
		}),
		[activeCategories, selectedCategory, selectedCategoryId],
	);

	return (
		<BookingServicesFilterContext.Provider value={value}>
			{children}
		</BookingServicesFilterContext.Provider>
	);
}

export function useBookingServicesFilterContext(): BookingServicesFilterContextValue {
	const ctx = useContext(BookingServicesFilterContext);
	if (!ctx) {
		throw new Error(
			"useBookingServicesFilterContext must be used within BookingServicesFilterProvider",
		);
	}
	return ctx;
}
