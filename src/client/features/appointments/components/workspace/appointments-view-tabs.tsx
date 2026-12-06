import { CalendarDays, List } from "lucide-react";
import { CalendarWorkspace } from "#/client/features/appointments/components/calendar/calendar-workspace";
import { AppointmentsListWorkspace } from "#/client/features/appointments/components/list/appointments-list-workspace";
import { useAppointmentsTabs } from "#/client/features/appointments/hooks/use-appointments-tabs";
import {
	AppTabsList,
	AppTabsTrigger,
} from "#/client/shared/components/app-tabs";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Tabs, TabsContent } from "#/client/shared/shadcn/components/ui/tabs";

export function AppointmentsViewTabs() {
	const { activeTab, handleTabChange, counts } = useAppointmentsTabs();

	return (
		<Tabs
			value={activeTab}
			onValueChange={handleTabChange}
			className="col-span-full flex min-w-0 flex-col gap-4 @5xl/appointments:gap-6"
		>
			<div className="hidden flex-wrap items-center justify-end gap-4 @5xl/appointments:flex">
				<AppTabsList>
					<AppTabsTrigger value="calendar" className="gap-2 px-4">
						<CalendarDays className="size-4" aria-hidden="true" />
						<span>ปฏิทิน</span>
						<Badge variant="secondary" className="tabular-nums">
							{counts.selectedDateActive}
						</Badge>
					</AppTabsTrigger>
					<AppTabsTrigger value="list" className="gap-2 px-4">
						<List className="size-4" aria-hidden="true" />
						<span>รายการ</span>
						<Badge variant="secondary" className="tabular-nums">
							{counts.allActive}
						</Badge>
					</AppTabsTrigger>
				</AppTabsList>
			</div>

			<TabsContent value="calendar" className="mt-0 min-w-0">
				<CalendarWorkspace />
			</TabsContent>

			<TabsContent value="list" className="mt-0 min-w-0">
				<AppointmentsListWorkspace />
			</TabsContent>
		</Tabs>
	);
}
