import { ShieldAlert, Undo2 } from "lucide-react";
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

export function EncounterAccessRestrictedView() {
	return (
		<div className="col-span-full flex justify-center py-6">
			<AppCard className="w-full max-w-xl">
				<AppCardContent className="pt-6">
					<Empty>
						<EmptyHeader>
							<EmptyMedia variant="icon">
								<ShieldAlert
									className="size-6 text-warning"
									aria-hidden="true"
								/>
							</EmptyMedia>
							<EmptyTitle>จำกัดสิทธิ์การเข้าถึงห้องตรวจ</EmptyTitle>
							<EmptyDescription className="text-sm leading-relaxed">
								หน้าจอตรวจรักษาทางคลินิกสงวนสิทธิ์เฉพาะสัตวแพทย์ ผู้ช่วยสัตวแพทย์
								และเจ้าของคลินิก
								บทบาทพนักงานต้อนรับสามารถดูรายการและพิมพ์เอกสารสรุปได้ที่หน้ารายการห้องตรวจ
								OPD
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
