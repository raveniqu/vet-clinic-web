import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { RegisterDirectoryPetInput } from "#/shared/schemas/appointments-old.schema";
import { registerDirectoryPetInStore } from "../mocks/appointments.mock-store";
import { applyAppointmentsSnapshot } from "./sync-workspace-cache";

export function useRegisterDirectoryPetMutation() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (input: RegisterDirectoryPetInput) =>
			registerDirectoryPetInStore(input),
		meta: {
			successToast: (data) => {
				const result = data as Awaited<
					ReturnType<typeof registerDirectoryPetInStore>
				>;
				return `ลงทะเบียนสัตว์เลี้ยง ${result.pet.petName} (${result.pet.petCode}) สำเร็จ`;
			},
		},
		onSuccess: async (result) => {
			await applyAppointmentsSnapshot(queryClient, result.snapshot);
		},
	});
}
