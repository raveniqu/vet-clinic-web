import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useState,
} from "react";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import type { EncounterTabSafetyCapabilities } from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import { resolveEncounterTabSafetyCapabilities } from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import {
	partitionAllergies,
	partitionChronicConditions,
	partitionMedicalAlerts,
} from "#/client/shared/helpers/clinical-safety-display.helper";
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
import type {
	PetAllergyVerificationStatusDto,
	PetChronicConditionStatusDto,
} from "#/shared/schemas/pets/pet-enums.schema";
import type {
	PetAllergyDto,
	PetChronicConditionDto,
	PetMedicalAlertDto,
	PetVaccineHistoryDto,
	PetVaccinePlanDto,
} from "#/shared/schemas/pets/pet-responses.schema";

export interface AllergySheetPrefill {
	readonly allergenName: string;
	readonly reactionDescription: string;
}

export interface ConditionSheetPrefill {
	readonly conditionName: string;
	readonly managementNotes: string;
}

export interface VaccinationSheetLaunchState {
	readonly open: boolean;
	readonly mode: "FULFILL_PLAN" | "OFF_PLAN";
	readonly planTarget: PetVaccinePlanDto | null;
}

export interface AllergyStatusDialogTarget {
	readonly allergy: PetAllergyDto;
	readonly nextStatus: PetAllergyVerificationStatusDto;
}

export interface ConditionStatusDialogTarget {
	readonly condition: PetChronicConditionDto;
	readonly nextStatus: PetChronicConditionStatusDto;
}

export interface EncounterTabSafetyContextValue {
	readonly capabilities: EncounterTabSafetyCapabilities;
	readonly referenceDate: string;
	readonly activeAlerts: readonly PetMedicalAlertDto[];
	readonly deactivatedAlerts: readonly PetMedicalAlertDto[];
	readonly activeAllergies: readonly PetAllergyDto[];
	readonly archivedAllergies: readonly PetAllergyDto[];
	readonly hasCriticalAllergy: boolean;
	readonly activeConditions: readonly PetChronicConditionDto[];
	readonly resolvedConditions: readonly PetChronicConditionDto[];
	readonly hasSevereCondition: boolean;
	readonly activeCategory: PreventiveCategoryFilter;
	readonly setActiveCategory: (value: PreventiveCategoryFilter) => void;
	readonly categoryOptions: readonly CategoryFilterOption[];
	readonly activePlans: readonly PetVaccinePlanDto[];
	readonly archivedPlans: readonly PetVaccinePlanDto[];
	readonly visibleOverdueCount: number;
	readonly visibleDueCount: number;
	readonly sourceFilter: HistorySourceFilter;
	readonly setSourceFilter: (value: HistorySourceFilter) => void;
	readonly historySearch: string;
	readonly setHistorySearch: (value: string) => void;
	readonly historyPage: number;
	readonly setHistoryPage: (page: number) => void;
	readonly totalHistoryPages: number;
	readonly filteredHistoryCount: number;
	readonly paginatedHistory: readonly PetVaccineHistoryDto[];
	readonly allergySheetOpen: boolean;
	readonly allergySheetPrefill: AllergySheetPrefill | null;
	readonly openAllergySheet: (prefill?: AllergySheetPrefill | null) => void;
	readonly setAllergySheetOpen: (open: boolean) => void;
	readonly conditionSheetOpen: boolean;
	readonly conditionSheetPrefill: ConditionSheetPrefill | null;
	readonly openConditionSheet: (prefill?: ConditionSheetPrefill | null) => void;
	readonly setConditionSheetOpen: (open: boolean) => void;
	readonly medicalAlertSheetOpen: boolean;
	readonly openMedicalAlertSheet: () => void;
	readonly setMedicalAlertSheetOpen: (open: boolean) => void;
	readonly vaccinePlanSheetOpen: boolean;
	readonly openVaccinePlanSheet: () => void;
	readonly setVaccinePlanSheetOpen: (open: boolean) => void;
	readonly vaccinationSheetState: VaccinationSheetLaunchState;
	readonly openFulfillPlanSheet: (plan: PetVaccinePlanDto) => void;
	readonly openOffPlanVaccineSheet: () => void;
	readonly setVaccinationSheetOpen: (open: boolean) => void;
	readonly allergyStatusTarget: AllergyStatusDialogTarget | null;
	readonly openAllergyStatusDialog: (target: AllergyStatusDialogTarget) => void;
	readonly closeAllergyStatusDialog: () => void;
	readonly conditionStatusTarget: ConditionStatusDialogTarget | null;
	readonly openConditionStatusDialog: (
		target: ConditionStatusDialogTarget,
	) => void;
	readonly closeConditionStatusDialog: () => void;
	readonly deactivateAlertTarget: PetMedicalAlertDto | null;
	readonly openDeactivateAlertDialog: (alert: PetMedicalAlertDto) => void;
	readonly closeDeactivateAlertDialog: () => void;
	readonly skipPlanTarget: PetVaccinePlanDto | null;
	readonly openSkipPlanDialog: (plan: PetVaccinePlanDto) => void;
	readonly closeSkipPlanDialog: () => void;
	readonly adverseReactionTarget: PetVaccineHistoryDto | null;
	readonly openAdverseReactionDialog: (record: PetVaccineHistoryDto) => void;
	readonly closeAdverseReactionDialog: () => void;
}

