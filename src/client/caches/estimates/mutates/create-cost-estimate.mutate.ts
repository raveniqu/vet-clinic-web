import { useMutation, useQueryClient } from "@tanstack/react-query";
import { readMockActorFromQueryClient } from "#/client/caches/shared/mock-actor.helper";
import type { CreateCostEstimateInput } from "#/shared/schemas/estimates/estimate-inputs.schema";
import type { CostEstimateMutationResponse } from "#/shared/schemas/estimates/estimate-responses.schema";
import { createCostEstimateInStore } from "../mocks/estimates.mock-store";
import { syncEstimatesCache } from "./sync-estimates-cache";

export interface CreateCostEstimateMutationVariables {
	readonly payload: CreateCostEstimateInput;
	readonly partyContext: {
		readonly ownerName: string;
		readonly petName: string;
		readonly encounterNumber: string | null;
	};
}

export function useCreateCostEstimateMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			payload,
			partyContext,
		}: CreateCostEstimateMutationVariables) =>
			createCostEstimateInStore(
				payload,
				partyContext,
				readMockActorFromQueryClient(queryClient),
			),
		meta: {
			successToast: (data) => {
				const result = data as CostEstimateMutationResponse;
				return `สร้างใบประเมินค่ารักษา ${result.estimate.estimateNumber} ให้ ${result.estimate.petName} เรียบร้อยแล้ว`;
			},
		},
		onSuccess: async (result) => {
			await syncEstimatesCache(queryClient, {
				encounterId: result.estimate.encounterId,
				costEstimateId: result.estimate.costEstimateId,
			});
		},
	});
}
