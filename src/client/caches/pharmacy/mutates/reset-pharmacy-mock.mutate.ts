import { useMutation, useQueryClient } from "@tanstack/react-query";
import { pharmacyKeys } from "../keys";
import { resetPharmacyMockStore } from "../mocks/pharmacy.mock-store";

export function useResetPharmacyMockMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async () => {
			resetPharmacyMockStore();
		},
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: pharmacyKeys.all });
		},
	});
}