const EncounterTabSafetyContext =
	createContext<EncounterTabSafetyContextValue | null>(null);

export interface EncounterTabSafetyProviderProps {
	readonly children: ReactNode;
}

export function EncounterTabSafetyProvider({
	children,
}: EncounterTabSafetyProviderProps) {
	const { merged, permissions } = useEncounterDetailContext();
	const encounter = merged.detail.encounter;
	const allergyRecords = merged.allergyRecords;
	const vaccineBook = merged.vaccineBook;

	const capabilities = useMemo(
		() =>
			resolveEncounterTabSafetyCapabilities({
				encounter,
				petStatus: allergyRecords?.petStatus ?? null,
				permissions,
			}),
		[allergyRecords?.petStatus, encounter, permissions],
	);

	const [activeCategory, setActiveCategoryState] =
		useState<PreventiveCategoryFilter>("ALL");
	const [sourceFilter, setSourceFilterState] =
		useState<HistorySourceFilter>("ALL");
	const [historySearch, setHistorySearchState] = useState("");
	const [historyPage, setHistoryPage] = useState(1);

	const [allergySheetOpen, setAllergySheetOpenState] = useState(false);
	const [allergySheetPrefill, setAllergySheetPrefill] =
		useState<AllergySheetPrefill | null>(null);
	const [conditionSheetOpen, setConditionSheetOpenState] = useState(false);
	const [conditionSheetPrefill, setConditionSheetPrefill] =
		useState<ConditionSheetPrefill | null>(null);
	const [medicalAlertSheetOpen, setMedicalAlertSheetOpenState] =
		useState(false);
	const [vaccinePlanSheetOpen, setVaccinePlanSheetOpenState] = useState(false);
	const [vaccinationSheetState, setVaccinationSheetState] =
		useState<VaccinationSheetLaunchState>({
			open: false,
			mode: "OFF_PLAN",
			planTarget: null,
		});

	const [allergyStatusTarget, setAllergyStatusTarget] =
		useState<AllergyStatusDialogTarget | null>(null);
	const [conditionStatusTarget, setConditionStatusTarget] =
		useState<ConditionStatusDialogTarget | null>(null);
	const [deactivateAlertTarget, setDeactivateAlertTarget] =
		useState<PetMedicalAlertDto | null>(null);
	const [skipPlanTarget, setSkipPlanTarget] =
		useState<PetVaccinePlanDto | null>(null);
	const [adverseReactionTarget, setAdverseReactionTarget] =
		useState<PetVaccineHistoryDto | null>(null);

	const closeAllOverlays = useCallback(() => {
		setAllergySheetOpenState(false);
		setConditionSheetOpenState(false);
		setMedicalAlertSheetOpenState(false);
		setVaccinePlanSheetOpenState(false);
		setVaccinationSheetState((prev) =>
			prev.open ? { ...prev, open: false } : prev,
		);
		setAllergyStatusTarget(null);
		setConditionStatusTarget(null);
		setDeactivateAlertTarget(null);
		setSkipPlanTarget(null);
		setAdverseReactionTarget(null);
	}, []);

	const setActiveCategory = useCallback((value: PreventiveCategoryFilter) => {
		setActiveCategoryState(value);
		setHistoryPage(1);
	}, []);

	const setSourceFilter = useCallback((value: HistorySourceFilter) => {
		setSourceFilterState(value);
		setHistoryPage(1);
	}, []);

	const setHistorySearch = useCallback((value: string) => {
		setHistorySearchState(value);
		setHistoryPage(1);
	}, []);

	const openAllergySheet = useCallback(
		(prefill?: AllergySheetPrefill | null) => {
			closeAllOverlays();
			setAllergySheetPrefill(prefill ?? null);
			setAllergySheetOpenState(true);
		},
		[closeAllOverlays],
	);

	const setAllergySheetOpen = useCallback((open: boolean) => {
		setAllergySheetOpenState(open);
		if (!open) setAllergySheetPrefill(null);
	}, []);

	const openConditionSheet = useCallback(
		(prefill?: ConditionSheetPrefill | null) => {
			closeAllOverlays();
			setConditionSheetPrefill(prefill ?? null);
			setConditionSheetOpenState(true);
		},
		[closeAllOverlays],
	);

	const setConditionSheetOpen = useCallback((open: boolean) => {
		setConditionSheetOpenState(open);
		if (!open) setConditionSheetPrefill(null);
	}, []);

	const openMedicalAlertSheet = useCallback(() => {
		closeAllOverlays();
		setMedicalAlertSheetOpenState(true);
	}, [closeAllOverlays]);

	const openVaccinePlanSheet = useCallback(() => {
		closeAllOverlays();
		setVaccinePlanSheetOpenState(true);
	}, [closeAllOverlays]);

	const openFulfillPlanSheet = useCallback(
		(plan: PetVaccinePlanDto) => {
			closeAllOverlays();
			setVaccinationSheetState({
				open: true,
				mode: "FULFILL_PLAN",
				planTarget: plan,
			});
		},
		[closeAllOverlays],
	);

	const openOffPlanVaccineSheet = useCallback(() => {
		closeAllOverlays();
		setVaccinationSheetState({
			open: true,
			mode: "OFF_PLAN",
			planTarget: null,
		});
	}, [closeAllOverlays]);

	const setVaccinationSheetOpen = useCallback((open: boolean) => {
		setVaccinationSheetState((prev) => ({
			...prev,
			open,
			planTarget: open ? prev.planTarget : null,
		}));
	}, []);

	const openAllergyStatusDialog = useCallback(
		(target: AllergyStatusDialogTarget) => {
			closeAllOverlays();
			setAllergyStatusTarget(target);
		},
		[closeAllOverlays],
	);

	const openConditionStatusDialog = useCallback(
		(target: ConditionStatusDialogTarget) => {
			closeAllOverlays();
			setConditionStatusTarget(target);
		},
		[closeAllOverlays],
	);

	const openDeactivateAlertDialog = useCallback(
		(alert: PetMedicalAlertDto) => {
			closeAllOverlays();
			setDeactivateAlertTarget(alert);
		},
		[closeAllOverlays],
	);

	const openSkipPlanDialog = useCallback(
		(plan: PetVaccinePlanDto) => {
			closeAllOverlays();
			setSkipPlanTarget(plan);
		},
		[closeAllOverlays],
	);

	const openAdverseReactionDialog = useCallback(
		(record: PetVaccineHistoryDto) => {
			closeAllOverlays();
			setAdverseReactionTarget(record);
		},
		[closeAllOverlays],
	);

	const { activeAlerts, deactivatedAlerts } = useMemo(
		() => partitionMedicalAlerts(allergyRecords?.medicalAlerts ?? []),
		[allergyRecords?.medicalAlerts],
	);

	const { activeAllergies, archivedAllergies, hasCriticalAllergy } = useMemo(
		() => partitionAllergies(allergyRecords?.allergies ?? []),
		[allergyRecords?.allergies],
	);

	const { activeConditions, resolvedConditions, hasSevereCondition } = useMemo(
		() => partitionChronicConditions(allergyRecords?.chronicConditions ?? []),
		[allergyRecords?.chronicConditions],
	);

	const plans = vaccineBook?.plans ?? [];
	const history = vaccineBook?.history ?? [];

	const categoryOptions = useMemo(
		() => buildCategoryOptions(plans, history),
		[history, plans],
	);

	const { activePlans, archivedPlans, visibleOverdueCount, visibleDueCount } =
		useMemo(
			() => partitionVaccinePlans(plans, activeCategory),
			[activeCategory, plans],
		);

	const filteredHistory = useMemo(
		() =>
			filterAndSortVaccineHistory(history, {
				activeCategory,
				sourceFilter,
				searchQuery: historySearch,
			}),
		[activeCategory, history, historySearch, sourceFilter],
	);

	const totalHistoryPages = Math.max(
		1,
		Math.ceil(filteredHistory.length / HISTORY_PAGE_SIZE),
	);
	const clampedHistoryPage = Math.min(historyPage, totalHistoryPages);

	const paginatedHistory = useMemo(() => {
		const start = (clampedHistoryPage - 1) * HISTORY_PAGE_SIZE;
		return filteredHistory.slice(start, start + HISTORY_PAGE_SIZE);
	}, [clampedHistoryPage, filteredHistory]);

	const referenceDate =
		vaccineBook?.referenceDate ?? encounter.startedAt.slice(0, 10);

	const value = useMemo<EncounterTabSafetyContextValue>(
		() => ({
			capabilities,
			referenceDate,
			activeAlerts,
			deactivatedAlerts,
			activeAllergies,
			archivedAllergies,
			hasCriticalAllergy,
			activeConditions,
			resolvedConditions,
			hasSevereCondition,
			activeCategory,
			setActiveCategory,
			categoryOptions,
			activePlans,
			archivedPlans,
			visibleOverdueCount,
			visibleDueCount,
			sourceFilter,
			setSourceFilter,
			historySearch,
			setHistorySearch,
			historyPage: clampedHistoryPage,
			setHistoryPage,
			totalHistoryPages,
			filteredHistoryCount: filteredHistory.length,
			paginatedHistory,
			allergySheetOpen,
			allergySheetPrefill,
			openAllergySheet,
			setAllergySheetOpen,
			conditionSheetOpen,
			conditionSheetPrefill,
			openConditionSheet,
			setConditionSheetOpen,
			medicalAlertSheetOpen,
			openMedicalAlertSheet,
			setMedicalAlertSheetOpen: setMedicalAlertSheetOpenState,
			vaccinePlanSheetOpen,
			openVaccinePlanSheet,
			setVaccinePlanSheetOpen: setVaccinePlanSheetOpenState,
			vaccinationSheetState,
			openFulfillPlanSheet,
			openOffPlanVaccineSheet,
			setVaccinationSheetOpen,
			allergyStatusTarget,
			openAllergyStatusDialog,
			closeAllergyStatusDialog: () => setAllergyStatusTarget(null),
			conditionStatusTarget,
			openConditionStatusDialog,
			closeConditionStatusDialog: () => setConditionStatusTarget(null),
			deactivateAlertTarget,
			openDeactivateAlertDialog,
			closeDeactivateAlertDialog: () => setDeactivateAlertTarget(null),
			skipPlanTarget,
			openSkipPlanDialog,
			closeSkipPlanDialog: () => setSkipPlanTarget(null),
			adverseReactionTarget,
			openAdverseReactionDialog,
			closeAdverseReactionDialog: () => setAdverseReactionTarget(null),
		}),
		[
			activeAlerts,
			activeAllergies,
			activeCategory,
			activeConditions,
			activePlans,
			adverseReactionTarget,
			allergySheetOpen,
			allergySheetPrefill,
			allergyStatusTarget,
			archivedAllergies,
			archivedPlans,
			capabilities,
			categoryOptions,
			clampedHistoryPage,
			conditionSheetOpen,
			conditionSheetPrefill,
			conditionStatusTarget,
			deactivateAlertTarget,
			deactivatedAlerts,
			filteredHistory.length,
			hasCriticalAllergy,
			hasSevereCondition,
			historySearch,
			medicalAlertSheetOpen,
			openAdverseReactionDialog,
			openAllergySheet,
			openAllergyStatusDialog,
			openConditionSheet,
			openConditionStatusDialog,
			openDeactivateAlertDialog,
			openFulfillPlanSheet,
			openMedicalAlertSheet,
			openOffPlanVaccineSheet,
			openSkipPlanDialog,
			openVaccinePlanSheet,
			paginatedHistory,
			referenceDate,
			resolvedConditions,
			setActiveCategory,
			setAllergySheetOpen,
			setConditionSheetOpen,
			setHistorySearch,
			setSourceFilter,
			setVaccinationSheetOpen,
			skipPlanTarget,
			sourceFilter,
			totalHistoryPages,
			vaccinationSheetState,
			vaccinePlanSheetOpen,
			visibleDueCount,
			visibleOverdueCount,
		],
	);

	return (
		<EncounterTabSafetyContext.Provider value={value}>
			{children}
		</EncounterTabSafetyContext.Provider>
	);
}

export function useEncounterTabSafetyContext() {
	const context = useContext(EncounterTabSafetyContext);
	if (!context) {
		throw new Error(
			"useEncounterTabSafetyContext must be used inside EncounterTabSafetyProvider",
		);
	}
	return context;
}
