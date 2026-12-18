import { useMutation, useQueryClient } from "@tanstack/react-query";
import { signOutFn } from "#/server-functions/auth/sign-out.fn";
import type { AuthenticatedStaffDto } from "#/shared/schemas/auth/auth-responses.schema";
import { authKeys } from "../keys";

export function useSignOutMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: () => signOutFn(),
		meta: {
			successToast: "ออกจากระบบเรียบร้อยแล้ว",
		},
		onSuccess: async () => {
			await queryClient.cancelQueries();
			queryClient.clear();
			queryClient.setQueryData<AuthenticatedStaffDto | null>(
				authKeys.currentStaff(),
				null,
			);
		},
	});
}
