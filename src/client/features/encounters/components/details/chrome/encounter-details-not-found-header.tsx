import { Undo2 } from "lucide-react";
import {
	AppDashboardDescription,
	AppDashboardHeader,
	AppDashboardTitle,
} from "#/client/shared/components/app-dashboard";
import {
	AppButtonLink,
	BUTTON_TRANSLUCENT_HOVER,
} from "#/client/shared/components/app-link";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function EncounterDetailsNotFoundHeader() {
	const isMobile = useIsMobile();

	return (
		<>
			{!isMobile ? (
				<AppButtonLink
					to="/encounters"
					size="xs"
					variant="ghost"
					className={`w-fit ${BUTTON_TRANSLUCENT_HOVER}`}
				>
					<Undo2 aria-hidden="true" />
					<span>กลับไปหน้าห้องตรวจ OPD</span>
				</AppButtonLink>
			) : null}

			<AppDashboardHeader>
				<AppDashboardTitle>ไม่พบข้อมูลเคสตรวจรักษา</AppDashboardTitle>
				<AppDashboardDescription className="text-sm leading-relaxed">
					ตรวจสอบรหัสเคสหรือกลับไปหน้ารายการห้องตรวจ OPD เพื่อเลือกเคสที่ต้องการ
				</AppDashboardDescription>
			</AppDashboardHeader>
		</>
	);
}
