import { useMutation, useQueryClient } from "@tanstack/react-query";
import { coreKeys } from "../keys";
import {
	getCoreCatalogsSnapshot,
	getCoreCategoriesSnapshot,
	getCoreClinicProfileSnapshot,
	getCorePricesSnapshot,
	getCoreScheduleConfigSnapshot,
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
				coreKeys.clinicProfile(),
				getCoreClinicProfileSnapshot(),
			);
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
