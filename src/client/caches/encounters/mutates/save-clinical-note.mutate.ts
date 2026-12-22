import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { SaveClinicalNoteInput } from "#/shared/schemas/encounters/encounter-inputs.schema";
import { saveClinicalNoteInStore } from "../mocks/encounters.mock-store";
import { syncEncountersCache } from "./sync-encounters-cache";

export function useSaveClinicalNoteMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: SaveClinicalNoteInput) =>
			saveClinicalNoteInStore(input),
		meta: {
			successToast: "บันทึกร่างเวชระเบียนเรียบร้อยแล้ว",
		},
		onSuccess: async (result) => {
			await syncEncountersCache(queryClient, {
				encounterId: result.encounter.encounterId,
			});
		},
	});
}
