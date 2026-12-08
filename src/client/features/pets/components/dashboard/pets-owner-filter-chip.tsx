import { UserRound, X } from "lucide-react";
import { usePetsOwnerFilter } from "#/client/features/pets/hooks/use-pets-owner-filter";
import { InfoBadge } from "#/client/shared/components/app-badge";
import { BUTTON_TRANSLUCENT_CLASSNAME } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";

export function PetsOwnerFilterChip() {
	const { ownerId, ownerLabel, clearOwnerFilter } = usePetsOwnerFilter();

	if (!ownerId) {
		return null;
	}

	return (
		<div className="flex flex-wrap items-center gap-2">
			<InfoBadge>
				<UserRound data-icon="inline-start" aria-hidden="true" />
				<span>กำลังกรองเฉพาะ: {ownerLabel}</span>
			</InfoBadge>
			<Button
				type="button"
				size="xs"
				variant="ghost"
				className={BUTTON_TRANSLUCENT_CLASSNAME}
				onClick={clearOwnerFilter}
				aria-label="ล้างตัวกรองเจ้าของสัตว์เลี้ยง"
			>
				<X data-icon="inline-start" aria-hidden="true" />
				<span>ล้างตัวกรอง</span>
			</Button>
		</div>
	);
}
