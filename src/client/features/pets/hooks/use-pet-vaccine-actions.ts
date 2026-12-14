import { useNavigate } from "@tanstack/react-router";
import { useCallback } from "react";
import type { PetVaccinePlanMock } from "#/client/caches/pets/mocks/pet-vaccine-book.mock-store";
import { usePetVaccineBookContext } from "#/client/features/pets/contexts/pet-vaccine-book.context";
import { toast } from "#/client/shared/shadcn/components/ui/toast";

export function usePetVaccineActions() {
	const navigate = useNavigate();
	const { plans } = usePetVaccineBookContext();

	const onOpenMedicalRecord = useCallback(() => {
		toast.add({
			title: "รอเชื่อมต่อโมดูลเวชระเบียน",
			description:
				"การบันทึกฉีดวัคซีน วางแผน และบันทึกประวัติจากคลินิกอื่นจะพาไปที่หน้าเวชระเบียน (Domain 03) เมื่อพร้อมใช้งาน",
			type: "info",
		});
	}, []);

	const onOpenEncounterRecord = useCallback((encounterCode: string) => {
		toast.add({
			title: `รอเปิดเวชระเบียน ${encounterCode}`,
			description:
				"ลิงก์เชื่อมต่อไปยังรายการตรวจรักษา (Clinical Encounter) กำลังอยู่ในระหว่างพัฒนา",
			type: "info",
		});
	}, []);

	const onBookVaccineAppointment = useCallback(
		(plan: PetVaccinePlanMock) => {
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
					date: new Date().toISOString(),
				},
			});
		},
		[navigate, plans],
	);

	const onPreviewAttachment = useCallback((fileName: string) => {
		toast.add({
			title: "รอเชื่อมต่อระบบดูไฟล์แนบ",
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
