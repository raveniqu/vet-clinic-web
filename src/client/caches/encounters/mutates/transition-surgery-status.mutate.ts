import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updatePetFn } from "#/server-functions/pets/update-pet.fn";
import type { TransitionSurgeryStatusInput } from "#/shared/schemas/encounters/encounter-inputs.schema";
import type { SurgeryRecordMutationResponse } from "#/shared/schemas/encounters/encounter-responses.schema";
import type { UpdatePetInput } from "#/shared/schemas/pets/pet-inputs.schema";
import { encounterKeys } from "../keys";
import { transitionSurgeryStatusInStore } from "../mocks/encounters.mock-store";
import { syncEncountersCache } from "./sync-encounters-cache";

export interface TransitionSurgeryStatusMutationVariables {
	readonly payload: TransitionSurgeryStatusInput;
	readonly realPetUpdatePayload?: UpdatePetInput | null;
}

export function useTransitionSurgeryStatusMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async ({
			payload,
			realPetUpdatePayload,
		}: TransitionSurgeryStatusMutationVariables) => {
			const result = await transitionSurgeryStatusInStore(payload);

			if (
				payload.targetStatus === "DISCHARGED_HOME" &&
				payload.shouldUpdatePetNeutered &&
				realPetUpdatePayload
			) {
				try {
					await updatePetFn({ data: realPetUpdatePayload });
				} catch {
					// Keep synthetic override already applied in store if pet exists only in mock data
				}
			}

			return result;
		},
		meta: {
			successToast: (data) => {
				const result = data as SurgeryRecordMutationResponse;
				const status = result.surgeryRecord.surgeryStatus;
				if (status === "IN_RECOVERY") {
					return `ย้าย ${result.surgeryRecord.surgeryNumber} เข้าสู่ช่วงพักฟื้นและเฝ้าดูอาการแล้ว`;
				}
				if (status === "DISCHARGED_HOME") {
					return result.createdFollowUp
						? `จำหน่าย ${result.encounter.petName} กลับบ้าน พร้อมสร้างเอกสารสรุปและนัดตัดไหมแล้ว`
						: `จำหน่าย ${result.encounter.petName} กลับบ้านพร้อมออกเอกสารสรุปเรียบร้อยแล้ว`;
				}
				if (status === "REFERRED") {
					return `บันทึกการส่งต่อและสร้างใบส่งตัว ${result.generatedDocument?.documentNumber ?? ""} เรียบร้อยแล้ว`;
				}
				return `ยกเลิกบันทึกการผ่าตัด ${result.surgeryRecord.surgeryNumber} และลบค่าบริการที่ผูกไว้แล้ว`;
			},
		},
		onSuccess: async (result, variables) => {
			await Promise.all([
				syncEncountersCache(queryClient, {
					encounterId: result.encounter.encounterId,
					petId: result.encounter.petId,
					ownerId: result.encounter.ownerId,
					syncPetRecordStatus: Boolean(
						variables.payload.shouldUpdatePetNeutered,
					),
				}),
				queryClient.invalidateQueries({
					queryKey: encounterKeys.documents(result.encounter.encounterId),
				}),
			]);
		},
	});
}
