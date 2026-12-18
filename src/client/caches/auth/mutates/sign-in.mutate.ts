import { useMutation, useQueryClient } from "@tanstack/react-query";
import { signInFn } from "#/server-functions/auth/sign-in.fn";
import type { SignInCredentialsInput } from "#/shared/schemas/auth/auth-inputs.schema";
import type { AuthenticatedStaffDto } from "#/shared/schemas/auth/auth-responses.schema";
import { authKeys } from "../keys";

export function useSignInMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: SignInCredentialsInput) => signInFn({ data: input }),
		meta: {
			successToast: (data) => {
				const staff = data as AuthenticatedStaffDto;
				return `เข้าสู่ระบบสำเร็จ: ยินดีต้อนรับ ${staff.fullName}`;
			},
			errorToast: false,
		},
		onSuccess: (staff) => {
			queryClient.setQueryData<AuthenticatedStaffDto | null>(
				authKeys.currentStaff(),
				staff,
			);
		},
	});
}
