import { useParams } from "@tanstack/react-router";
import type { ReactNode, RefObject } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useRef,
	useState,
} from "react";
import { usePetVaccineBookQuery } from "#/client/features/pets/hooks/use-pets";
import type {
	CategoryFilterOption,
	HistorySourceFilter,
	PreventiveCategoryFilter,
} from "#/client/shared/helpers/clinical-vaccine-display.helper";
import {
	buildCategoryOptions,
	filterAndSortVaccineHistory,
	HISTORY_PAGE_SIZE,
	partitionVaccinePlans,
} from "#/client/shared/helpers/clinical-vaccine-display.helper";
import type { PetClinicalRecordStatusDto } from "#/shared/schemas/pets/pet-enums.schema";
import type {
	PetVaccineHistoryDto,
	PetVaccinePlanDto,
	VaccineSafetyAlertDto,
} from "#/shared/schemas/pets/pet-responses.schema";

interface PetVaccineBookContextValue {
	petId: string;
	petStatus: PetClinicalRecordStatusDto;
	isDeceased: boolean;
	referenceDate: string;
	isCompletelyEmpty: boolean;
	safetyAlerts: readonly VaccineSafetyAlertDto[];
	plans: readonly PetVaccinePlanDto[];
	activeCategory: PreventiveCategoryFilter;
	categoryOptions: readonly CategoryFilterOption[];
	setActiveCategory: (next: PreventiveCategoryFilter) => void;
	activePlans: readonly PetVaccinePlanDto[];
	archivedPlans: readonly PetVaccinePlanDto[];
	visibleOverdueCount: number;
	visibleDueCount: number;
	searchQuery: string;
	searchInputRef: RefObject<HTMLInputElement | null>;
	setSearchQuery: (value: string) => void;
	clearSearchQuery: () => void;
	sourceFilter: HistorySourceFilter;
	setSourceFilter: (value: HistorySourceFilter) => void;
	hasActiveHistoryFilter: boolean;
	activeFilterCount: number;
	clearAllFilters: () => void;
	totalHistoryCount: number;
	filteredHistoryCount: number;
	paginatedHistory: readonly PetVaccineHistoryDto[];
	currentPage: number;
	totalPages: number;
	canGoPrevious: boolean;
	canGoNext: boolean;
	goToPage: (page: number) => void;
	goToPreviousPage: () => void;
	goToNextPage: () => void;
	selectedRecord: PetVaccineHistoryDto | null;
	isDetailSheetOpen: boolean;
	openRecordDetail: (recordId: number) => void;
	closeRecordDetail: () => void;
}

const PetVaccineBookContext = createContext<PetVaccineBookContextValue | null>(
	null,
);

