import { PawPrint, Plus } from "lucide-react";
import { useOwnerPetsCell } from "#/client/features/owners/hooks/use-owner-pets-cell";
import { InfoBadge } from "#/client/shared/components/app-badge";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "#/client/shared/shadcn/components/ui/tooltip";

export function OwnerPetsCell() {
	const { displayName, petCount, handleAddPet } = useOwnerPetsCell();

	if (petCount > 0) {
		return (
			<InfoBadge>
				<PawPrint data-icon="inline-start" aria-hidden="true" />
				<span>{petCount.toLocaleString("th-TH")} ตัว</span>
			</InfoBadge>
		);
	}

	return (
		<Tooltip>
			<TooltipTrigger
				render={
					<Button
						type="button"
						size="xs"
						variant="ghost"
						className={BUTTON_TRANSLUCENT_HOVER}
						aria-label={`เพิ่มสัตว์เลี้ยงให้ ${displayName}`}
						onClick={handleAddPet}
					/>
				}
			>
				<Plus data-icon="inline-start" aria-hidden="true" />
				<span>เพิ่ม</span>
			</TooltipTrigger>
			<TooltipContent>ลงทะเบียนสัตว์เลี้ยงตัวแรกให้เจ้าของรายนี้</TooltipContent>
		</Tooltip>
	);
}
