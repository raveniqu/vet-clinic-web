import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { RegisterDirectoryOwnerInput } from "#/shared/schemas/appointments-old.schema";
import { registerDirectoryOwnerInStore } from "../mocks/appointments.mock-store";
import { applyAppointmentsSnapshot } from "./sync-workspace-cache";

export function useRegisterDirectoryOwnerMutation() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (input: RegisterDirectoryOwnerInput) =>
			registerDirectoryOwnerInStore(input),
		meta: {
			successToast: (data) => {
				const result = data as Awaited<
					ReturnType<typeof registerDirectoryOwnerInStore>
				>;
				return `ลงทะเบียนเจ้าของ ${result.owner.displayName} (${result.owner.ownerCode}) สำเร็จ`;
			},
		},
		onSuccess: async (result) => {
			await applyAppointmentsSnapshot(queryClient, result.snapshot);
		},
	});
}
