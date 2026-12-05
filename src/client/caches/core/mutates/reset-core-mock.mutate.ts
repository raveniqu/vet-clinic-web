import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
	getCoreCatalogsSnapshot,
	getCoreCategoriesSnapshot,
	getCorePricesSnapshot,
	getCoreScheduleConfigSnapshot,
	resetCoreMockStore,
} from "../core.mock-store";
import { coreKeys } from "../keys";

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
				coreKeys.clinicScheduleConfig(),
				getCoreScheduleConfigSnapshot(),
			);
			await queryClient.invalidateQueries({ queryKey: coreKeys.all });
		},
	});
}
