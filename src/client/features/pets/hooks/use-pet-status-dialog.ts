import type { SubmitEvent } from "react";
import { useCallback, useEffect, useState } from "react";
import { usePetGeneralInfoContext } from "#/client/features/pets/contexts/pet-general-info.context";
import type { PetStatus } from "#/client/features/pets/models/pet-form.model";
import { petStatusSchema } from "#/client/features/pets/models/pet-form.model";

export interface PetStatusOptionMeta {
	value: PetStatus;
	label: string;
	description: string;
}

export const PET_STATUS_OPTIONS: readonly PetStatusOptionMeta[] = [
	{
		value: "ACTIVE",
		label: "ปกติ (พร้อมรับบริการ)",
		description: "สัตว์เลี้ยงสามารถเข้ารับบริการตรวจ รักษา และนัดหมายได้ตามปกติ",
	},
	{
		value: "INACTIVE",
		label: "ปิดใช้งานชั่วคราว",
		description: "ซ่อนจากการใช้งานปกติชั่วคราว แต่ยังคงเก็บประวัติการรักษาทั้งหมดไว้",
	},
	{
		value: "LOST",
		label: "สูญหาย",
		description: "แจ้งเตือนทีมงานว่าสัตว์เลี้ยงกำลังสูญหาย เพื่อเฝ้าระวังหากมีผู้พามาคลินิก",
	},
	{
		value: "TRANSFERRED",
		label: "ย้ายคลินิกถาวร",
		description: "เจ้าของย้ายไปรับบริการที่สถานพยาบาลอื่นแล้ว คงข้อมูลเดิมไว้อ้างอิง",
	},
	{
		value: "DECEASED",
		label: "เสียชีวิต",
		description: "ล็อกการแก้ไขข้อมูลประจำตัว และระงับนัดหมายและตารางวัคซีนในอนาคต",
	},
];

export function usePetStatusDialog() {
	const {
		pet,
		statusLabel,
		isStatusDialogOpen,
		isUpdatingStatus,
		closeStatusDialog,
		changePetStatus,
	} = usePetGeneralInfoContext();

	const [selectedStatus, setSelectedStatus] = useState<PetStatus>(pet.status);
	const [validationError, setValidationError] = useState<string | null>(null);

	useEffect(() => {
		if (isStatusDialogOpen) {
			setSelectedStatus(pet.status);
			setValidationError(null);
		}
	}, [isStatusDialogOpen, pet.status]);

	const handleOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (!nextOpen) {
				setValidationError(null);
				closeStatusDialog();
			}
		},
		[closeStatusDialog],
	);

	const handleSelectStatus = useCallback((rawValue: string) => {
		const parsed = petStatusSchema.safeParse(rawValue);
		if (!parsed.success) return;
		setSelectedStatus(parsed.data);
		setValidationError(null);
	}, []);

	const handleSubmit = useCallback(
		async (event: SubmitEvent<HTMLFormElement>) => {
			event.preventDefault();
			if (selectedStatus === pet.status) {
				setValidationError("กรุณาเลือกสถานะใหม่ที่แตกต่างจากสถานะปัจจุบัน");
				return;
			}
			await changePetStatus(selectedStatus);
		},
		[changePetStatus, pet.status, selectedStatus],
	);

	const hasChangedStatus = selectedStatus !== pet.status;
	const showDeceasedWarning = hasChangedStatus && selectedStatus === "DECEASED";
	const showLostOrTransferredNotice =
		hasChangedStatus &&
		(selectedStatus === "LOST" || selectedStatus === "TRANSFERRED");

	return {
		petName: pet.petName,
		petCode: pet.petCode,
		currentStatus: pet.status,
		currentStatusLabel: statusLabel,
		isOpen: isStatusDialogOpen,
		isUpdatingStatus,
		selectedStatus,
		validationError,
		showDeceasedWarning,
		showLostOrTransferredNotice,
		handleOpenChange,
		handleSelectStatus,
		handleSubmit,
	};
}
