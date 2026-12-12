import { PawPrint, Plus, Undo2 } from "lucide-react";
import { GhostBadge } from "#/client/shared/components/app-badge";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import {
	AppButtonLink,
	BUTTON_TRANSLUCENT_IDLE,
} from "#/client/shared/components/app-link";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/client/shared/shadcn/components/ui/empty";

export function PetDetailsNotFoundCard() {
	return (
		<AppCard className="col-span-full">
			<AppCardHeader>
				<AppCardTitle>
					<PawPrint className="size-4 text-primary" aria-hidden="true" />
					<span>สถานะข้อมูลสัตว์เลี้ยง</span>
				</AppCardTitle>
				<AppCardAction>
					<GhostBadge className="font-mono">NOT_FOUND</GhostBadge>
				</AppCardAction>
			</AppCardHeader>
			<AppCardContent>
				<Empty className="py-10">
					<EmptyHeader className="max-w-lg">
						<EmptyMedia variant="icon">
							<PawPrint aria-hidden="true" />
						</EmptyMedia>
						<EmptyTitle>ไม่พบข้อมูลสัตว์เลี้ยงรายนี้ในระบบ</EmptyTitle>
						<EmptyDescription className="leading-relaxed text-pretty">
							รายการนี้อาจถูกลบออกจากระบบแล้ว หรือรหัสสัตว์เลี้ยงในลิงก์ไม่ถูกต้อง
							กรุณากลับไปเลือกจากหน้าทะเบียนสัตว์เลี้ยง หรือลงทะเบียนสัตว์เลี้ยงตัวใหม่
						</EmptyDescription>
					</EmptyHeader>
					<EmptyContent className="max-w-lg">
						<div className="flex flex-wrap items-center justify-center gap-4">
							<AppButtonLink
								to="/pets"
								variant="ghost"
								className={BUTTON_TRANSLUCENT_IDLE}
							>
								<Undo2 data-icon="inline-start" aria-hidden="true" />
								<span>กลับไปหน้าทะเบียนสัตว์เลี้ยง</span>
							</AppButtonLink>
							<AppButtonLink
								to="/pets"
								search={{ openAddNewForm: true }}
								variant="ghost"
								className={BUTTON_TRANSLUCENT_IDLE}
							>
								<Plus data-icon="inline-start" aria-hidden="true" />
								<span>ลงทะเบียนสัตว์ใหม่</span>
							</AppButtonLink>
						</div>
					</EmptyContent>
				</Empty>
			</AppCardContent>
		</AppCard>
	);
}
