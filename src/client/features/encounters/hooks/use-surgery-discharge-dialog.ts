import { useEffect, useId, useState } from "react";
import { useTransitionSurgeryStatusMutation } from "#/client/caches/encounters/mutates/transition-surgery-status.mutate";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabSurgeryContext } from "#/client/features/encounters/contexts/encounter-tab-surgery.context";
import { resolveEncounterSafetyActor } from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import { isSpayOrNeuterProcedure } from "#/client/features/encounters/helpers/encounter-tab-surgery.helper";
import type { SurgeryDischargeDialogFormValues } from "#/client/features/encounters/models/encounters-surgery-forms.model";
import { surgeryDischargeDialogFormSchema } from "#/client/features/encounters/models/encounters-surgery-forms.model";
import { useAppForm } from "#/client/shared/components/app-form";
import { addDaysToIsoDate } from "#/client/shared/helpers/bangkok-time.helper";
import { getTodayBangkokIsoDate } from "#/shared/helpers/bangkok-date.helper";
import type { UpdatePetInput } from "#/shared/schemas/pets/pet-inputs.schema";

export function useSurgeryDischargeDialog() {
	const formId = useId();
	const { merged, permissions, currentStaff } = useEncounterDetailContext();
	const { dischargeTargetSurgery, closeDischargeDialog } =
		useEncounterTabSurgeryContext();
	const mutation = useTransitionSurgeryStatusMutation();

	const [shouldUpdatePetNeutered, setShouldUpdatePetNeutered] = useState(false);
	const [shouldCreateSutureRemoval, setShouldCreateSutureRemoval] =
		useState(true);
	const [submitError, setSubmitError] = useState<string | null>(null);

	const { encounter, patientDemographics } = merged.detail;
	const actor = resolveEncounterSafetyActor({
		currentStaff,
		permissions,
		fallbackVetId: encounter.veterinarianId,
	});

	const isSpayNeuter = dischargeTargetSurgery
		? isSpayOrNeuterProcedure({
				serviceName: dischargeTargetSurgery.serviceNameSnapshot,
				procedureName: dischargeTargetSurgery.procedureName,
				chiefComplaint: encounter.chiefComplaint,
			})
		: false;

	const showNeuteredToggle =
		isSpayNeuter && patientDemographics.reproductiveStatus === "INTACT";

	const form = useAppForm({
		defaultValues: {
			recoverySummary: "",
			homeCareInstructions: "",
			sutureRemovalDate: addDaysToIsoDate(getTodayBangkokIsoDate(), 7),
		} as SurgeryDischargeDialogFormValues,
		validators: {
			onSubmit: surgeryDischargeDialogFormSchema,
		},
		onSubmit: async ({ value }) => {
			if (mutation.isPending || !dischargeTargetSurgery) return;
			setSubmitError(null);

			let realPetUpdatePayload: UpdatePetInput | null = null;
			if (
				showNeuteredToggle &&
				shouldUpdatePetNeutered &&
				merged.petDetail &&
				!merged.isSyntheticPet
			) {
				const pet = merged.petDetail;
				realPetUpdatePayload = {
					petId: pet.petId,
					payload: {
						ownerId: pet.owner.ownerId,
						name: pet.petName,
						speciesId: pet.speciesId,
						breedId: pet.breedId,
						sex: pet.sex,
						reproductiveStatus: "NEUTERED",
						dateOfBirth: pet.dateOfBirth,
						isEstimatedDateOfBirth: pet.isEstimatedDateOfBirth,
						color: pet.color,
						temperament: pet.temperament,
						microchipNumber: pet.microchipNumber,
					},
				};
			}

			try {
				await mutation.mutateAsync({
					payload: {
						encounterId: encounter.encounterId,
						actorStaffId: actor.actorStaffId,
						actorRole: actor.actorRole,
						surgeryRecordId: dischargeTargetSurgery.surgeryRecordId,
						targetStatus: "DISCHARGED_HOME",
						recoverySummary: value.recoverySummary.trim() || null,
						homeCareInstructions: value.homeCareInstructions.trim(),
						shouldUpdatePetNeutered:
							showNeuteredToggle && shouldUpdatePetNeutered,
						shouldCreateSutureRemovalFollowUp: shouldCreateSutureRemoval,
						sutureRemovalDate: shouldCreateSutureRemoval
							? value.sutureRemovalDate.trim() ||
								addDaysToIsoDate(getTodayBangkokIsoDate(), 7)
							: null,
					},
					realPetUpdatePayload,
				});
				closeDischargeDialog();
			} catch (error) {
				setSubmitError(
					error instanceof Error
						? error.message
						: "ไม่สามารถบันทึกการจำหน่ายกลับบ้านได้ กรุณาลองใหม่",
				);
			}
		},
	});

	useEffect(() => {
		if (!dischargeTargetSurgery) return;
		setSubmitError(null);
		const isSpay = isSpayOrNeuterProcedure({
			serviceName: dischargeTargetSurgery.serviceNameSnapshot,
			procedureName: dischargeTargetSurgery.procedureName,
			chiefComplaint: encounter.chiefComplaint,
		});
		setShouldUpdatePetNeutered(
			isSpay && patientDemographics.reproductiveStatus === "INTACT",
		);
		setShouldCreateSutureRemoval(
			isSpay || dischargeTargetSurgery.procedureCategory === "SURGERY",
		);

		form.reset({
			recoverySummary:
				dischargeTargetSurgery.recoverySummary ??
				"สัตว์ฟื้นจากยาสลบดี สัญญาณชีพคงที่ สามารถเดินและกลับบ้านได้ภายในวันเดียว",
			homeCareInstructions:
				dischargeTargetSurgery.homeCareInstructions ??
				"ใส่ปลอกคอกันเลียตลอด 24 ชั่วโมง ระวังไม่ให้แผลโดนน้ำ ป้อนยาให้ครบตามแพทย์สั่ง และพามาตรวจแผลตามนัด",
			sutureRemovalDate: addDaysToIsoDate(getTodayBangkokIsoDate(), 7),
		});
	}, [
		dischargeTargetSurgery,
		encounter.chiefComplaint,
		form,
		patientDemographics.reproductiveStatus,
	]);

	return {
		open: Boolean(dischargeTargetSurgery),
		surgery: dischargeTargetSurgery,
		encounter,
		formId,
		form,
		showNeuteredToggle,
		shouldUpdatePetNeutered,
		setShouldUpdatePetNeutered,
		shouldCreateSutureRemoval,
		setShouldCreateSutureRemoval,
		submitError,
		isPending: mutation.isPending,
		onOpenChange: (nextOpen: boolean) => {
			if (!nextOpen && !mutation.isPending) {
				closeDischargeDialog();
			}
		},
	};
}
