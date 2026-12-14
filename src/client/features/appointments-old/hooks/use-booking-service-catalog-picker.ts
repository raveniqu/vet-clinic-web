import type { ChangeEvent, KeyboardEvent } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments-old/contexts/appointments-overlays.context";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments-old/contexts/appointments-workspace.context";
import { useBookingServicesFilterContext } from "#/client/features/appointments-old/contexts/booking-services-filter.context";
import {
	buildCategoriesByIdMap,
	getParentCategoryIdForAppointmentType,
	isServiceApplicableToSpecies,
	resolveAppointmentTypeForCategory,
} from "#/client/features/appointments-old/models/appointment-service-matching.helpers";
import type { CoreSpeciesGroupDto } from "#/shared/schemas/core/core-enums.schema";
import type {
	ServiceCatalogItemDto,
	ServiceCategoryDto,
} from "#/shared/schemas/core/core-responses.schema";

export const INLINE_DURATION_PRESETS = [15, 30, 45, 60, 90, 120] as const;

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

export interface ServiceCatalogPickerRow {
	readonly service: ServiceCatalogItemDto;
	readonly totalDurationMinutes: number;
	readonly isSpeciesCompatible: boolean;
	readonly speciesLabel: string | null;
	readonly isCustom: boolean;
}

export interface ServiceCatalogPickerGroup {
	readonly category: ServiceCategoryDto;
	readonly rows: readonly ServiceCatalogPickerRow[];
}

function formatSpeciesTag(
	groups: readonly CoreSpeciesGroupDto[] | undefined,
): string | null {
	if (!groups || groups.length === 0) return null;
	if (groups.length > 2) return "สัตว์พิเศษ";
	return groups.map((g) => SPECIES_LABEL_MAP[g]).join("/");
}

export function useBookingServiceCatalogPicker() {
	const {
		serviceCategories,
		serviceCatalogs,
		pets,
		createServiceCatalog,
		isCreatingServiceCatalog,
	} = useAppointmentsWorkspaceContext();
	const { bookingDraft, toggleBookingServiceId, selectBookingServiceId } =
		useAppointmentsOverlaysContext();
	const { selectedCategoryId, activeCategories, selectedCategory } =
		useBookingServicesFilterContext();

	const [isOpen, setIsOpen] = useState(false);
	const [isCreateMode, setIsCreateMode] = useState(false);
	const [searchQuery, setSearchQuery] = useState("");

	const [newServiceName, setNewServiceName] = useState("");
	const [newServiceCategoryId, setNewServiceCategoryId] = useState<number>(1);
	const [newServiceDuration, setNewServiceDuration] = useState<number>(30);
	const [limitToSelectedPetSpecies, setLimitToSelectedPetSpecies] =
		useState(false);
	const [inlineServiceError, setInlineServiceError] = useState<string | null>(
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

	const activeCatalogs = useMemo(
		() =>
			serviceCatalogs
				.filter((srv) => srv.status === "ACTIVE")
				.sort((a, b) => a.displayOrder - b.displayOrder),
		[serviceCatalogs],
	);

	useEffect(() => {
		if (!isOpen) {
			setIsCreateMode(false);
			setSearchQuery("");
			setInlineServiceError(null);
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

	const orderedTargetCategories = useMemo(() => {
		const filtered =
			selectedCategoryId === "ALL"
				? activeCategories
				: activeCategories.filter(
						(cat) => cat.serviceCategoryId === selectedCategoryId,
					);

		if (!bookingDraft) return filtered;
		return [...filtered].sort((a, b) => {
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
	}, [activeCategories, bookingDraft, categoriesById, selectedCategoryId]);

	const { groupedCatalogs, hasOnlySelectedMatches } = useMemo<{
		groupedCatalogs: readonly ServiceCatalogPickerGroup[];
		hasOnlySelectedMatches: boolean;
	}>(() => {
		const trimmedQuery = searchQuery.trim().toLowerCase();
		const groups: ServiceCatalogPickerGroup[] = [];
		let matchingSelectedCount = 0;

		for (const cat of orderedTargetCategories) {
			const categoryMatchesQuery =
				trimmedQuery.length > 0 &&
				(cat.categoryName.toLowerCase().includes(trimmedQuery) ||
					(cat.categoryNameEn?.toLowerCase().includes(trimmedQuery) ?? false));

			const rows: ServiceCatalogPickerRow[] = [];
			for (const srv of activeCatalogs) {
				if (srv.serviceCategoryId !== cat.serviceCategoryId) continue;

				const matchesQuery =
					trimmedQuery.length === 0 ||
					categoryMatchesQuery ||
					srv.serviceName.toLowerCase().includes(trimmedQuery) ||
					srv.serviceCode.toLowerCase().includes(trimmedQuery) ||
					(srv.serviceNameEn?.toLowerCase().includes(trimmedQuery) ?? false);
				if (!matchesQuery) continue;

				if (selectedServiceSet.has(srv.serviceCatalogId)) {
					matchingSelectedCount += 1;
					continue;
				}

				rows.push({
					service: srv,
					totalDurationMinutes:
						srv.defaultDurationMinutes +
						srv.preBufferMinutes +
						srv.postBufferMinutes,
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

		return {
			groupedCatalogs: groups,
			hasOnlySelectedMatches: groups.length === 0 && matchingSelectedCount > 0,
		};
	}, [
		activeCatalogs,
		orderedTargetCategories,
		searchQuery,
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

	const openCreateServiceForm = useCallback(
		(prefillName = "") => {
			setNewServiceName(prefillName.trim());
			setNewServiceCategoryId(
				typeof selectedCategoryId === "number"
					? selectedCategoryId
					: defaultCategoryIdForCurrentType,
			);
			setNewServiceDuration(30);
			setLimitToSelectedPetSpecies(false);
			setInlineServiceError(null);
			setIsCreateMode(true);
		},
		[defaultCategoryIdForCurrentType, selectedCategoryId],
	);

	const cancelCreateServiceForm = useCallback(() => {
		setIsCreateMode(false);
		setInlineServiceError(null);
	}, []);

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
			setIsCreateMode(false);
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

	const triggerLabel = useMemo(() => {
		if (selectedCategory) {
			return `ค้นหาบริการในหมวด "${selectedCategory.categoryName}" หรือเพิ่มบริการใหม่...`;
		}
		return "ค้นหาบริการจากทุกหมวด หรือเพิ่มบริการใหม่...";
	}, [selectedCategory]);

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
		selectedCategory,
		activeCategories,
		groupedCatalogs,
		hasOnlySelectedMatches,
		selectedCount: bookingDraft?.selectedServiceIds.length ?? 0,
		isQuickAddServiceVisible,
		triggerLabel,
		toggleService: toggleBookingServiceId,
		openCreateServiceForm,
		cancelCreateServiceForm,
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
	};
}
