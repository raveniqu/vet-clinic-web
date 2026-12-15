import type { ChangeEvent, KeyboardEvent } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useCreateServiceCatalogMutation } from "#/client/caches/core/mutates/create-service-catalog.mutate";
import { useAppointmentServicesPickerContext } from "#/client/features/appointments/contexts/appointment/appointment-services-picker.context";
import {
	buildCategoriesByIdMap,
	getParentCategoryIdForAppointmentType,
	isServiceApplicableToSpecies,
	resolveAppointmentTypeForService,
} from "#/client/features/appointments/helpers/appointment/appointment-service-matching.helper";
import {
	APPOINTMENT_DOMAIN_CAPABILITIES,
	APPOINTMENT_DOMAIN_CAPABILITY_TOOLTIPS,
} from "#/client/features/appointments/models/appointment-domain-capabilities.model";
import { createServiceCatalogInputSchema } from "#/shared/schemas/core/core-inputs.schema";
import type { ServiceCatalogItemDto } from "#/shared/schemas/core/core-responses.schema";

export const INLINE_DURATION_PRESETS = [15, 30, 45, 60, 90] as const;

export interface CatalogPickerOptionItem {
	readonly service: ServiceCatalogItemDto;
	readonly categoryName: string;
	readonly isSelected: boolean;
	readonly isSpeciesApplicable: boolean;
	readonly isRecommendedType: boolean;
}

export interface CatalogPickerGroup {
	readonly groupKey: "MATCHING" | "OTHER";
	readonly label: string;
	readonly items: readonly CatalogPickerOptionItem[];
}

