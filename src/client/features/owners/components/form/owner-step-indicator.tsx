import { MapPinIcon, ShieldCheckIcon, UserRoundIcon } from "lucide-react";
import { useOwnerFormShell } from "#/client/features/owners/hooks/use-owner-form-shell";
import type { AppStepConfig } from "#/client/shared/components/app-step-indicator";
import { AppStepIndicator } from "#/client/shared/components/app-step-indicator";

const OWNER_FORM_STEPS: readonly AppStepConfig<1 | 2 | 3>[] = [
	{
		step: 1,
		label: "ข้อมูลส่วนตัวและติดต่อ",
		shortLabel: "ข้อมูลส่วนตัว",
		description: "ชื่อ-สกุล เลขภาษี และเบอร์โทร",
		icon: UserRoundIcon,
	},
	{
		step: 2,
		label: "ที่อยู่",
		shortLabel: "ที่อยู่",
		description: "ที่อยู่ปัจจุบันและใบเสร็จ",
		icon: MapPinIcon,
	},
	{
		step: 3,
		label: "ช่องทางรู้จักและความยินยอม",
		shortLabel: "ความยินยอม",
		description: "ช่องทางรับทราบและความยินยอม",
		icon: ShieldCheckIcon,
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
