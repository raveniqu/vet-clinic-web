import type { ChangeEvent, KeyboardEvent } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useCreateServiceCategoryMutation } from "#/client/caches/core/mutates/create-service-category.mutate";
import { useAppointmentServicesPickerContext } from "#/client/features/appointments/contexts/appointment/appointment-services-picker.context";
import { getAppointmentTypeVisualMeta } from "#/client/features/appointments/helpers/appointment/appointment-display.helper";
import {
	ALL_APPOINTMENT_TYPE_CHOICES,
	buildCategoriesByIdMap,
	getParentCategoryIdForAppointmentType,
	resolveAppointmentTypeForCategory,
} from "#/client/features/appointments/helpers/appointment/appointment-service-matching.helper";
import {
	APPOINTMENT_DOMAIN_CAPABILITIES,
	APPOINTMENT_DOMAIN_CAPABILITY_TOOLTIPS,
} from "#/client/features/appointments/models/appointment-domain-capabilities.model";
import type { AppointmentTypeDto } from "#/shared/schemas/appointments/appointment-enums.schema";
import { createServiceCategoryInputSchema } from "#/shared/schemas/core/core-inputs.schema";
import type { ServiceCategoryDto } from "#/shared/schemas/core/core-responses.schema";

export interface CategoryPickerOptionItem {
	readonly category: ServiceCategoryDto;
	readonly serviceCount: number;
	readonly isMatchingCurrentType: boolean;
	readonly isSelected: boolean;
}

export function useAppointmentNewServiceCategoryPicker() {
	const {
		hasDraft,
		appointmentType,
		serviceCategories,
		serviceCatalogs,
		selectedCategoryId,
		setSelectedCategoryId,
	} = useAppointmentServicesPickerContext();
	const createCategoryMutation = useCreateServiceCategoryMutation();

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

	const activeCategories = useMemo(
		() =>
			serviceCategories
				.filter((cat) => cat.status === "ACTIVE")
				.sort((a, b) => a.displayOrder - b.displayOrder),
		[serviceCategories],
	);

	const selectedCategory = useMemo(
		() =>
			selectedCategoryId === "ALL"
				? null
				: (activeCategories.find(
						(cat) => cat.serviceCategoryId === selectedCategoryId,
					) ?? null),
		[activeCategories, selectedCategoryId],
	);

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
			const aMatch =
				resolveAppointmentTypeForCategory(a, categoriesById) ===
				appointmentType;
			const bMatch =
				resolveAppointmentTypeForCategory(b, categoriesById) ===
				appointmentType;
			if (aMatch !== bMatch) return aMatch ? -1 : 1;
			return a.displayOrder - b.displayOrder;
		});

		return sorted
			.filter((cat) => {
				if (!trimmed) return true;
				return (
					cat.categoryName.toLowerCase().includes(trimmed) ||
					(cat.categoryNameEn?.toLowerCase().includes(trimmed) ?? false) ||
					cat.categoryCode.toLowerCase().includes(trimmed)
				);
			})
			.map((cat) => ({
				category: cat,
				serviceCount: serviceCountByCategoryId.get(cat.serviceCategoryId) ?? 0,
				isMatchingCurrentType:
					resolveAppointmentTypeForCategory(cat, categoriesById) ===
					appointmentType,
				isSelected: selectedCategoryId === cat.serviceCategoryId,
			}));
	}, [
		activeCategories,
		appointmentType,
		categoriesById,
		searchQuery,
		selectedCategoryId,
		serviceCountByCategoryId,
	]);

	const isQuickAddCategoryVisible = useMemo(() => {
		const trimmed = searchQuery.trim();
		if (!trimmed) return true;
		const exactExists = activeCategories.some(
			(cat) => cat.categoryName.toLowerCase() === trimmed.toLowerCase(),
		);
		return !exactExists;
	}, [activeCategories, searchQuery]);

	const appointmentTypeParentChoices = useMemo(
		() =>
			ALL_APPOINTMENT_TYPE_CHOICES.map((type) => ({
				value: type,
				label: getAppointmentTypeVisualMeta(type).label,
			})),
		[],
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

	const selectCategoryFilter = useCallback(
		(categoryId: number | "ALL") => {
			setSelectedCategoryId(categoryId);
			setIsOpen(false);
		},
		[setSelectedCategoryId],
	);

	const isQuickAddCategoryEnabled =
		APPOINTMENT_DOMAIN_CAPABILITIES.enableD00InlineServiceCreate;

	const openCreateCategoryForm = useCallback(() => {
		if (!isQuickAddCategoryEnabled) return;
		setNewCategoryName(searchQuery.trim());
		setNewCategoryAppointmentType(appointmentType);
		setInlineCategoryError(null);
		setIsCreateMode(true);
	}, [appointmentType, searchQuery]);

	const cancelCreateCategoryForm = useCallback(() => {
		setIsCreateMode(false);
		setInlineCategoryError(null);
	}, []);

	const handleNewCategoryAppointmentTypeChange = useCallback(
		(value: string | null) => {
			if (!value) return;
			setNewCategoryAppointmentType(value as AppointmentTypeDto);
		},
		[],
	);

	const handleSubmitCreateCategory = useCallback(async () => {
		const parentCategoryId = getParentCategoryIdForAppointmentType(
			newCategoryAppointmentType,
			activeCategories,
		);
		const parsed = createServiceCategoryInputSchema.safeParse({
			categoryName: newCategoryName,
			parentCategoryId,
		});
		if (!parsed.success) {
			setInlineCategoryError(
				parsed.error.issues[0]?.message ?? "ข้อมูลหมวดบริการไม่ถูกต้อง",
			);
			return;
		}
		const duplicate = activeCategories.some(
			(cat) =>
				cat.categoryName.toLowerCase() ===
				parsed.data.categoryName.toLowerCase(),
		);
		if (duplicate) {
			setInlineCategoryError("มีชื่อหมวดบริการนี้อยู่แล้วในระบบ");
			return;
		}

		setInlineCategoryError(null);
		const created = await createCategoryMutation.mutateAsync(parsed.data);
		if (created) {
			setSelectedCategoryId(created.serviceCategoryId);
			setIsCreateMode(false);
			setSearchQuery("");
			setIsOpen(false);
		}
	}, [
		activeCategories,
		createCategoryMutation,
		newCategoryAppointmentType,
		newCategoryName,
		setSelectedCategoryId,
	]);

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
		selectedCategoryId,
		selectedCategory,
		totalActiveServiceCount,
		filteredCategoryOptions,
		isQuickAddCategoryVisible,
		isQuickAddCategoryEnabled,
		quickAddDisabledTooltip:
			APPOINTMENT_DOMAIN_CAPABILITY_TOOLTIPS.d00InlineServiceCreate,
		selectCategoryFilter,
		openCreateCategoryForm,
		cancelCreateCategoryForm,
		newCategoryName,
		setNewCategoryName,
		newCategoryAppointmentType,
		handleNewCategoryAppointmentTypeChange,
		appointmentTypeParentChoices,
		inlineCategoryError,
		isSubmittingCategory: createCategoryMutation.isPending,
		handleSubmitCreateCategory,
	};
}
