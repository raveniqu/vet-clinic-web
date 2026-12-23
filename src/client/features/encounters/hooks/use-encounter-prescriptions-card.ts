import { useMemo } from "react";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabMedicationsContext } from "#/client/features/encounters/contexts/encounter-tab-medications.context";
import type { MedicationSafetyWarningItem } from "#/client/features/encounters/helpers/encounter-tab-medications.helper";
import { evaluateMedicationSafetyWarnings } from "#/client/features/encounters/helpers/encounter-tab-medications.helper";
import type { PrescriptionStatusFilter } from "#/client/features/encounters/models/encounters-medications-forms.model";

export function useEncounterPrescriptionsCard() {
	const { merged, highlightId } = useEncounterDetailContext();
	const {
		capabilities,
		productById,
		prescriptions,
		filteredPrescriptions,
		prescriptionFilter,
		setPrescriptionFilter,
		openPrescriptionSheet,
		openCancelPrescriptionDialog,
	} = useEncounterTabMedicationsContext();

	const allergies = merged.allergyRecords?.allergies ?? [];
	const chronicConditions = merged.allergyRecords?.chronicConditions ?? [];
	const medicalAlerts = merged.allergyRecords?.medicalAlerts ?? [];

	const safetyWarningsByItemId = useMemo(() => {
		const map = new Map<number, readonly MedicationSafetyWarningItem[]>();
		for (const rx of filteredPrescriptions) {
			for (const item of rx.items) {
				const product = productById.get(item.productId) ?? null;
				if (!product) continue;
				const evaluation = evaluateMedicationSafetyWarnings({
					product,
					qtyRequested:
						item.itemStatus === "CANCELLED" ? null : item.orderedQty,
					allergies,
					chronicConditions,
					medicalAlerts,
				});
				const combined = [
					...evaluation.clinicalAlerts,
					...(item.itemStatus === "PENDING" ? evaluation.stockWarnings : []),
				];
				if (combined.length > 0) {
					map.set(item.prescriptionItemId, combined);
				}
			}
		}
		return map;
	}, [
		allergies,
		chronicConditions,
		filteredPrescriptions,
		medicalAlerts,
		productById,
	]);

	const filterOptions = useMemo<
		readonly { value: PrescriptionStatusFilter; label: string }[]
	>(() => {
		const pendingCount = prescriptions.filter(
			(rx) =>
				rx.prescriptionStatus === "PENDING_DISPENSE" ||
				rx.prescriptionStatus === "PARTIALLY_DISPENSED",
		).length;
		const archiveCount = prescriptions.length - pendingCount;
		return [
			{ value: "ALL", label: `ทั้งหมด (${prescriptions.length})` },
			{ value: "PENDING", label: `รอจัดจ่าย (${pendingCount})` },
			{ value: "ARCHIVE", label: `จ่ายครบ / ยกเลิก (${archiveCount})` },
		];
	}, [prescriptions]);

	return {
		prescriptionsCount: prescriptions.length,
		filteredPrescriptions,
		prescriptionFilter,
		setPrescriptionFilter,
		filterOptions,
		highlightId,
		productById,
		safetyWarningsByItemId,
		canManageOrders: capabilities.canManageOrders,
		canNavigatePharmacyQueue: capabilities.canNavigatePharmacyQueue,
		openPrescriptionSheet,
		openCancelPrescriptionDialog,
	};
}
