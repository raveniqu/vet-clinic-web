import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ownersKeys } from "#/client/caches/owners/keys";
import { petsKeys } from "#/client/caches/pets/keys";
import { parseRpcError } from "#/client/shared/helpers/rpc-error";
import { registerEmergencyFn } from "#/server-functions/emergency-registrations/register-emergency.fn";
import type { RegisterEmergencyInput } from "#/shared/schemas/emergency-registrations/emergency-registration-inputs.schema";

export interface UseRegisterEmergencyMutationOptions {
	readonly suppressSuccessToast?: boolean;
}

export function useRegisterEmergencyMutation(
	options?: UseRegisterEmergencyMutationOptions,
) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: RegisterEmergencyInput) =>
			registerEmergencyFn({ data: input }),
		meta: {
			successToast: options?.suppressSuccessToast
				? undefined
				: "ลงทะเบียนฉุกเฉินเรียบร้อย — อย่าลืมเติมข้อมูลเจ้าของให้ครบภายหลัง",
			errorToast: (error) => {
				const code = parseRpcError(error)?.code;
				return code === "CONFLICT" || code === "UNPROCESSABLE_ENTITY"
					? false
					: undefined;
			},
		},
		onSuccess: async () => {
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: ownersKeys.lists() }),
				queryClient.invalidateQueries({ queryKey: petsKeys.lists() }),
				queryClient.invalidateQueries({ queryKey: petsKeys.statistics() }),
			]);
		},
	});
}
