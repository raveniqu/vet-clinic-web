import { PawPrint, Plus } from "lucide-react";
import { useOwnerPetsCell } from "#/client/features/owners/hooks/use-owner-pets-cell";
import { InfoBadge } from "#/client/shared/components/app-badge";
import {
	AppButtonLink,
	BUTTON_TRANSLUCENT_CLASSNAME,
} from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Skeleton } from "#/client/shared/shadcn/components/ui/skeleton";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "#/client/shared/shadcn/components/ui/tooltip";

export function OwnerPetsCell() {
	const {
		ownerId,
		displayName,
		petCount,
		isPending,
		isError,
		isTruncated,
		handleAddPet,
	} = useOwnerPetsCell();

	if (isPending) {
		return <Skeleton className="h-6 w-20 rounded-md" />;
	}

	if (isError) {
		return (
			<AppButtonLink
				to="/pets"
				search={{ ownerId }}
				size="xs"
				variant="ghost"
				className={BUTTON_TRANSLUCENT_CLASSNAME}
				aria-label={`ดูสัตว์เลี้ยงของ ${displayName}`}
			>
				<PawPrint data-icon="inline-start" aria-hidden="true" />
				<span>ดูสัตว์เลี้ยง</span>
			</AppButtonLink>
		);
	}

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
						className={BUTTON_TRANSLUCENT_CLASSNAME}
						title={
							isTruncated
								? "นับจากสัตว์เลี้ยง 100 ตัวล่าสุด (รอฟิลด์สรุปจำนวนจากระบบหลังบ้าน)"
								: undefined
						}
						aria-label={`เพิ่มสัตว์เลี้ยงให้ ${displayName}`}
						onClick={handleAddPet}
					/>
				}
			>
				<Plus data-icon="inline-start" aria-hidden="true" />

				<span>เพิ่ม</span>
			</TooltipTrigger>
			<TooltipContent>
				นับจากสัตว์เลี้ยง 100 ตัวล่าสุด <br /> (รอฟิลด์สรุปจำนวนจากระบบหลังบ้าน)
			</TooltipContent>
		</Tooltip>
	);
}
