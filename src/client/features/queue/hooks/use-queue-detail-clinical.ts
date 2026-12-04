import { useCallback, useMemo } from "react";
import { useQueueDetailContext } from "#/client/features/queue/contexts/queue-detail.context";
import {
	getEncounterStatusMeta,
	getTemperamentMeta,
} from "#/client/features/queue/models/queue.helpers";
import { toast } from "#/client/shared/shadcn/components/ui/toast";

export function useQueueDetailSafetyAlert() {
	const { entry } = useQueueDetailContext();

	return useMemo(() => {
		if (!entry) {
			return {
				shouldRender: false,
				tone: "warning" as const,
				isPendingProfileCompletion: false,
				temperamentCautionLabel: null as string | null,
				allergyAssessmentStatus: "UNASSESSED" as const,
				allergies: [] as readonly string[],
				chronicConditions: [] as readonly string[],
				criticalAlerts: [] as readonly string[],
				needsAllergyAssessmentNotice: false,
			};
		}

		const safety = entry.clinicalSafety;
		const temperamentMeta = entry.petDemographics
			? getTemperamentMeta(entry.petDemographics.temperament)
			: null;

		const hasAllergies =
			safety.allergyAssessmentStatus === "HAS_ALLERGIES" &&
			safety.allergies.length > 0;
		const hasConditions =
			safety.conditionAssessmentStatus === "HAS_CONDITIONS" &&
			safety.chronicConditions.length > 0;
		const hasCriticalAlerts = safety.criticalAlerts.length > 0;
		const hasTemperamentCaution = Boolean(temperamentMeta?.requiresCaution);
		const isPendingProfileCompletion =
			entry.registrationCompleteness === "EMERGENCY_MINIMAL";
		const needsAllergyAssessmentNotice =
			safety.allergyAssessmentStatus === "UNASSESSED";

		const shouldRender =
			hasAllergies ||
			hasConditions ||
			hasCriticalAlerts ||
			hasTemperamentCaution ||
			needsAllergyAssessmentNotice ||
			isPendingProfileCompletion;

		const isDestructiveTone =
			hasAllergies ||
			hasCriticalAlerts ||
			entry.petDemographics?.temperament === "AGGRESSIVE" ||
			entry.petDemographics?.temperament === "NEEDS_MUZZLE";

		return {
			shouldRender,
			tone: isDestructiveTone ? ("destructive" as const) : ("warning" as const),
			isPendingProfileCompletion,
			temperamentCautionLabel: hasTemperamentCaution
				? (temperamentMeta?.label ?? null)
				: null,
			allergyAssessmentStatus: safety.allergyAssessmentStatus,
			allergies: safety.allergies,
			chronicConditions: safety.chronicConditions,
			criticalAlerts: safety.criticalAlerts,
			needsAllergyAssessmentNotice,
		};
	}, [entry]);
}

export function useQueueDetailIntakeCard() {
	const { entry, vetWorkloads, getVetDisplayName } = useQueueDetailContext();

	const assignedVetMeta = useMemo(() => {
		if (!entry) return null;
		if (entry.veterinarianId === null) {
			return {
				isUnassigned: true,
				displayName: "ยังไม่ระบุสัตวแพทย์",
				specialty: "กรุณามอบหมายหมอก่อนส่งเข้าห้องตรวจ",
				workloadLabel: null as string | null,
			};
		}
		const matchedVet = vetWorkloads.find(
			(vet) => vet.veterinarianId === entry.veterinarianId,
		);
		return {
			isUnassigned: false,
			displayName:
				matchedVet?.fullName ?? getVetDisplayName(entry.veterinarianId),
			specialty: matchedVet?.specialty ?? null,
			workloadLabel: matchedVet?.workloadSummary ?? null,
		};
	}, [entry, getVetDisplayName, vetWorkloads]);

	const encounterMeta = useMemo(() => {
		if (!entry) return null;
		if (!entry.linkedEncounter) {
			return {
				hasEncounter: false as const,
				statusHelpText:
					entry.queueStatus === "CANCELLED"
						? "คิวถูกยกเลิกก่อนเข้าห้องตรวจ"
						: "ยังไม่ได้เปิดเวชระเบียน (จะสร้างอัตโนมัติเมื่อส่งเข้าตรวจ)",
			};
		}

		const statusMeta = getEncounterStatusMeta(
			entry.linkedEncounter.encounterStatus,
		);
		return {
			hasEncounter: true as const,
			encounterNumber: entry.linkedEncounter.encounterNumber,
			statusLabel: statusMeta.label,
			statusTone: statusMeta.tone,
			canOpenWorkspace:
				entry.queueStatus === "IN_SERVICE" || entry.queueStatus === "ON_HOLD",
		};
	}, [entry]);

	const handleOpenEncounterMock = useCallback(() => {
		if (!entry) return;
		const encounterNumber = entry.linkedEncounter?.encounterNumber ?? "OPD";
		toast.add({
			title: `พร้อมเปิดเวชระเบียน ${encounterNumber} (${entry.queueNumber})`,
			description: `${entry.petName} — หน้าบันทึกการตรวจรักษา OPD กำลังอยู่ระหว่างพัฒนา`,
			type: "info",
		});
	}, [entry]);

	return {
		hasEntry: entry !== null,
		visitReason: entry?.visitReason ?? "",
		notes: entry?.notes ?? null,
		cancellationReason:
			entry?.queueStatus === "CANCELLED" ? entry.cancellationReason : null,
		assignedVetMeta,
		encounterMeta,
		handleOpenEncounterMock,
	};
}
