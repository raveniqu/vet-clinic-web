import { UserRoundCheck } from "lucide-react";
import { useQueueDetailCompleteProfile } from "#/client/features/appointments/hooks/queue/use-queue-detail-complete-profile";
import { WarningBadge } from "#/client/shared/components/app-badge";
import {
	AppCard,
	AppCardAction,
	AppCardDescription,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";

export function QueueDetailCompleteProfile() {
	const {
		shouldRender,
		petName,
		ownerName,
		ownerPhoneLabel,
		isOwnerCompleted,
		isPending,
		handleCompleteProfile,
	} = useQueueDetailCompleteProfile();

	if (!shouldRender) {
		return null;
	}

	return (
		<AppCard>
			<AppCardHeader>
				<WarningBadge>
					{isOwnerCompleted ? "รอเติมข้อมูลสัตว์เลี้ยง" : "โปรไฟล์ฉุกเฉินยังไม่ครบ"}
				</WarningBadge>
				<AppCardTitle>
					<UserRoundCheck
						className="size-4 shrink-0 stroke-primary"
						aria-hidden="true"
					/>
					<span>
						{isOwnerCompleted
							? "เติมข้อมูลสัตว์เลี้ยงให้ครบ"
							: "เติมข้อมูลเจ้าของและสัตว์เลี้ยงให้ครบ"}
					</span>
				</AppCardTitle>
				<AppCardDescription className="text-sm leading-relaxed">
					{isOwnerCompleted
						? `บันทึกข้อมูลเจ้าของ ${ownerName} (${ownerPhoneLabel}) ครบแล้ว — เหลืออัปเดตข้อมูล ${petName} (สายพันธุ์ เพศ วันเกิด ลักษณะ) ให้ครบถ้วน`
						: `ผู้ติดต่อ ${ownerName} (${ownerPhoneLabel}) ของ ${petName} — อัปเดตข้อมูลเจ้าของ (เลขประจำตัว 13 หลัก ที่อยู่ ความยินยอม) และข้อมูลสัตว์เลี้ยงให้ครบหลังพ้นภาวะวิกฤต`}
				</AppCardDescription>
				<AppCardAction>
					<Button
						type="button"
						variant="ghost"
						className={BUTTON_TRANSLUCENT_HOVER}
						size="xs"
						disabled={isPending}
						onClick={handleCompleteProfile}
					>
						<span>
							{isPending
								? "กำลังอัปเดต..."
								: isOwnerCompleted
									? "เติมข้อมูลสัตว์เลี้ยง"
									: "เติมข้อมูลให้ครบ"}
						</span>
					</Button>
				</AppCardAction>
			</AppCardHeader>
		</AppCard>
	);
}
