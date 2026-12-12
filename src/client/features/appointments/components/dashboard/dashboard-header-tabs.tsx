import { Calendar, ClipboardList } from "lucide-react";
import {
	AppButtonLink,
	BUTTON_TRANSLUCENT_HOVER,
	BUTTON_TRANSLUCENT_IDLE,
} from "#/client/shared/components/app-link";
import { ButtonGroup } from "#/client/shared/shadcn/components/ui/button-group";

export function DashboardHeaderTabs() {
	return (
		<ButtonGroup className={`${BUTTON_TRANSLUCENT_HOVER} rounded-full`}>
			<AppButtonLink
				to="/appointments"
				search={{
					mode: "queue",
				}}
				variant="ghost"
				className={`${BUTTON_TRANSLUCENT_IDLE} shadow-primary inset-shadow-primary`}
				activeProps={{
					className: "border-0 bg-primary/10 shadow-md/20 inset-shadow-sm/10",
				}}
			>
				<ClipboardList />
				<span className="sr-only">คิวตรวจ</span>
			</AppButtonLink>
			<AppButtonLink
				to="/appointments"
				search={(prev) => ({
					...prev,
					mode: "appointment",
					range: "day",
					date: undefined,
				})}
				variant="ghost"
				className={`${BUTTON_TRANSLUCENT_IDLE} shadow-primary inset-shadow-primary`}
				activeProps={{
					className: "border-0 bg-primary/10 shadow-md/20 inset-shadow-sm/10",
				}}
			>
				<Calendar />
				<span className="sr-only">นัดหมาย</span>
			</AppButtonLink>
		</ButtonGroup>
	);
}
