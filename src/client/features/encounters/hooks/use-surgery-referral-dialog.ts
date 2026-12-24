import { useEffect, useId, useState } from "react";
import { useTransitionSurgeryStatusMutation } from "#/client/caches/encounters/mutates/transition-surgery-status.mutate";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabSurgeryContext } from "#/client/features/encounters/contexts/encounter-tab-surgery.context";
import { resolveEncounterSafetyActor } from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import { buildReferralSummaryPrefill } from "#/client/features/encounters/helpers/encounter-tab-surgery.helper";
import type { SurgeryReferralDialogFormValues } from "#/client/features/encounters/models/encounters-surgery-forms.model";
import { surgeryReferralDialogFormSchema } from "#/client/features/encounters/models/encounters-surgery-forms.model";
import { useAppForm } from "#/client/shared/components/app-form";

export function useSurgeryReferralDialog() {
	const formId = useId();
	const { merged, permissions, currentStaff } = useEncounterDetailContext();
	const { referralTargetSurgery, closeReferralDialog } =
		useEncounterTabSurgeryContext();
	const mutation = useTransitionSurgeryStatusMutation();
	const [submitError, setSubmitError] = useState<string | null>(null);

	const { encounter, vitalSigns, inClinicMedications } = merged.detail;
	const actor = resolveEncounterSafetyActor({
		currentStaff,
		permissions,
		fallbackVetId: encounter.veterinarianId,
	});

	const form = useAppForm({
		defaultValues: {
			referralHospitalName: "",
			referralReason: "",
			referralClinicalSummary: "",
		} as SurgeryReferralDialogFormValues,
		validators: {
			onSubmit: surgeryReferralDialogFormSchema,
		},
		onSubmit: async ({ value }) => {
			if (mutation.isPending || !referralTargetSurgery) return;
			setSubmitError(null);

			try {
				await mutation.mutateAsync({
					payload: {
						encounterId: encounter.encounterId,
						actorStaffId: actor.actorStaffId,
						actorRole: actor.actorRole,
						surgeryRecordId: referralTargetSurgery.surgeryRecordId,
						targetStatus: "REFERRED",
						referralHospitalName: value.referralHospitalName.trim(),
						referralReason: value.referralReason.trim(),
						referralClinicalSummary:
							value.referralClinicalSummary.trim() || null,
						shouldUpdatePetNeutered: false,
						shouldCreateSutureRemovalFollowUp: false,
					},
				});
				closeReferralDialog();
			} catch (error) {
				setSubmitError(
					error instanceof Error
						? error.message
						: "ไม่สามารถบันทึกการส่งต่อได้ กรุณาลองใหม่",
				);
			}
		},
	});

	useEffect(() => {
		if (!referralTargetSurgery) return;
		setSubmitError(null);
		form.reset({
			referralHospitalName: "โรงพยาบาลสัตว์ 24 ชั่วโมง (แผนกฉุกเฉินและผู้ป่วยใน)",
			referralReason:
				"ต้องการดูแลใกล้ชิดและเฝ้าระวังต่อเนื่องข้ามคืน (คลินิกไม่รองรับสัตว์ค้างคืน)",
			referralClinicalSummary: buildReferralSummaryPrefill({
				encounter,
				surgeryRecord: referralTargetSurgery,
				latestVitalSign: vitalSigns[0] ?? null,
				inClinicMedications,
			}),
		});
	}, [encounter, form, inClinicMedications, referralTargetSurgery, vitalSigns]);

	return {
		open: Boolean(referralTargetSurgery),
		surgery: referralTargetSurgery,
		encounter,
		formId,
		form,
		submitError,
		isPending: mutation.isPending,
		onOpenChange: (nextOpen: boolean) => {
			if (!nextOpen && !mutation.isPending) {
				closeReferralDialog();
			}
		},
	};
}
