import { useQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useState,
} from "react";
import { listServiceCatalogsQuery } from "#/client/caches/core/queries/list-service-catalogs.query";
import { listServicePricesQuery } from "#/client/caches/core/queries/list-service-prices.query";
import { getEmployeeRosterQuery } from "#/client/caches/employees/queries/get-employee-roster.query";
import { getEncounterEstimatesQuery } from "#/client/caches/estimates/queries/get-encounter-estimates.query";
import { listPharmacyProductsQuery } from "#/client/caches/pharmacy/queries/list-pharmacy-products.query";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import type {
	EncounterTabSurgeryCapabilities,
	EstimatePickableItemOption,
	SurgeryServiceOption,
} from "#/client/features/encounters/helpers/encounter-tab-surgery.helper";
import {
	buildEstimatePickableItemOptions,
	buildSurgeryServiceOptions,
	filterSurgeryRecords,
	resolveEncounterTabSurgeryCapabilities,
} from "#/client/features/encounters/helpers/encounter-tab-surgery.helper";
import type { SurgeryRecordsFilter } from "#/client/features/encounters/models/encounters-surgery-forms.model";
import type { AppFormSelectOption } from "#/client/shared/components/app-form";
import type {
	EncounterAnesthesiaMonitoringLogDto,
	EncounterSurgeryRecordDto,
	EncounterTreatmentConsentDto,
} from "#/shared/schemas/encounters/encounter-responses.schema";
import type { CostEstimateRecordDto } from "#/shared/schemas/estimates/estimate-responses.schema";

export interface ConsentEvidencePreviewTarget {
	readonly consentNumber: string;
	readonly fileName: string;
	readonly mimeType: "application/pdf" | "image/jpeg" | "image/png";
	readonly fileUrl: string;
	readonly signedByName: string;
	readonly signedAt: string;
}

export interface ConsentSheetTargetState {
	readonly mode: "create" | "edit";
	readonly consent?: EncounterTreatmentConsentDto;
	readonly defaultEstimateId?: number | null;
}

export interface SurgerySheetTargetState {
	readonly mode: "create" | "edit";
	readonly surgery?: EncounterSurgeryRecordDto;
}

export interface EncounterTabSurgeryContextValue {
	readonly capabilities: EncounterTabSurgeryCapabilities;
	readonly estimates: readonly CostEstimateRecordDto[];
	readonly treatmentConsents: readonly EncounterTreatmentConsentDto[];
	readonly surgeryRecords: readonly EncounterSurgeryRecordDto[];
	readonly filteredSurgeries: readonly EncounterSurgeryRecordDto[];
	readonly surgeryFilter: SurgeryRecordsFilter;
	readonly setSurgeryFilter: (next: SurgeryRecordsFilter) => void;
	readonly surgicalServiceOptions: readonly SurgeryServiceOption[];
	readonly estimatePickableOptions: readonly EstimatePickableItemOption[];
	readonly vetSelectOptions: readonly AppFormSelectOption[];
	readonly assistantSelectOptions: readonly AppFormSelectOption[];
	readonly latestAnesthesiaLog: EncounterAnesthesiaMonitoringLogDto | null;
	readonly estimateSheetOpen: boolean;
	readonly openEstimateSheet: () => void;
	readonly closeEstimateSheet: () => void;
	readonly consentSheetTarget: ConsentSheetTargetState | null;
	readonly openCreateConsentSheet: (defaultEstimateId?: number | null) => void;
	readonly openEditConsentSheet: (
		consent: EncounterTreatmentConsentDto,
	) => void;
	readonly closeConsentSheet: () => void;
	readonly evidencePreviewTarget: ConsentEvidencePreviewTarget | null;
	readonly openEvidencePreview: (target: ConsentEvidencePreviewTarget) => void;
	readonly closeEvidencePreview: () => void;
	readonly surgerySheetTarget: SurgerySheetTargetState | null;
	readonly openStartSurgerySheet: () => void;
	readonly openEditSurgerySheet: (surgery: EncounterSurgeryRecordDto) => void;
	readonly closeSurgerySheet: () => void;
	readonly anesthesiaTargetSurgery: EncounterSurgeryRecordDto | null;
	readonly openAnesthesiaLogSheet: (surgery: EncounterSurgeryRecordDto) => void;
	readonly closeAnesthesiaLogSheet: () => void;
	readonly dischargeTargetSurgery: EncounterSurgeryRecordDto | null;
	readonly openDischargeDialog: (surgery: EncounterSurgeryRecordDto) => void;
	readonly closeDischargeDialog: () => void;
	readonly referralTargetSurgery: EncounterSurgeryRecordDto | null;
	readonly openReferralDialog: (surgery: EncounterSurgeryRecordDto) => void;
	readonly closeReferralDialog: () => void;
	readonly cancelTargetSurgery: EncounterSurgeryRecordDto | null;
	readonly openCancelDialog: (surgery: EncounterSurgeryRecordDto) => void;
	readonly closeCancelDialog: () => void;
}

