import { useNavigate } from "@tanstack/react-router";
import { useCallback } from "react";
import { usePetVaccineBookContext } from "#/client/features/pets/contexts/pet-vaccine-book.context";
import { usePetEncounterNavigation } from "#/client/features/pets/hooks/use-pet-encounter-navigation";
import { toast } from "#/client/shared/shadcn/components/ui/toast";
import type { PetVaccinePlanDto } from "#/shared/schemas/pets/pet-responses.schema";

export function usePetVaccineActions() {
	const navigate = useNavigate();
	const { petId, plans } = usePetVaccineBookContext();
	const { openMedicalRecordTab, openEncounterRecordTab } =
		usePetEncounterNavigation(Number(petId));

	const onOpenMedicalRecord = useCallback(() => {
		void openMedicalRecordTab();
	}, [openMedicalRecordTab]);

	const onOpenEncounterRecord = useCallback(
		(encounterCode: string) => {
			void openEncounterRecordTab(encounterCode);
		},
		[openEncounterRecordTab],
	);

	const onBookVaccineAppointment = useCallback(
		(plan: PetVaccinePlanDto) => {
			void navigate({
				to: "/appointments",
				search: {
					date: plan.plannedDueDate,
				},
			});
		},
		[navigate],
	);

	const onViewLinkedAppointment = useCallback(
		(appointmentCode: string) => {
			const matchedPlan = plans.find(
				(item) => item.linkedAppointment?.appointmentCode === appointmentCode,
			);
			const linked = matchedPlan?.linkedAppointment;
			if (linked) {
				void navigate({
					to: "/appointments",
					search: {
						date: linked.scheduledAt.slice(0, 10),
						mode: "appointment",
					},
				});
				return;
			}
			void navigate({
				to: "/appointments",
				search: {
					date: new Date().toISOString().slice(0, 10),
				},
			});
		},
		[navigate, plans],
	);

	const onPreviewAttachment = useCallback((fileName: string) => {
		toast.add({
			title: "รอเชื่อมต่อระบบจัดเก็บเอกสารคลินิก",
			description: `ไฟล์ "${fileName}" จะสามารถเปิดดูภาพขยายได้เมื่อเชื่อมต่อระบบจัดเก็บเอกสารแล้ว`,
			type: "info",
		});
	}, []);

	return {
		onOpenMedicalRecord,
		onOpenEncounterRecord,
		onBookVaccineAppointment,
		onViewLinkedAppointment,
		onPreviewAttachment,
	};
}
