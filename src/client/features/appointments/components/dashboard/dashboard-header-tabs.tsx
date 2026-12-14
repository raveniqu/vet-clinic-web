import { Calendar, ClipboardList } from "lucide-react";
import { useAppointmentsHeaderContext } from "#/client/features/appointments/contexts/appointments-header.context";
import {
	AppButtonLink,
	BUTTON_TRANSLUCENT_HOVER,
	BUTTON_TRANSLUCENT_IDLE,
} from "#/client/shared/components/app-link";
import { ButtonGroup } from "#/client/shared/shadcn/components/ui/button-group";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function DashboardHeaderTabs() {
	const isMobile = useIsMobile();
	const { todayDate } = useAppointmentsHeaderContext();

	return (
		<ButtonGroup
			className={`${BUTTON_TRANSLUCENT_HOVER} justify-self-end rounded-full`}
		>
			<AppButtonLink
				to="/appointments"
				search={{
					mode: "queue",
				}}
				variant="ghost"
				size={isMobile ? "sm" : "default"}
				className={`${BUTTON_TRANSLUCENT_IDLE} shadow-primary inset-shadow-primary`}
				activeProps={{
					className: "border-0 bg-primary/10 shadow-md/20 inset-shadow-sm/10",
				}}
			>
				<ClipboardList aria-hidden="true" />
				<span className="sr-only">คิวตรวจ</span>
			</AppButtonLink>
			<AppButtonLink
				to="/appointments"
				search={(prev) => ({
					...prev,
					mode: "appointment",
					range: "day",
					date: todayDate,
				})}
				variant="ghost"
				size={isMobile ? "sm" : "default"}
				className={`${BUTTON_TRANSLUCENT_IDLE} shadow-primary inset-shadow-primary`}
				activeProps={{
					className: "border-0 bg-primary/10 shadow-md/20 inset-shadow-sm/10",
				}}
			>
				<Calendar aria-hidden="true" />
				<span className="sr-only">นัดหมาย</span>
			</AppButtonLink>
		</ButtonGroup>
	);
}