const EncounterTabSurgeryContext =
	createContext<EncounterTabSurgeryContextValue | null>(null);

export interface EncounterTabSurgeryProviderProps {
	readonly children: ReactNode;
}

export function EncounterTabSurgeryProvider({
	children,
}: EncounterTabSurgeryProviderProps) {
	const { merged, permissions } = useEncounterDetailContext();
	const { encounter, treatmentConsents, surgeryRecords } = merged.detail;
	const allergyRecords = merged.allergyRecords;

	const estimatesQuery = useQuery(
		getEncounterEstimatesQuery(encounter.encounterId),
	);
	const catalogsQuery = useQuery(listServiceCatalogsQuery());
	const pricesQuery = useQuery(listServicePricesQuery());
	const productsQuery = useQuery(listPharmacyProductsQuery());
	const rosterQuery = useQuery(getEmployeeRosterQuery());

	const capabilities = useMemo(
		() =>
			resolveEncounterTabSurgeryCapabilities({
				encounter,
				petStatus: allergyRecords?.petStatus ?? null,
				permissions,
			}),
		[allergyRecords?.petStatus, encounter, permissions],
	);

	const estimates = useMemo(
		() => estimatesQuery.data?.estimates ?? [],
		[estimatesQuery.data],
	);

	const [surgeryFilter, setSurgeryFilter] =
		useState<SurgeryRecordsFilter>("ALL");

	const filteredSurgeries = useMemo(
		() => filterSurgeryRecords(surgeryRecords, surgeryFilter),
		[surgeryFilter, surgeryRecords],
	);

	const surgicalServiceOptions = useMemo(
		() =>
			buildSurgeryServiceOptions({
				catalogs: catalogsQuery.data ?? [],
				prices: pricesQuery.data ?? [],
			}),
		[catalogsQuery.data, pricesQuery.data],
	);

	const estimatePickableOptions = useMemo(
		() =>
			buildEstimatePickableItemOptions({
				catalogs: catalogsQuery.data ?? [],
				prices: pricesQuery.data ?? [],
				products: productsQuery.data ?? [],
			}),
		[catalogsQuery.data, pricesQuery.data, productsQuery.data],
	);

	const vetSelectOptions = useMemo<readonly AppFormSelectOption[]>(() => {
		const activeVets = (rosterQuery.data?.employees ?? [])
			.filter(
				(emp) =>
					emp.status === "ACTIVE" &&
					(emp.role === "CLINIC_OWNER" || emp.role === "VETERINARIAN"),
			)
			.map((emp) => ({
				value: String(emp.employeeId),
				label: emp.fullName,
			}));
		if (activeVets.length > 0) return activeVets;
		return merged.detail.availableVets.map((vet) => ({
			value: String(vet.veterinarianId),
			label: vet.fullName,
		}));
	}, [merged.detail.availableVets, rosterQuery.data?.employees]);

	const assistantSelectOptions = useMemo<readonly AppFormSelectOption[]>(() => {
		const activeStaff = (rosterQuery.data?.employees ?? [])
			.filter(
				(emp) =>
					emp.status === "ACTIVE" &&
					(emp.role === "VET_ASSISTANT" ||
						emp.role === "VETERINARIAN" ||
						emp.role === "CLINIC_OWNER"),
			)
			.sort((a, b) => {
				if (a.role === "VET_ASSISTANT" && b.role !== "VET_ASSISTANT") return -1;
				if (a.role !== "VET_ASSISTANT" && b.role === "VET_ASSISTANT") return 1;
				return a.employeeId - b.employeeId;
			})
			.map((emp) => ({
				value: String(emp.employeeId),
				label: `${emp.fullName} · ${emp.roleLabel}`,
			}));
		return [{ value: "NONE", label: "ไม่ระบุผู้ช่วยผ่าตัด" }, ...activeStaff];
	}, [rosterQuery.data?.employees]);

	const latestAnesthesiaLog = useMemo(() => {
		const allLogs = surgeryRecords.flatMap((record) => record.monitoringLogs);
		if (allLogs.length === 0) return null;
		return (
			[...allLogs].sort((a, b) =>
				b.recordedAt.localeCompare(a.recordedAt),
			)[0] ?? null
		);
	}, [surgeryRecords]);

	const [estimateSheetOpen, setEstimateSheetOpen] = useState(false);
	const [consentSheetTarget, setConsentSheetTarget] =
		useState<ConsentSheetTargetState | null>(null);
	const [evidencePreviewTarget, setEvidencePreviewTarget] =
		useState<ConsentEvidencePreviewTarget | null>(null);
	const [surgerySheetTarget, setSurgerySheetTarget] =
		useState<SurgerySheetTargetState | null>(null);
	const [anesthesiaTargetSurgeryId, setAnesthesiaTargetSurgeryId] = useState<
		number | null
	>(null);
	const [dischargeTargetSurgeryId, setDischargeTargetSurgeryId] = useState<
		number | null
	>(null);
	const [referralTargetSurgeryId, setReferralTargetSurgeryId] = useState<
		number | null
	>(null);
	const [cancelTargetSurgeryId, setCancelTargetSurgeryId] = useState<
		number | null
	>(null);

	const clearAllOverlays = useCallback(() => {
		setEstimateSheetOpen(false);
		setConsentSheetTarget(null);
		setEvidencePreviewTarget(null);
		setSurgerySheetTarget(null);
		setAnesthesiaTargetSurgeryId(null);
		setDischargeTargetSurgeryId(null);
		setReferralTargetSurgeryId(null);
		setCancelTargetSurgeryId(null);
	}, []);

	const openEstimateSheet = useCallback(() => {
		clearAllOverlays();
		setEstimateSheetOpen(true);
	}, [clearAllOverlays]);

	const closeEstimateSheet = useCallback(() => {
		setEstimateSheetOpen(false);
	}, []);

	const openCreateConsentSheet = useCallback(
		(defaultEstimateId?: number | null) => {
			clearAllOverlays();
			setConsentSheetTarget({
				mode: "create",
				defaultEstimateId: defaultEstimateId ?? null,
			});
		},
		[clearAllOverlays],
	);

	const openEditConsentSheet = useCallback(
		(consent: EncounterTreatmentConsentDto) => {
			clearAllOverlays();
			setConsentSheetTarget({
				mode: "edit",
				consent,
				defaultEstimateId: consent.costEstimateId,
			});
		},
		[clearAllOverlays],
	);

	const closeConsentSheet = useCallback(() => {
		setConsentSheetTarget(null);
	}, []);

	const openEvidencePreview = useCallback(
		(target: ConsentEvidencePreviewTarget) => {
			clearAllOverlays();
			setEvidencePreviewTarget(target);
		},
		[clearAllOverlays],
	);

	const closeEvidencePreview = useCallback(() => {
		setEvidencePreviewTarget(null);
	}, []);

	const openStartSurgerySheet = useCallback(() => {
		clearAllOverlays();
		setSurgerySheetTarget({ mode: "create" });
	}, [clearAllOverlays]);

	const openEditSurgerySheet = useCallback(
		(surgery: EncounterSurgeryRecordDto) => {
			clearAllOverlays();
			setSurgerySheetTarget({ mode: "edit", surgery });
		},
		[clearAllOverlays],
	);

	const closeSurgerySheet = useCallback(() => {
		setSurgerySheetTarget(null);
	}, []);

	const openAnesthesiaLogSheet = useCallback(
		(surgery: EncounterSurgeryRecordDto) => {
			clearAllOverlays();
			setAnesthesiaTargetSurgeryId(surgery.surgeryRecordId);
		},
		[clearAllOverlays],
	);

	const closeAnesthesiaLogSheet = useCallback(() => {
		setAnesthesiaTargetSurgeryId(null);
	}, []);

	const openDischargeDialog = useCallback(
		(surgery: EncounterSurgeryRecordDto) => {
			clearAllOverlays();
			setDischargeTargetSurgeryId(surgery.surgeryRecordId);
		},
		[clearAllOverlays],
	);

	const closeDischargeDialog = useCallback(() => {
		setDischargeTargetSurgeryId(null);
	}, []);

	const openReferralDialog = useCallback(
		(surgery: EncounterSurgeryRecordDto) => {
			clearAllOverlays();
			setReferralTargetSurgeryId(surgery.surgeryRecordId);
		},
		[clearAllOverlays],
	);

	const closeReferralDialog = useCallback(() => {
		setReferralTargetSurgeryId(null);
	}, []);

	const openCancelDialog = useCallback(
		(surgery: EncounterSurgeryRecordDto) => {
			clearAllOverlays();
			setCancelTargetSurgeryId(surgery.surgeryRecordId);
		},
		[clearAllOverlays],
	);

	const closeCancelDialog = useCallback(() => {
		setCancelTargetSurgeryId(null);
	}, []);

	const anesthesiaTargetSurgery = useMemo(
		() =>
			anesthesiaTargetSurgeryId !== null
				? (surgeryRecords.find(
						(item) => item.surgeryRecordId === anesthesiaTargetSurgeryId,
					) ?? null)
				: null,
		[anesthesiaTargetSurgeryId, surgeryRecords],
	);

	const dischargeTargetSurgery = useMemo(
		() =>
			dischargeTargetSurgeryId !== null
				? (surgeryRecords.find(
						(item) => item.surgeryRecordId === dischargeTargetSurgeryId,
					) ?? null)
				: null,
		[dischargeTargetSurgeryId, surgeryRecords],
	);

	const referralTargetSurgery = useMemo(
		() =>
			referralTargetSurgeryId !== null
				? (surgeryRecords.find(
						(item) => item.surgeryRecordId === referralTargetSurgeryId,
					) ?? null)
				: null,
		[referralTargetSurgeryId, surgeryRecords],
	);

	const cancelTargetSurgery = useMemo(
		() =>
			cancelTargetSurgeryId !== null
				? (surgeryRecords.find(
						(item) => item.surgeryRecordId === cancelTargetSurgeryId,
					) ?? null)
				: null,
		[cancelTargetSurgeryId, surgeryRecords],
	);

	const value = useMemo<EncounterTabSurgeryContextValue>(
		() => ({
			capabilities,
			estimates,
			treatmentConsents,
			surgeryRecords,
			filteredSurgeries,
			surgeryFilter,
			setSurgeryFilter,
			surgicalServiceOptions,
			estimatePickableOptions,
			vetSelectOptions,
			assistantSelectOptions,
			latestAnesthesiaLog,
			estimateSheetOpen,
			openEstimateSheet,
			closeEstimateSheet,
			consentSheetTarget,
			openCreateConsentSheet,
			openEditConsentSheet,
			closeConsentSheet,
			evidencePreviewTarget,
			openEvidencePreview,
			closeEvidencePreview,
			surgerySheetTarget,
			openStartSurgerySheet,
			openEditSurgerySheet,
			closeSurgerySheet,
			anesthesiaTargetSurgery,
			openAnesthesiaLogSheet,
			closeAnesthesiaLogSheet,
			dischargeTargetSurgery,
			openDischargeDialog,
			closeDischargeDialog,
			referralTargetSurgery,
			openReferralDialog,
			closeReferralDialog,
			cancelTargetSurgery,
			openCancelDialog,
			closeCancelDialog,
		}),
		[
			anesthesiaTargetSurgery,
			assistantSelectOptions,
			cancelTargetSurgery,
			capabilities,
			closeAnesthesiaLogSheet,
			closeCancelDialog,
			closeConsentSheet,
			closeDischargeDialog,
			closeEstimateSheet,
			closeEvidencePreview,
			closeReferralDialog,
			closeSurgerySheet,
			consentSheetTarget,
			dischargeTargetSurgery,
			estimatePickableOptions,
			estimateSheetOpen,
			estimates,
			evidencePreviewTarget,
			filteredSurgeries,
			latestAnesthesiaLog,
			openAnesthesiaLogSheet,
			openCancelDialog,
			openCreateConsentSheet,
			openDischargeDialog,
			openEditConsentSheet,
			openEditSurgerySheet,
			openEstimateSheet,
			openEvidencePreview,
			openReferralDialog,
			openStartSurgerySheet,
			referralTargetSurgery,
			surgeryFilter,
			surgeryRecords,
			surgerySheetTarget,
			surgicalServiceOptions,
			treatmentConsents,
			vetSelectOptions,
		],
	);

	return (
		<EncounterTabSurgeryContext.Provider value={value}>
			{children}
		</EncounterTabSurgeryContext.Provider>
	);
}

export function useEncounterTabSurgeryContext(): EncounterTabSurgeryContextValue {
	const context = useContext(EncounterTabSurgeryContext);
	if (!context) {
		throw new Error(
			"useEncounterTabSurgeryContext must be used inside <EncounterTabSurgeryProvider>",
		);
	}
	return context;
}
