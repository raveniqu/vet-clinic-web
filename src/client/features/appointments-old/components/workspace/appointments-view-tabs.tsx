import { CalendarDays, ClipboardList } from "lucide-react";
import { CalendarWorkspace } from "#/client/features/appointments-old/components/calendar/calendar-workspace";
import { QueueWorkspace } from "#/client/features/appointments-old/components/queue/queue-workspace";
import { useAppointmentsTabs } from "#/client/features/appointments-old/hooks/use-appointments-tabs";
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
			className="col-span-full flex min-h-0 min-w-0 flex-1 flex-col gap-4 @5xl/appointments:gap-6"
		>
			<div className="hidden shrink-0 flex-wrap items-center justify-end gap-4 @5xl/appointments:flex">
				<AppTabsList>
					<AppTabsTrigger value="today" className="gap-2 pr-1 pl-2">
						<ClipboardList className="size-4" aria-hidden="true" />
						<span>คิวตรวจวันนี้</span>
						<Badge variant="secondary" className="tabular-nums">
							{counts.todayActiveQueues}
						</Badge>
					</AppTabsTrigger>
					<AppTabsTrigger value="calendar" className="gap-2 pr-1 pl-2">
						<CalendarDays className="size-4" aria-hidden="true" />
						<span>ปฏิทินนัดหมาย</span>
						<Badge variant="secondary" className="tabular-nums">
							{counts.selectedDateActive}
						</Badge>
					</AppTabsTrigger>
				</AppTabsList>
			</div>

			<TabsContent value="today" className="mt-0 min-w-0">
				<QueueWorkspace />
			</TabsContent>

			<TabsContent
				value="calendar"
				className="mt-0 min-h-0 min-w-0 flex-1 flex-col [&:not([hidden])]:flex"
			>
				<CalendarWorkspace />
			</TabsContent>
		</Tabs>
	);
}