export function PetVaccineBookProvider({ children }: { children: ReactNode }) {
	const { petId } = useParams({ from: "/_private/pets/$petId" });
	const {
		data: { petStatus, referenceDate, safetyAlerts, plans, history },
	} = usePetVaccineBookQuery(Number(petId));

	const [prevPetId, setPrevPetId] = useState(petId);
	const [activeCategory, setActiveCategoryState] =
		useState<PreventiveCategoryFilter>("ALL");
	const [searchQuery, setSearchQueryState] = useState("");
	const [sourceFilter, setSourceFilterState] =
		useState<HistorySourceFilter>("ALL");
	const [currentPage, setCurrentPage] = useState(1);
	const [selectedRecordId, setSelectedRecordId] = useState<number | null>(null);
	const searchInputRef = useRef<HTMLInputElement>(null);

	if (prevPetId !== petId) {
		setPrevPetId(petId);
		setActiveCategoryState("ALL");
		setSearchQueryState("");
		setSourceFilterState("ALL");
		setCurrentPage(1);
		setSelectedRecordId(null);
	}

	const isDeceased = petStatus === "DECEASED";
	const isCompletelyEmpty = plans.length === 0 && history.length === 0;

	const categoryOptions = useMemo(
		() => buildCategoryOptions(plans, history),
		[plans, history],
	);

	const { activePlans, archivedPlans, visibleOverdueCount, visibleDueCount } =
		useMemo(
			() => partitionVaccinePlans(plans, activeCategory),
			[plans, activeCategory],
		);

	const filteredHistory = useMemo(
		() =>
			filterAndSortVaccineHistory(history, {
				activeCategory,
				sourceFilter,
				searchQuery,
			}),
		[history, activeCategory, sourceFilter, searchQuery],
	);

	const totalPages = Math.max(
		1,
		Math.ceil(filteredHistory.length / HISTORY_PAGE_SIZE),
	);
	const safeCurrentPage = Math.min(currentPage, totalPages);

	const paginatedHistory = useMemo(() => {
		const start = (safeCurrentPage - 1) * HISTORY_PAGE_SIZE;
		return filteredHistory.slice(start, start + HISTORY_PAGE_SIZE);
	}, [filteredHistory, safeCurrentPage]);

	const selectedRecord = useMemo(
		() =>
			selectedRecordId !== null
				? (history.find((item) => item.recordId === selectedRecordId) ?? null)
				: null,
		[history, selectedRecordId],
	);

	const setActiveCategory = useCallback((next: PreventiveCategoryFilter) => {
		setActiveCategoryState(next);
		setCurrentPage(1);
	}, []);

	const setSearchQuery = useCallback((value: string) => {
		setSearchQueryState(value);
		setCurrentPage(1);
	}, []);

	const clearSearchQuery = useCallback(() => {
		setSearchQueryState("");
		setCurrentPage(1);
		searchInputRef.current?.focus();
	}, []);

	const setSourceFilter = useCallback((value: HistorySourceFilter) => {
		setSourceFilterState(value);
		setCurrentPage(1);
	}, []);

	const clearAllFilters = useCallback(() => {
		setActiveCategoryState("ALL");
		setSearchQueryState("");
		setSourceFilterState("ALL");
		setCurrentPage(1);
	}, []);

	const activeFilterCount =
		(activeCategory !== "ALL" ? 1 : 0) +
		(sourceFilter !== "ALL" ? 1 : 0) +
		(searchQuery.trim().length > 0 ? 1 : 0);

	const goToPage = useCallback(
		(page: number) => {
			setCurrentPage(Math.max(1, Math.min(totalPages, page)));
		},
		[totalPages],
	);

	const goToPreviousPage = useCallback(() => {
		setCurrentPage((prev) => Math.max(1, prev - 1));
	}, []);

	const goToNextPage = useCallback(() => {
		setCurrentPage((prev) => Math.min(totalPages, prev + 1));
	}, [totalPages]);

	const openRecordDetail = useCallback((recordId: number) => {
		setSelectedRecordId(recordId);
	}, []);

	const closeRecordDetail = useCallback(() => {
		setSelectedRecordId(null);
	}, []);

	const value = useMemo<PetVaccineBookContextValue>(
		() => ({
			petId,
			petStatus,
			isDeceased,
			referenceDate,
			isCompletelyEmpty,
			safetyAlerts,
			plans,
			activeCategory,
			categoryOptions,
			setActiveCategory,
			activePlans,
			archivedPlans,
			visibleOverdueCount,
			visibleDueCount,
			searchQuery,
			searchInputRef,
			setSearchQuery,
			clearSearchQuery,
			sourceFilter,
			setSourceFilter,
			hasActiveHistoryFilter: activeFilterCount > 0,
			activeFilterCount,
			clearAllFilters,
			totalHistoryCount: history.length,
			filteredHistoryCount: filteredHistory.length,
			paginatedHistory,
			currentPage: safeCurrentPage,
			totalPages,
			canGoPrevious: safeCurrentPage > 1,
			canGoNext: safeCurrentPage < totalPages,
			goToPage,
			goToPreviousPage,
			goToNextPage,
			selectedRecord,
			isDetailSheetOpen: selectedRecord !== null,
			openRecordDetail,
			closeRecordDetail,
		}),
		[
			petId,
			petStatus,
			isDeceased,
			referenceDate,
			isCompletelyEmpty,
			safetyAlerts,
			plans,
			activeCategory,
			categoryOptions,
			setActiveCategory,
			activePlans,
			archivedPlans,
			visibleOverdueCount,
			visibleDueCount,
			searchQuery,
			setSearchQuery,
			clearSearchQuery,
			sourceFilter,
			setSourceFilter,
			activeFilterCount,
			clearAllFilters,
			history.length,
			filteredHistory.length,
			paginatedHistory,
			safeCurrentPage,
			totalPages,
			goToPage,
			goToPreviousPage,
			goToNextPage,
			selectedRecord,
			openRecordDetail,
			closeRecordDetail,
		],
	);

	return (
		<PetVaccineBookContext.Provider value={value}>
			{children}
		</PetVaccineBookContext.Provider>
	);
}

export function usePetVaccineBookContext(): PetVaccineBookContextValue {
	const context = useContext(PetVaccineBookContext);
	if (!context) {
		throw new Error(
			"usePetVaccineBookContext must be used inside <PetVaccineBookProvider>",
		);
	}
	return context;
}
