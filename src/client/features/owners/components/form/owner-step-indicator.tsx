import { MapPinIcon, UserRoundIcon } from "lucide-react";
import { useOwnerFormShell } from "#/client/features/owners/hooks/use-owner-form-shell";
import type { AppStepConfig } from "#/client/shared/components/app-step-indicator";
import { AppStepIndicator } from "#/client/shared/components/app-step-indicator";

const OWNER_FORM_STEPS: readonly AppStepConfig<1 | 2>[] = [
	{
		step: 1,
		label: "ข้อมูลเจ้าของ",
		shortLabel: "ข้อมูลหลัก",
		description: "ตัวตน การติดต่อ ความยินยอม",
		icon: UserRoundIcon,
	},
	{
		step: 2,
		label: "ที่อยู่",
		shortLabel: "ที่อยู่",
		description: "ที่อยู่ปัจจุบัน ใบเสร็จ เลขผู้เสียภาษี",
		icon: MapPinIcon,
	},
];

export function OwnerStepIndicator() {
	const { currentStep, goToStep, isEdit } = useOwnerFormShell();

	return (
		<AppStepIndicator
			ariaLabel="ขั้นตอนการกรอกข้อมูลเจ้าของสัตว์เลี้ยง"
			steps={OWNER_FORM_STEPS}
			currentStep={currentStep}
			isEdit={isEdit}
			onGoToStep={goToStep}
		/>
	);
}
