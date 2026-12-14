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
		isMockSeed,
		isPending,
		handleCompleteProfile,
	} = useQueueDetailCompleteProfile();

	if (!shouldRender) {
		return null;
	}

	return (
		<AppCard>
			<AppCardHeader>
				<WarningBadge>โปรไฟล์ฉุกเฉินยังไม่ครบ</WarningBadge>
				<AppCardTitle>
					<UserRoundCheck
						className="size-4 shrink-0 stroke-primary"
						aria-hidden="true"
					/>
					<span>เติมข้อมูลโปรไฟล์เจ้าของให้ครบ</span>
				</AppCardTitle>
				<AppCardDescription className="text-sm leading-relaxed">
					ผู้ติดต่อ {ownerName} ({ownerPhoneLabel}) ของ {petName} — อัปเดตเลขประจำตัว
					13 หลัก ที่อยู่ปัจจุบัน และความยินยอม PDPA หลังพ้นภาวะวิกฤต
					{isMockSeed ? " (รายการตัวอย่าง Q-002 เป็นข้อมูลจำลองในบอร์ด)" : null}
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
								: isMockSeed
									? "อัปเดตข้อมูลตัวอย่าง"
									: "เติมข้อมูลให้ครบ"}
						</span>
					</Button>
				</AppCardAction>
			</AppCardHeader>
		</AppCard>
	);
}
