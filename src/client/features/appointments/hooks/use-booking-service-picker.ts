import type { ChangeEvent, KeyboardEvent } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments/contexts/appointments-overlays.context";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments/contexts/appointments-workspace.context";
import {
	buildCategoriesByIdMap,
	getParentCategoryIdForAppointmentType,
	isServiceApplicableToSpecies,
	resolveAppointmentTypeForCategory,
} from "#/client/features/appointments/models/appointment-service-matching.helpers";
import { getAppointmentTypeLabel } from "#/client/features/appointments/models/appointment-transitions.helpers";
import { APPOINTMENT_TYPE_VISUAL_MAP } from "#/client/features/appointments/models/appointments.model";
import type { AppointmentTypeDto } from "#/shared/schemas/appointments.schema";
import type {
	CoreSpeciesGroupDto,
	ServiceCatalogItemDto,
	ServiceCategoryDto,
} from "#/shared/schemas/core.schema";

export type ServicePickerViewMode =
	| "browse"
	| "createService"
	| "createCategory";

export const INLINE_DURATION_PRESETS = [15, 30, 45, 60, 90, 120] as const;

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

const SPECIES_LABEL_MAP: Readonly<Record<CoreSpeciesGroupDto, string>> = {
	CANINE: "สุนัข",
	FELINE: "แมว",
	RABBIT: "กระต่าย",
	HAMSTER: "แฮมสเตอร์",
	AVIAN: "นก",
	SNAKE: "งู",
	TURTLE: "เต่า",
	EXOTIC: "สัตว์พิเศษ",
};

export interface ServicePickerCatalogRow {
	readonly service: ServiceCatalogItemDto;
	readonly totalDurationMinutes: number;
	readonly isSelected: boolean;
	readonly isSpeciesCompatible: boolean;
	readonly speciesLabel: string | null;
	readonly isCustom: boolean;
}

export interface ServicePickerCategoryGroup {
	readonly category: ServiceCategoryDto;
	readonly rows: readonly ServicePickerCatalogRow[];
}

function formatSpeciesTag(
	groups: readonly CoreSpeciesGroupDto[] | undefined,
): string | null {
	if (!groups || groups.length === 0) return null;
	if (groups.length > 2) return "สัตว์พิเศษ";
	return groups.map((g) => SPECIES_LABEL_MAP[g]).join("/");
}

