import { useMutation, useQueryClient } from "@tanstack/react-query";
import { coreKeys } from "../keys";
import {
	getCoreClosuresSnapshot,
	resetCoreMockStore,
} from "../mocks/core.mock-store";

export function useResetCoreMockMutation() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async () => {
			resetCoreMockStore();
		},
		onSuccess: async () => {
			queryClient.setQueryData(
				coreKeys.clinicClosures(),
				getCoreClosuresSnapshot(),
			);
			await queryClient.invalidateQueries({
				queryKey: coreKeys.clinicClosures(),
			});
		},
	});
}
