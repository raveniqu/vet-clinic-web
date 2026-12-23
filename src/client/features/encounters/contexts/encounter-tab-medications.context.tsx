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
import { listPharmacyProductsQuery } from "#/client/caches/pharmacy/queries/list-pharmacy-products.query";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import type {
	ClinicServiceCatalogOption,
	EncounterTabMedicationsCapabilities,
	PharmacyMedicationOption,
	UnifiedClinicServiceChargeRow,
} from "#/client/features/encounters/helpers/encounter-tab-medications.helper";
import {
	buildClinicServiceCatalogOptions,
	buildPharmacyMedicationOptions,
	mergeClinicAndVaccineServiceCharges,
	resolveEncounterTabMedicationsCapabilities,
} from "#/client/features/encounters/helpers/encounter-tab-medications.helper";
import type { PrescriptionStatusFilter } from "#/client/features/encounters/models/encounters-medications-forms.model";
import type {
	EncounterInClinicMedicationDto,
	EncounterLinkedServiceChargeDto,
	EncounterPrescriptionDto,
	EncounterPrescriptionItemDto,
} from "#/shared/schemas/encounters/encounter-responses.schema";

export type CancelPrescriptionDialogTarget =
	| {
			readonly kind: "PRESCRIPTION";
			readonly prescription: EncounterPrescriptionDto;
	  }
	| {
			readonly kind: "PRESCRIPTION_ITEM";
			readonly prescription: EncounterPrescriptionDto;
			readonly item: EncounterPrescriptionItemDto;
	  };

export type RemoveInClinicChargeTarget =
	| {
			readonly kind: "SERVICE_CHARGE";
			readonly charge: EncounterLinkedServiceChargeDto;
	  }
	| {
			readonly kind: "IN_CLINIC_MEDICATION";
			readonly medication: EncounterInClinicMedicationDto;
	  };

export interface EncounterTabMedicationsSummaryMetrics {
	readonly serviceAndInClinicCount: number;
	readonly serviceCount: number;
	readonly inClinicMedicationCount: number;
	readonly totalPrescriptionCount: number;
	readonly pendingPrescriptionCount: number;
	readonly estimatedRoomBillableTotal: number;
}

export interface EncounterTabMedicationsContextValue {
	readonly capabilities: EncounterTabMedicationsCapabilities;
	readonly clinicServiceOptions: readonly ClinicServiceCatalogOption[];
	readonly inClinicProductOptions: readonly PharmacyMedicationOption[];
	readonly prescriptionProductOptions: readonly PharmacyMedicationOption[];
	readonly productById: ReadonlyMap<number, PharmacyMedicationOption>;
	readonly unifiedServiceCharges: readonly UnifiedClinicServiceChargeRow[];
	readonly inClinicMedications: readonly EncounterInClinicMedicationDto[];
	readonly prescriptions: readonly EncounterPrescriptionDto[];
	readonly filteredPrescriptions: readonly EncounterPrescriptionDto[];
	readonly prescriptionFilter: PrescriptionStatusFilter;
	readonly setPrescriptionFilter: (next: PrescriptionStatusFilter) => void;
	readonly summaryMetrics: EncounterTabMedicationsSummaryMetrics;
	readonly serviceSheetOpen: boolean;
	readonly openServiceSheet: () => void;
	readonly setServiceSheetOpen: (open: boolean) => void;
	readonly inClinicMedSheetOpen: boolean;
	readonly openInClinicMedSheet: () => void;
	readonly setInClinicMedSheetOpen: (open: boolean) => void;
	readonly prescriptionSheetOpen: boolean;
	readonly openPrescriptionSheet: () => void;
	readonly setPrescriptionSheetOpen: (open: boolean) => void;
	readonly cancelTarget: CancelPrescriptionDialogTarget | null;
	readonly openCancelPrescriptionDialog: (
		target: CancelPrescriptionDialogTarget,
	) => void;
	readonly closeCancelPrescriptionDialog: () => void;
	readonly removeTarget: RemoveInClinicChargeTarget | null;
	readonly openRemoveChargeDialog: (target: RemoveInClinicChargeTarget) => void;
	readonly closeRemoveChargeDialog: () => void;
}

const EncounterTabMedicationsContext =
	createContext<EncounterTabMedicationsContextValue | null>(null);

export interface EncounterTabMedicationsProviderProps {
	readonly children: ReactNode;
}

