import { useMutation, useQueryClient } from "@tanstack/react-query";
import { coreKeys } from "../keys";
import {
	getCoreCatalogsSnapshot,
	getCoreCategoriesSnapshot,
	getCoreClosuresSnapshot,
	getCorePricesSnapshot,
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
				coreKeys.serviceCategories(),
				getCoreCategoriesSnapshot(),
			);
			queryClient.setQueryData(
				coreKeys.serviceCatalogs(),
				getCoreCatalogsSnapshot(),
			);
			queryClient.setQueryData(
				coreKeys.servicePrices(),
				getCorePricesSnapshot(),
			);
			queryClient.setQueryData(
				coreKeys.clinicClosures(),
				getCoreClosuresSnapshot(),
			);
			await Promise.all([
				queryClient.invalidateQueries({
					queryKey: coreKeys.serviceCategories(),
				}),
				queryClient.invalidateQueries({
					queryKey: coreKeys.serviceCatalogs(),
				}),
				queryClient.invalidateQueries({
					queryKey: coreKeys.servicePrices(),
				}),
				queryClient.invalidateQueries({
					queryKey: coreKeys.clinicClosures(),
				}),
			]);
		},
	});
}
