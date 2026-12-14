import { PawPrint, ShieldAlert } from "lucide-react";
import { usePetFormShell } from "#/client/features/pets/hooks/use-pet-form-shell";
import type { AppStepConfig } from "#/client/shared/components/app-step-indicator";
import { AppStepIndicator } from "#/client/shared/components/app-step-indicator";

const PET_FORM_STEPS: readonly AppStepConfig<1 | 2>[] = [
	{
		step: 1,
		label: "ข้อมูลสัตว์เลี้ยงและกายภาพ",
		shortLabel: "ข้อมูลสัตว์เลี้ยง",
		description: "ชื่อ เจ้าของ สายพันธุ์ และกายภาพ",
		icon: PawPrint,
	},
	{
		step: 2,
		label: "ข้อควรระวังและสุขภาพ",
		shortLabel: "ข้อควรระวังและสุขภาพ",
		description: "นิสัย ประวัติแพทย์ และไมโครชิป",
		icon: ShieldAlert,
	},
];

export function PetStepIndicator() {
	const { currentStep, goToStep, isEdit } = usePetFormShell();

	return (
		<AppStepIndicator
			ariaLabel="ขั้นตอนการลงทะเบียนสัตว์เลี้ยง"
			steps={PET_FORM_STEPS}
			currentStep={currentStep}
			isEdit={isEdit}
			onGoToStep={(step) => goToStep(step)}
		/>
	);
}
