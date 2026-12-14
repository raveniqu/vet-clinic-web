import type { ChangeEvent, KeyboardEvent } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments-old/contexts/appointments-overlays.context";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments-old/contexts/appointments-workspace.context";
import type { CategoryFilterSelection } from "#/client/features/appointments-old/contexts/booking-services-filter.context";
import { useBookingServicesFilterContext } from "#/client/features/appointments-old/contexts/booking-services-filter.context";
import {
	buildCategoriesByIdMap,
	getParentCategoryIdForAppointmentType,
	resolveAppointmentTypeForCategory,
} from "#/client/features/appointments-old/models/appointment-service-matching.helpers";
import { getAppointmentTypeLabel } from "#/client/features/appointments-old/models/appointment-transitions.helpers";
import { APPOINTMENT_TYPE_VISUAL_MAP } from "#/client/features/appointments-old/models/appointments.model";
import type { AppointmentTypeDto } from "#/shared/schemas/appointments-old.schema";
import type { ServiceCategoryDto } from "#/shared/schemas/core/core-responses.schema";

const APPOINTMENT_TYPE_CHOICES: readonly AppointmentTypeDto[] = [
	"CONSULTATION",
	"VACCINATION",
	"HEALTH_CHECK",
	"FOLLOW_UP",
	"MEDICAL_TREATMENT",
	"SURGERY",
	"DENTAL",
	"DIAGNOSTIC",
	"OTHER",
];

export interface CategoryPickerOptionItem {
	readonly category: ServiceCategoryDto;
	readonly serviceCount: number;
	readonly isMatchingCurrentType: boolean;
	readonly isSelected: boolean;
}

