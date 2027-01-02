import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useCallback } from "react";
import { getPetEncounterNavigationTargetQuery } from "#/client/caches/encounters/queries/get-pet-encounter-navigation-target.query";
import { petsKeys } from "#/client/caches/pets/keys";
import { toast } from "#/client/shared/shadcn/components/ui/toast";
import type { PetDetailResponse } from "#/shared/schemas/pets/pet-responses.schema";

export function usePetEncounterNavigation(petId: number) {
	const navigate = useNavigate();
	const queryClient = useQueryClient();

	const openMedicalRecordTab = useCallback(async () => {
		const target = await queryClient.fetchQuery(
			getPetEncounterNavigationTargetQuery({ petId }),
		);

		if (target.encounterId !== null) {
			await navigate({
				to: "/encounters/$encounterId",
				params: { encounterId: String(target.encounterId) },
				search: { tab: "safety-vaccines" },
			});
			return;
		}

		const petDetail = queryClient.getQueryData<PetDetailResponse>(
			petsKeys.detail(petId),
		);
		toast.add({
			title: "ยังไม่พบเวชระเบียนที่กำลังเปิดตรวจของสัตว์เลี้ยงตัวนี้",
			description:
				"ระบบกำลังพาท่านไปยังหน้าห้องตรวจผู้ป่วยนอกเพื่อรับเคสจากนัดหมายหรือเปิดเวชระเบียนใหม่",
			type: "info",
		});
		await navigate({
			to: "/encounters",
			search: {
				search: petDetail?.petCode,
			},
		});
	}, [navigate, petId, queryClient]);

	const openEncounterRecordTab = useCallback(
		async (encounterCode: string) => {
			const target = await queryClient.fetchQuery(
				getPetEncounterNavigationTargetQuery({ petId, encounterCode }),
			);

			if (target.encounterId !== null) {
				await navigate({
					to: "/encounters/$encounterId",
					params: { encounterId: String(target.encounterId) },
					search: { tab: "safety-vaccines" },
				});
				return;
			}

			await navigate({
				to: "/encounters",
				search: { search: encounterCode },
			});
		},
		[navigate, petId, queryClient],
	);

	return {
		openMedicalRecordTab,
		openEncounterRecordTab,
	};
}
