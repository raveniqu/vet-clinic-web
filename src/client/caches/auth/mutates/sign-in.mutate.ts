import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { AuthMockErrorCodeDto } from "#/shared/schemas/auth/auth-enums.schema";
import type { SignInCredentialsInput } from "#/shared/schemas/auth/auth-inputs.schema";
import type { SignInResponse } from "#/shared/schemas/auth/auth-responses.schema";
import { authKeys } from "../keys";
import { AuthMockError, signInInMockStore } from "../mocks/auth.mock-store";

export class SignInMutationError extends Error {
	readonly code: AuthMockErrorCodeDto;

	constructor(code: AuthMockErrorCodeDto, message: string) {
		super(message);
		this.name = "SignInMutationError";
		this.code = code;
	}
}

export function useSignInMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (input: SignInCredentialsInput) => {
			try {
				return await signInInMockStore(input);
			} catch (error) {
				if (error instanceof AuthMockError) {
					throw new SignInMutationError(error.code, error.message);
				}
				throw error;
			}
		},
		meta: {
			successToast: (data) => {
				const session = data as SignInResponse;
				return `เข้าสู่ระบบสำเร็จ: ยินดีต้อนรับ ${session.displayName} (โหมดจำลองฝั่ง Client)`;
			},
			errorToast: false,
		},
		onSuccess: (session) => {
			queryClient.setQueryData<SignInResponse>(authKeys.session(), session);
		},
	});
}
