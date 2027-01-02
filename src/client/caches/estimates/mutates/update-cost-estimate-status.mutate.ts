import { useMutation, useQueryClient } from "@tanstack/react-query";
import { readMockActorFromQueryClient } from "#/client/caches/shared/mock-actor.helper";
import type { UpdateCostEstimateStatusInput } from "#/shared/schemas/estimates/estimate-inputs.schema";
import type { CostEstimateMutationResponse } from "#/shared/schemas/estimates/estimate-responses.schema";
import { updateCostEstimateStatusInStore } from "../mocks/estimates.mock-store";
import { syncEstimatesCache } from "./sync-estimates-cache";

export function useUpdateCostEstimateStatusMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: UpdateCostEstimateStatusInput) =>
			updateCostEstimateStatusInStore(
				input,
				readMockActorFromQueryClient(queryClient),
			),
		meta: {
			successToast: (data) => {
				const result = data as CostEstimateMutationResponse;
				const status = result.estimate.estimateStatus;
				if (status === "PRESENTED") {
					return `บันทึกการเสนอใบประเมิน ${result.estimate.estimateNumber} ให้เจ้าของพิจารณาแล้ว`;
				}
				if (status === "ACCEPTED") {
					return `บันทึกเจ้าของตกลงรับการรักษาตามใบประเมิน ${result.estimate.estimateNumber} แล้ว`;
				}
				if (status === "DECLINED") {
					return `บันทึกสถานะเจ้าของไม่ตกลงตามใบประเมิน ${result.estimate.estimateNumber} แล้ว`;
				}
				return `ปรับปรุงสถานะใบประเมิน ${result.estimate.estimateNumber} เรียบร้อยแล้ว`;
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