export function useAppointmentNewServiceCatalogPicker() {
	const {
		hasDraft,
		appointmentType,
		selectedServiceIds,
		selectedSpeciesGroup,
		selectedPetSpeciesLabel,
		serviceCatalogs,
		serviceCategories,
		selectedCategoryId,
		onToggleService,
		onAfterServiceCreated,
	} = useAppointmentServicesPickerContext();
	const createServiceCatalogMutation = useCreateServiceCatalogMutation();

	const [isOpen, setIsOpen] = useState(false);
	const [isCreateMode, setIsCreateMode] = useState(false);
	const [searchQuery, setSearchQuery] = useState("");
	const [newServiceName, setNewServiceName] = useState("");
	const [newServiceCategoryId, setNewServiceCategoryId] = useState<string>("");
	const [newServiceDuration, setNewServiceDuration] = useState<number>(30);
	const [limitToSelectedPetSpecies, setLimitToSelectedPetSpecies] =
		useState(false);
	const [inlineServiceError, setInlineServiceError] = useState<string | null>(
		null,
	);

	const searchInputRef = useRef<HTMLInputElement | null>(null);

	useEffect(() => {
		if (!isOpen) {
			setIsCreateMode(false);
			setSearchQuery("");
			setInlineServiceError(null);
		}
	}, [isOpen]);

	const activeCategories = useMemo(
		() =>
			serviceCategories
				.filter((cat) => cat.status === "ACTIVE")
				.sort((a, b) => a.displayOrder - b.displayOrder),
		[serviceCategories],
	);

	const categoriesById = useMemo(
		() => buildCategoriesByIdMap(serviceCategories),
		[serviceCategories],
	);

	const activeCatalogs = useMemo(
		() => serviceCatalogs.filter((srv) => srv.status === "ACTIVE"),
		[serviceCatalogs],
	);

	const selectedIdSet = useMemo(
		() => new Set(selectedServiceIds),
		[selectedServiceIds],
	);

	const { groupedCatalogs, hasOnlySelectedMatches } = useMemo<{
		groupedCatalogs: readonly CatalogPickerGroup[];
		hasOnlySelectedMatches: boolean;
	}>(() => {
		if (!hasDraft)
			return { groupedCatalogs: [], hasOnlySelectedMatches: false };
		const trimmed = searchQuery.trim().toLowerCase();

		const baseList = activeCatalogs.filter((srv) => {
			if (
				selectedCategoryId !== "ALL" &&
				srv.serviceCategoryId !== selectedCategoryId
			) {
				return false;
			}
			if (!trimmed) return true;
			const category = categoriesById.get(srv.serviceCategoryId);
			return (
				srv.serviceName.toLowerCase().includes(trimmed) ||
				(srv.serviceNameEn?.toLowerCase().includes(trimmed) ?? false) ||
				srv.serviceCode.toLowerCase().includes(trimmed) ||
				(category?.categoryName.toLowerCase().includes(trimmed) ?? false)
			);
		});

		const matchingItems: CatalogPickerOptionItem[] = [];
		const otherItems: CatalogPickerOptionItem[] = [];

		for (const srv of baseList) {
			const category = categoriesById.get(srv.serviceCategoryId);
			const srvType = resolveAppointmentTypeForService(srv, categoriesById);
			const isRecommendedType = srvType === appointmentType;
			const item: CatalogPickerOptionItem = {
				service: srv,
				categoryName: category?.categoryName ?? "บริการอื่น ๆ",
				isSelected: selectedIdSet.has(srv.serviceCatalogId),
				isSpeciesApplicable: isServiceApplicableToSpecies(
					srv,
					selectedSpeciesGroup,
				),
				isRecommendedType,
			};
			if (isRecommendedType) {
				matchingItems.push(item);
			} else {
				otherItems.push(item);
			}
		}

		const sortItems = (
			a: CatalogPickerOptionItem,
			b: CatalogPickerOptionItem,
		) => {
			if (a.isSpeciesApplicable !== b.isSpeciesApplicable) {
				return a.isSpeciesApplicable ? -1 : 1;
			}
			return a.service.displayOrder - b.service.displayOrder;
		};

		matchingItems.sort(sortItems);
		otherItems.sort(sortItems);

		const groups: CatalogPickerGroup[] = [];
		if (matchingItems.length > 0) {
			groups.push({
				groupKey: "MATCHING",
				label: "ตรงกับประเภทการนัดนี้",
				items: matchingItems,
			});
		}
		if (otherItems.length > 0) {
			groups.push({
				groupKey: "OTHER",
				label: matchingItems.length > 0 ? "บริการในกลุ่มอื่น" : "รายการบริการทั้งหมด",
				items: otherItems,
			});
		}

		const allMatchesAlreadySelected =
			baseList.length > 0 &&
			baseList.every((srv) => selectedIdSet.has(srv.serviceCatalogId));

		return {
			groupedCatalogs: groups,
			hasOnlySelectedMatches: allMatchesAlreadySelected,
		};
	}, [
		activeCatalogs,
		appointmentType,
		categoriesById,
		hasDraft,
		searchQuery,
		selectedCategoryId,
		selectedIdSet,
		selectedSpeciesGroup,
	]);

	const isQuickAddServiceVisible = useMemo(() => {
		const trimmed = searchQuery.trim();
		if (!trimmed) return true;
		const exactExists = activeCatalogs.some(
			(srv) => srv.serviceName.toLowerCase() === trimmed.toLowerCase(),
		);
		return !exactExists;
	}, [activeCatalogs, searchQuery]);

	const toggleService = useCallback(
		(serviceId: number) => {
			onToggleService(serviceId);
		},
		[onToggleService],
	);

	const handleSearchChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
		setSearchQuery(e.target.value);
	}, []);

	const handleClearSearch = useCallback(() => {
		setSearchQuery("");
		searchInputRef.current?.focus();
	}, []);

	const handleSearchKeyDown = useCallback(
		(e: KeyboardEvent<HTMLInputElement>) => {
			if (e.key === "Escape") {
				setIsOpen(false);
			}
		},
		[],
	);

	const isQuickAddServiceEnabled =
		APPOINTMENT_DOMAIN_CAPABILITIES.enableD00InlineServiceCreate;

	const openCreateServiceForm = useCallback(() => {
		if (!isQuickAddServiceEnabled) return;
		const fallbackCategoryId =
			selectedCategoryId !== "ALL"
				? selectedCategoryId
				: getParentCategoryIdForAppointmentType(
						appointmentType,
						activeCategories,
					);
		setNewServiceName(searchQuery.trim());
		setNewServiceCategoryId(String(fallbackCategoryId));
		setNewServiceDuration(30);
		setLimitToSelectedPetSpecies(false);
		setInlineServiceError(null);
		setIsCreateMode(true);
	}, [activeCategories, appointmentType, searchQuery, selectedCategoryId]);

	const cancelCreateServiceForm = useCallback(() => {
		setIsCreateMode(false);
		setInlineServiceError(null);
	}, []);

	const handleNewServiceCategoryChange = useCallback((value: string | null) => {
		if (!value) return;
		setNewServiceCategoryId(value);
	}, []);

	const handleSubmitCreateService = useCallback(async () => {
		const parsedCategoryId = Number(newServiceCategoryId);
		const parsed = createServiceCatalogInputSchema.safeParse({
			serviceName: newServiceName,
			serviceCategoryId: parsedCategoryId,
			defaultDurationMinutes: newServiceDuration,
			requiresVeterinarian: true,
			applicableSpeciesGroups:
				limitToSelectedPetSpecies && selectedSpeciesGroup
					? [selectedSpeciesGroup]
					: undefined,
		});
		if (!parsed.success) {
			setInlineServiceError(
				parsed.error.issues[0]?.message ?? "ข้อมูลรายการบริการไม่ถูกต้อง",
			);
			return;
		}

		setInlineServiceError(null);
		const created = await createServiceCatalogMutation.mutateAsync(parsed.data);
		if (created) {
			onAfterServiceCreated(created);
			setIsCreateMode(false);
			setSearchQuery("");
			setIsOpen(false);
		}
	}, [
		createServiceCatalogMutation,
		limitToSelectedPetSpecies,
		newServiceCategoryId,
		newServiceDuration,
		newServiceName,
		onAfterServiceCreated,
		selectedSpeciesGroup,
	]);

	const selectedCount = selectedServiceIds.length;
	const triggerLabel =
		selectedCount > 0
			? `เลือกแล้ว ${selectedCount} รายการ — กดเพื่อเพิ่มหรือจัดการ`
			: "ค้นหาหรือเลือกบริการที่จะรับบริการ...";

	return {
		hasDraft,
		isOpen,
		setIsOpen,
		isCreateMode,
		searchInputRef,
		searchQuery,
		handleSearchChange,
		handleClearSearch,
		handleSearchKeyDown,
		activeCategories,
		groupedCatalogs,
		hasOnlySelectedMatches,
		selectedCount,
		isQuickAddServiceVisible,
		isQuickAddServiceEnabled,
		quickAddDisabledTooltip:
			APPOINTMENT_DOMAIN_CAPABILITY_TOOLTIPS.d00InlineServiceCreate,
		triggerLabel,
		toggleService,
		openCreateServiceForm,
		cancelCreateServiceForm,
		newServiceName,
		setNewServiceName,
		newServiceCategoryId,
		handleNewServiceCategoryChange,
		newServiceDuration,
		setNewServiceDuration,
		limitToSelectedPetSpecies,
		setLimitToSelectedPetSpecies,
		selectedPetSpeciesLabel,
		inlineServiceError,
		isSubmittingService: createServiceCatalogMutation.isPending,
		handleSubmitCreateService,
	};
}