export function useBookingServicePicker() {
	const {
		serviceCategories,
		serviceCatalogs,
		pets,
		createServiceCategory,
		createServiceCatalog,
		isCreatingServiceCategory,
		isCreatingServiceCatalog,
	} = useAppointmentsWorkspaceContext();
	const { bookingDraft, toggleBookingServiceId, selectBookingServiceId } =
		useAppointmentsOverlaysContext();

	const [isOpen, setIsOpen] = useState(false);
	const [viewMode, setViewMode] = useState<ServicePickerViewMode>("browse");
	const [categoryReturnTarget, setCategoryReturnTarget] = useState<
		"browse" | "createService"
	>("browse");
	const [searchQuery, setSearchQuery] = useState("");
	const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<
		"ALL" | number
	>("ALL");

	const [newServiceName, setNewServiceName] = useState("");
	const [newServiceCategoryId, setNewServiceCategoryId] = useState<number>(1);
	const [newServiceDuration, setNewServiceDuration] = useState<number>(30);
	const [limitToSelectedPetSpecies, setLimitToSelectedPetSpecies] =
		useState(false);
	const [inlineServiceError, setInlineServiceError] = useState<string | null>(
		null,
	);

	const [newCategoryName, setNewCategoryName] = useState("");
	const [newCategoryAppointmentType, setNewCategoryAppointmentType] =
		useState<AppointmentTypeDto>("CONSULTATION");
	const [inlineCategoryError, setInlineCategoryError] = useState<string | null>(
		null,
	);

	const searchInputRef = useRef<HTMLInputElement | null>(null);

	const selectedPet = useMemo(
		() =>
			bookingDraft?.petId
				? (pets.find((pet) => pet.petId === bookingDraft.petId) ?? null)
				: null,
		[bookingDraft?.petId, pets],
	);

	const categoriesById = useMemo(
		() => buildCategoriesByIdMap(serviceCategories),
		[serviceCategories],
	);

	const activeCategories = useMemo(
		() =>
			serviceCategories
				.filter((cat) => cat.status === "ACTIVE")
				.sort((a, b) => a.displayOrder - b.displayOrder),
		[serviceCategories],
	);

	const activeCatalogs = useMemo(
		() =>
			serviceCatalogs
				.filter((srv) => srv.status === "ACTIVE")
				.sort((a, b) => a.displayOrder - b.displayOrder),
		[serviceCatalogs],
	);

	useEffect(() => {
		if (!isOpen) {
			setViewMode("browse");
			setSearchQuery("");
			setSelectedCategoryFilter("ALL");
			setInlineServiceError(null);
			setInlineCategoryError(null);
		}
	}, [isOpen]);

	const defaultCategoryIdForCurrentType = useMemo(() => {
		if (!bookingDraft) return activeCategories[0]?.serviceCategoryId ?? 1;
		return getParentCategoryIdForAppointmentType(
			bookingDraft.appointmentType,
			activeCategories,
		);
	}, [activeCategories, bookingDraft]);

	const selectedServiceSet = useMemo(
		() => new Set(bookingDraft?.selectedServiceIds ?? []),
		[bookingDraft?.selectedServiceIds],
	);

	const orderedCategoryTabs = useMemo(() => {
		if (!bookingDraft) return activeCategories;
		return [...activeCategories].sort((a, b) => {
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
			return a.displayOrder - b.displayOrder;
		});
	}, [activeCategories, bookingDraft, categoriesById]);

	const groupedCatalogs = useMemo<readonly ServicePickerCategoryGroup[]>(() => {
		const trimmedQuery = searchQuery.trim().toLowerCase();
		const targetCategories =
			selectedCategoryFilter === "ALL"
				? orderedCategoryTabs
				: orderedCategoryTabs.filter(
						(cat) => cat.serviceCategoryId === selectedCategoryFilter,
					);

		const groups: ServicePickerCategoryGroup[] = [];
		for (const cat of targetCategories) {
			const categoryMatchesQuery =
				trimmedQuery.length > 0 &&
				(cat.categoryName.toLowerCase().includes(trimmedQuery) ||
					(cat.categoryNameEn?.toLowerCase().includes(trimmedQuery) ?? false));

			const rows: ServicePickerCatalogRow[] = [];
			for (const srv of activeCatalogs) {
				if (srv.serviceCategoryId !== cat.serviceCategoryId) continue;

				const matchesQuery =
					trimmedQuery.length === 0 ||
					categoryMatchesQuery ||
					srv.serviceName.toLowerCase().includes(trimmedQuery) ||
					srv.serviceCode.toLowerCase().includes(trimmedQuery) ||
					(srv.serviceNameEn?.toLowerCase().includes(trimmedQuery) ?? false);
				if (!matchesQuery) continue;

				rows.push({
					service: srv,
					totalDurationMinutes:
						srv.defaultDurationMinutes +
						srv.preBufferMinutes +
						srv.postBufferMinutes,
					isSelected: selectedServiceSet.has(srv.serviceCatalogId),
					isSpeciesCompatible: isServiceApplicableToSpecies(
						srv,
						selectedPet?.speciesGroup,
					),
					speciesLabel: formatSpeciesTag(srv.metadata?.applicableSpeciesGroups),
					isCustom: Boolean(srv.metadata?.isCustom),
				});
			}

			rows.sort((a, b) => {
				if (a.isSpeciesCompatible !== b.isSpeciesCompatible) {
					return a.isSpeciesCompatible ? -1 : 1;
				}
				return a.service.displayOrder - b.service.displayOrder;
			});

			if (rows.length > 0) {
				groups.push({ category: cat, rows });
			}
		}

		return groups;
	}, [
		activeCatalogs,
		orderedCategoryTabs,
		searchQuery,
		selectedCategoryFilter,
		selectedPet?.speciesGroup,
		selectedServiceSet,
	]);

	const isQuickAddServiceVisible = useMemo(() => {
		const trimmed = searchQuery.trim().toLowerCase();
		if (!trimmed) return false;
		return !activeCatalogs.some(
			(srv) => srv.serviceName.trim().toLowerCase() === trimmed,
		);
	}, [activeCatalogs, searchQuery]);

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

	const openCreateServiceInline = useCallback(
		(prefillName = "") => {
			setNewServiceName(prefillName.trim());
			setNewServiceCategoryId(
				typeof selectedCategoryFilter === "number"
					? selectedCategoryFilter
					: defaultCategoryIdForCurrentType,
			);
			setNewServiceDuration(30);
			setLimitToSelectedPetSpecies(false);
			setInlineServiceError(null);
			setViewMode("createService");
		},
		[defaultCategoryIdForCurrentType, selectedCategoryFilter],
	);

	const openCreateCategoryInline = useCallback(
		(returnTo: "browse" | "createService") => {
			setCategoryReturnTarget(returnTo);
			setNewCategoryName("");
			setNewCategoryAppointmentType(
				bookingDraft?.appointmentType ?? "CONSULTATION",
			);
			setInlineCategoryError(null);
			setViewMode("createCategory");
		},
		[bookingDraft?.appointmentType],
	);

	const returnFromInlineForm = useCallback(() => {
		if (viewMode === "createCategory") {
			setViewMode(categoryReturnTarget);
			setInlineCategoryError(null);
			return;
		}
		setViewMode("browse");
		setInlineServiceError(null);
	}, [categoryReturnTarget, viewMode]);

	const handleNewServiceDurationInput = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			const parsed = Number(event.target.value);
			if (!Number.isFinite(parsed)) {
				setNewServiceDuration(0);
				return;
			}
			setNewServiceDuration(Math.max(0, Math.min(240, Math.round(parsed))));
		},
		[],
	);

	const handleSubmitCreateService = useCallback(async () => {
		const trimmedName = newServiceName.trim();
		if (!trimmedName) {
			setInlineServiceError("กรุณาระบุชื่อรายการบริการ");
			return;
		}
		if (newServiceDuration < 5 || newServiceDuration > 240) {
			setInlineServiceError("กรุณาระบุระยะเวลาระหว่าง 5 ถึง 240 นาที");
			return;
		}

		setInlineServiceError(null);
		try {
			const created = await createServiceCatalog({
				serviceName: trimmedName,
				serviceCategoryId: newServiceCategoryId,
				defaultDurationMinutes: newServiceDuration,
				preBufferMinutes: 0,
				postBufferMinutes: 0,
				requiresVeterinarian: true,
				applicableSpeciesGroups:
					limitToSelectedPetSpecies && selectedPet
						? [selectedPet.speciesGroup]
						: undefined,
				visitIntentHint:
					bookingDraft?.appointmentType === "FOLLOW_UP"
						? "FOLLOW_UP"
						: undefined,
			});
			selectBookingServiceId(created.serviceCatalogId, created);
			setSearchQuery("");
			setViewMode("browse");
			setIsOpen(false);
		} catch (error) {
			setInlineServiceError(
				error instanceof Error ? error.message : "ไม่สามารถสร้างรายการบริการได้",
			);
		}
	}, [
		bookingDraft?.appointmentType,
		createServiceCatalog,
		limitToSelectedPetSpecies,
		newServiceCategoryId,
		newServiceDuration,
		newServiceName,
		selectBookingServiceId,
		selectedPet,
	]);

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
			if (categoryReturnTarget === "createService") {
				setNewServiceCategoryId(created.serviceCategoryId);
				setViewMode("createService");
			} else {
				setSelectedCategoryFilter(created.serviceCategoryId);
				setViewMode("browse");
			}
			setNewCategoryName("");
		} catch (error) {
			setInlineCategoryError(
				error instanceof Error ? error.message : "ไม่สามารถสร้างหมวดบริการได้",
			);
		}
	}, [
		activeCategories,
		categoryReturnTarget,
		createServiceCategory,
		newCategoryAppointmentType,
		newCategoryName,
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
		viewMode,
		searchInputRef,
		searchQuery,
		handleSearchChange,
		handleClearSearch,
		handleSearchKeyDown,
		selectedCategoryFilter,
		setSelectedCategoryFilter,
		orderedCategoryTabs,
		groupedCatalogs,
		isQuickAddServiceVisible,
		toggleService: toggleBookingServiceId,
		openCreateServiceInline,
		openCreateCategoryInline,
		returnFromInlineForm,
		newServiceName,
		setNewServiceName,
		newServiceCategoryId,
		setNewServiceCategoryId,
		newServiceDuration,
		setNewServiceDuration,
		handleNewServiceDurationInput,
		limitToSelectedPetSpecies,
		setLimitToSelectedPetSpecies,
		selectedPetSpeciesLabel: selectedPet?.speciesName ?? null,
		inlineServiceError,
		isSubmittingService: isCreatingServiceCatalog,
		handleSubmitCreateService,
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
