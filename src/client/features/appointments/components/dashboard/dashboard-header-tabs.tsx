import { Calendar, ClipboardList } from "lucide-react";
import {
	AppButtonLink,
	BUTTON_TRANSLUCENT_CLASSNAME,
} from "#/client/shared/components/app-link";
import { ButtonGroup } from "#/client/shared/shadcn/components/ui/button-group";

export function DashboardHeaderTabs() {
	return (
		<ButtonGroup className={`${BUTTON_TRANSLUCENT_CLASSNAME} rounded-full`}>
			<AppButtonLink
				to="/appointments"
				search={{
					mode: "queue",
				}}
				variant="ghost"
				activeProps={{
					className:
						"border-0 bg-primary/10 shadow-md/20 inset-shadow-sm/10 shadow-primary inset-shadow-primary",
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
					date: "today",
				})}
				variant="ghost"
				activeProps={{
					className:
						"border-0 bg-primary/10 shadow-md/20 inset-shadow-sm/10 shadow-primary inset-shadow-primary",
				}}
			>
				<Calendar />
				<span className="sr-only">นัดหมาย</span>
			</AppButtonLink>
		</ButtonGroup>
	);
}