export function EncounterTabMedicationsProvider({
	children,
}: EncounterTabMedicationsProviderProps) {
	const { merged, permissions } = useEncounterDetailContext();
	const {
		encounter,
		clinicServiceCharges,
		vaccineServiceCharges,
		inClinicMedications,
		prescriptions,
	} = merged.detail;
	const allergyRecords = merged.allergyRecords;

	const catalogsQuery = useQuery(listServiceCatalogsQuery());
	const pricesQuery = useQuery(listServicePricesQuery());
	const productsQuery = useQuery(
		listPharmacyProductsQuery({ status: "ACTIVE" }),
	);

	const capabilities = useMemo(
		() =>
			resolveEncounterTabMedicationsCapabilities({
				encounter,
				petStatus: allergyRecords?.petStatus ?? null,
				permissions,
			}),
		[allergyRecords?.petStatus, encounter, permissions],
	);

	const clinicServiceOptions = useMemo(
		() =>
			buildClinicServiceCatalogOptions({
				catalogs: catalogsQuery.data ?? [],
				prices: pricesQuery.data ?? [],
			}),
		[catalogsQuery.data, pricesQuery.data],
	);

	const inClinicProductOptions = useMemo(
		() =>
			buildPharmacyMedicationOptions({
				products: productsQuery.data ?? [],
				mode: "IN_CLINIC",
			}),
		[productsQuery.data],
	);

	const prescriptionProductOptions = useMemo(
		() =>
			buildPharmacyMedicationOptions({
				products: productsQuery.data ?? [],
				mode: "PRESCRIPTION",
			}),
		[productsQuery.data],
	);

	const productById = useMemo(() => {
		const map = new Map<number, PharmacyMedicationOption>();
		for (const option of inClinicProductOptions) {
			map.set(option.productId, option);
		}
		for (const option of prescriptionProductOptions) {
			if (!map.has(option.productId)) {
				map.set(option.productId, option);
			}
		}
		return map;
	}, [inClinicProductOptions, prescriptionProductOptions]);

	const unifiedServiceCharges = useMemo(
		() =>
			mergeClinicAndVaccineServiceCharges({
				clinicServiceCharges,
				vaccineServiceCharges,
			}),
		[clinicServiceCharges, vaccineServiceCharges],
	);

	const activeInClinicMedications = useMemo(
		() => inClinicMedications.filter((item) => item.syncStatus !== "CANCELLED"),
		[inClinicMedications],
	);

	const [prescriptionFilter, setPrescriptionFilter] =
		useState<PrescriptionStatusFilter>("ALL");

	const filteredPrescriptions = useMemo(() => {
		if (prescriptionFilter === "PENDING") {
			return prescriptions.filter(
				(rx) =>
					rx.prescriptionStatus === "PENDING_DISPENSE" ||
					rx.prescriptionStatus === "PARTIALLY_DISPENSED",
			);
		}
		if (prescriptionFilter === "ARCHIVE") {
			return prescriptions.filter(
				(rx) =>
					rx.prescriptionStatus === "DISPENSED" ||
					rx.prescriptionStatus === "CANCELLED",
			);
		}
		return prescriptions;
	}, [prescriptionFilter, prescriptions]);

	const summaryMetrics = useMemo<EncounterTabMedicationsSummaryMetrics>(() => {
		const serviceBillableTotal = unifiedServiceCharges.reduce(
			(sum, row) => (row.charge.isBillable ? sum + row.charge.lineTotal : sum),
			0,
		);
		const inClinicBillableTotal = activeInClinicMedications.reduce(
			(sum, item) => (item.isBillable ? sum + item.lineTotal : sum),
			0,
		);
		const pendingPrescriptionCount = prescriptions.filter(
			(rx) =>
				rx.prescriptionStatus === "PENDING_DISPENSE" ||
				rx.prescriptionStatus === "PARTIALLY_DISPENSED",
		).length;

		return {
			serviceAndInClinicCount:
				unifiedServiceCharges.length + activeInClinicMedications.length,
			serviceCount: unifiedServiceCharges.length,
			inClinicMedicationCount: activeInClinicMedications.length,
			totalPrescriptionCount: prescriptions.length,
			pendingPrescriptionCount,
			estimatedRoomBillableTotal:
				Math.round((serviceBillableTotal + inClinicBillableTotal) * 100) / 100,
		};
	}, [activeInClinicMedications, prescriptions, unifiedServiceCharges]);

	const [serviceSheetOpen, setServiceSheetOpenState] = useState(false);
	const [inClinicMedSheetOpen, setInClinicMedSheetOpenState] = useState(false);
	const [prescriptionSheetOpen, setPrescriptionSheetOpenState] =
		useState(false);
	const [cancelTarget, setCancelTarget] =
		useState<CancelPrescriptionDialogTarget | null>(null);
	const [removeTarget, setRemoveTarget] =
		useState<RemoveInClinicChargeTarget | null>(null);

	const closeAllOverlays = useCallback(() => {
		setServiceSheetOpenState(false);
		setInClinicMedSheetOpenState(false);
		setPrescriptionSheetOpenState(false);
		setCancelTarget(null);
		setRemoveTarget(null);
	}, []);

	const openServiceSheet = useCallback(() => {
		closeAllOverlays();
		setServiceSheetOpenState(true);
	}, [closeAllOverlays]);

	const setServiceSheetOpen = useCallback((open: boolean) => {
		setServiceSheetOpenState(open);
	}, []);

	const openInClinicMedSheet = useCallback(() => {
		closeAllOverlays();
		setInClinicMedSheetOpenState(true);
	}, [closeAllOverlays]);

	const setInClinicMedSheetOpen = useCallback((open: boolean) => {
		setInClinicMedSheetOpenState(open);
	}, []);

	const openPrescriptionSheet = useCallback(() => {
		closeAllOverlays();
		setPrescriptionSheetOpenState(true);
	}, [closeAllOverlays]);

	const setPrescriptionSheetOpen = useCallback((open: boolean) => {
		setPrescriptionSheetOpenState(open);
	}, []);

	const openCancelPrescriptionDialog = useCallback(
		(target: CancelPrescriptionDialogTarget) => {
			closeAllOverlays();
			setCancelTarget(target);
		},
		[closeAllOverlays],
	);

	const closeCancelPrescriptionDialog = useCallback(() => {
		setCancelTarget(null);
	}, []);

	const openRemoveChargeDialog = useCallback(
		(target: RemoveInClinicChargeTarget) => {
			closeAllOverlays();
			setRemoveTarget(target);
		},
		[closeAllOverlays],
	);

	const closeRemoveChargeDialog = useCallback(() => {
		setRemoveTarget(null);
	}, []);

	const value = useMemo<EncounterTabMedicationsContextValue>(
		() => ({
			capabilities,
			clinicServiceOptions,
			inClinicProductOptions,
			prescriptionProductOptions,
			productById,
			unifiedServiceCharges,
			inClinicMedications: activeInClinicMedications,
			prescriptions,
			filteredPrescriptions,
			prescriptionFilter,
			setPrescriptionFilter,
			summaryMetrics,
			serviceSheetOpen,
			openServiceSheet,
			setServiceSheetOpen,
			inClinicMedSheetOpen,
			openInClinicMedSheet,
			setInClinicMedSheetOpen,
			prescriptionSheetOpen,
			openPrescriptionSheet,
			setPrescriptionSheetOpen,
			cancelTarget,
			openCancelPrescriptionDialog,
			closeCancelPrescriptionDialog,
			removeTarget,
			openRemoveChargeDialog,
			closeRemoveChargeDialog,
		}),
		[
			activeInClinicMedications,
			cancelTarget,
			capabilities,
			clinicServiceOptions,
			closeCancelPrescriptionDialog,
			closeRemoveChargeDialog,
			filteredPrescriptions,
			inClinicMedSheetOpen,
			inClinicProductOptions,
			openCancelPrescriptionDialog,
			openInClinicMedSheet,
			openPrescriptionSheet,
			openRemoveChargeDialog,
			openServiceSheet,
			prescriptionFilter,
			prescriptionProductOptions,
			prescriptionSheetOpen,
			prescriptions,
			productById,
			removeTarget,
			serviceSheetOpen,
			setInClinicMedSheetOpen,
			setPrescriptionSheetOpen,
			setServiceSheetOpen,
			summaryMetrics,
			unifiedServiceCharges,
		],
	);

	return (
		<EncounterTabMedicationsContext.Provider value={value}>
			{children}
		</EncounterTabMedicationsContext.Provider>
	);
}

export function useEncounterTabMedicationsContext(): EncounterTabMedicationsContextValue {
	const value = useContext(EncounterTabMedicationsContext);
	if (!value) {
		throw new Error(
			"useEncounterTabMedicationsContext must be used inside EncounterTabMedicationsProvider",
		);
	}
	return value;
}