export function useBookingServiceCategoryPicker() {
	const {
		serviceCategories,
		serviceCatalogs,
		createServiceCategory,
		isCreatingServiceCategory,
	} = useAppointmentsWorkspaceContext();
	const { bookingDraft } = useAppointmentsOverlaysContext();
	const {
		selectedCategoryId,
		setSelectedCategoryId,
		activeCategories,
		selectedCategory,
	} = useBookingServicesFilterContext();

	const [isOpen, setIsOpen] = useState(false);
	const [isCreateMode, setIsCreateMode] = useState(false);
	const [searchQuery, setSearchQuery] = useState("");
	const [newCategoryName, setNewCategoryName] = useState("");
	const [newCategoryAppointmentType, setNewCategoryAppointmentType] =
		useState<AppointmentTypeDto>("CONSULTATION");
	const [inlineCategoryError, setInlineCategoryError] = useState<string | null>(
		null,
	);

	const searchInputRef = useRef<HTMLInputElement | null>(null);

	useEffect(() => {
		if (!isOpen) {
			setIsCreateMode(false);
			setSearchQuery("");
			setInlineCategoryError(null);
		}
	}, [isOpen]);

	const categoriesById = useMemo(
		() => buildCategoriesByIdMap(serviceCategories),
		[serviceCategories],
	);

	const serviceCountByCategoryId = useMemo(() => {
		const counts = new Map<number, number>();
		for (const srv of serviceCatalogs) {
			if (srv.status !== "ACTIVE") continue;
			counts.set(
				srv.serviceCategoryId,
				(counts.get(srv.serviceCategoryId) ?? 0) + 1,
			);
		}
		return counts;
	}, [serviceCatalogs]);

	const totalActiveServiceCount = useMemo(
		() => serviceCatalogs.filter((srv) => srv.status === "ACTIVE").length,
		[serviceCatalogs],
	);

	const filteredCategoryOptions = useMemo<
		readonly CategoryPickerOptionItem[]
	>(() => {
		const trimmed = searchQuery.trim().toLowerCase();
		const sorted = [...activeCategories].sort((a, b) => {
			if (bookingDraft) {
				const aMatch =
					resolveAppointmentTypeForCategory(a, categoriesById) ===
					bookingDraft.appointmentType
						? 0
						: 1;
				const bMatch =
					resolveAppointmentTypeForCategory(b, categoriesById) ===
					bookingDraft.appointmentType
						? 0
						: 1;
				if (aMatch !== bMatch) return aMatch - bMatch;
			}
			return a.displayOrder - b.displayOrder;
		});

		return sorted
			.filter((cat) => {
				if (!trimmed) return true;
				return (
					cat.categoryName.toLowerCase().includes(trimmed) ||
					(cat.categoryNameEn?.toLowerCase().includes(trimmed) ?? false)
				);
			})
			.map((cat) => ({
				category: cat,
				serviceCount: serviceCountByCategoryId.get(cat.serviceCategoryId) ?? 0,
				isMatchingCurrentType: bookingDraft
					? resolveAppointmentTypeForCategory(cat, categoriesById) ===
						bookingDraft.appointmentType
					: false,
				isSelected: selectedCategoryId === cat.serviceCategoryId,
			}));
	}, [
		activeCategories,
		bookingDraft,
		categoriesById,
		searchQuery,
		selectedCategoryId,
		serviceCountByCategoryId,
	]);

	const isQuickAddCategoryVisible = useMemo(() => {
		const trimmed = searchQuery.trim().toLowerCase();
		if (!trimmed) return false;
		return !activeCategories.some(
			(cat) => cat.categoryName.trim().toLowerCase() === trimmed,
		);
	}, [activeCategories, searchQuery]);

	const selectCategoryFilter = useCallback(
		(next: CategoryFilterSelection) => {
			setSelectedCategoryId(next);
			setIsOpen(false);
		},
		[setSelectedCategoryId],
	);

	const handleSearchChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			setSearchQuery(event.target.value);
		},
		[],
	);

	const handleClearSearch = useCallback(() => {
		setSearchQuery("");
		requestAnimationFrame(() => {
			searchInputRef.current?.focus();
		});
	}, []);

	const handleSearchKeyDown = useCallback(
		(event: KeyboardEvent<HTMLInputElement>) => {
			if (event.key === "Escape" && searchQuery.length > 0) {
				event.stopPropagation();
				setSearchQuery("");
			}
		},
		[searchQuery.length],
	);

	const openCreateCategoryForm = useCallback(
		(prefillName = "") => {
			setNewCategoryName(prefillName.trim());
			setNewCategoryAppointmentType(
				bookingDraft?.appointmentType ?? "CONSULTATION",
			);
			setInlineCategoryError(null);
			setIsCreateMode(true);
		},
		[bookingDraft?.appointmentType],
	);

	const cancelCreateCategoryForm = useCallback(() => {
		setIsCreateMode(false);
		setInlineCategoryError(null);
	}, []);

	const handleSubmitCreateCategory = useCallback(async () => {
		const trimmedName = newCategoryName.trim();
		if (!trimmedName) {
			setInlineCategoryError("กรุณาระบุชื่อหมวดบริการใหม่");
			return;
		}

		setInlineCategoryError(null);
		try {
			const parentCategoryId = getParentCategoryIdForAppointmentType(
				newCategoryAppointmentType,
				activeCategories,
			);
			const created = await createServiceCategory({
				categoryName: trimmedName,
				parentCategoryId,
			});
			setSelectedCategoryId(created.serviceCategoryId);
			setNewCategoryName("");
			setSearchQuery("");
			setIsCreateMode(false);
			setIsOpen(false);
		} catch (error) {
			setInlineCategoryError(
				error instanceof Error ? error.message : "ไม่สามารถสร้างหมวดบริการได้",
			);
		}
	}, [
		activeCategories,
		createServiceCategory,
		newCategoryAppointmentType,
		newCategoryName,
		setSelectedCategoryId,
	]);

	const appointmentTypeParentChoices = useMemo(
		() =>
			APPOINTMENT_TYPE_CHOICES.map((type) => ({
				value: type,
				label: getAppointmentTypeLabel(type),
				badgeDotClass: APPOINTMENT_TYPE_VISUAL_MAP[type].badgeDotClass,
			})),
		[],
	);

	return {
		hasDraft: bookingDraft !== null,
		isOpen,
		setIsOpen,
		isCreateMode,
		searchInputRef,
		searchQuery,
		handleSearchChange,
		handleClearSearch,
		handleSearchKeyDown,
		selectedCategoryId,
		selectedCategory,
		totalActiveServiceCount,
		filteredCategoryOptions,
		isQuickAddCategoryVisible,
		selectCategoryFilter,
		openCreateCategoryForm,
		cancelCreateCategoryForm,
		newCategoryName,
		setNewCategoryName,
		newCategoryAppointmentType,
		setNewCategoryAppointmentType,
		appointmentTypeParentChoices,
		inlineCategoryError,
		isSubmittingCategory: isCreatingServiceCategory,
		handleSubmitCreateCategory,
	};
}
