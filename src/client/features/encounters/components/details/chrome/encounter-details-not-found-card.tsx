import { FileQuestion, Undo2 } from "lucide-react";
import { useEncounterDetailsNotFound } from "#/client/features/encounters/hooks/use-encounter-details-not-found";
import { GhostBadge } from "#/client/shared/components/app-badge";
import { AppCard, AppCardContent } from "#/client/shared/components/app-card";
import { AppButtonLink } from "#/client/shared/components/app-link";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/client/shared/shadcn/components/ui/empty";

export function EncounterDetailsNotFoundCard() {
	const { encounterIdLabel } = useEncounterDetailsNotFound();

	return (
		<div className="col-span-full flex justify-center py-6">
			<AppCard className="w-full max-w-xl">
				<AppCardContent className="pt-6">
					<Empty>
						<EmptyHeader>
							<EmptyMedia variant="icon">
								<FileQuestion
									className="size-6 text-muted-foreground"
									aria-hidden="true"
								/>
							</EmptyMedia>
							<EmptyTitle>ไม่พบเคสตรวจรักษานี้ในระบบ</EmptyTitle>
							<div className="flex justify-center pt-1">
								<GhostBadge className="font-mono tabular-nums">
									รหัสที่ค้นหา: {encounterIdLabel}
								</GhostBadge>
							</div>
							<EmptyDescription className="text-sm leading-relaxed">
								เคสอาจยังไม่ได้เปิดหรือถูกลบออกจากรอบหน่วยความจำจำลอง (หรือ ID ไม่ถูกต้อง)
								กรุณากลับไปเลือกเคสจากหน้ารายการห้องตรวจ OPD
							</EmptyDescription>
						</EmptyHeader>
						<EmptyContent>
							<AppButtonLink to="/encounters" size="sm" variant="default">
								<Undo2 aria-hidden="true" />
								<span>กลับไปหน้ารายการห้องตรวจ OPD</span>
							</AppButtonLink>
						</EmptyContent>
					</Empty>
				</AppCardContent>
			</AppCard>
		</div>
	);
}
