import { Bell, CalendarClock, ClipboardList } from "lucide-react";
import { useDetailSheetTabs } from "#/client/features/appointments-old/hooks/use-detail-sheet-tabs";
import {
	AppTabsList,
	AppTabsTrigger,
} from "#/client/shared/components/app-tabs";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import { Tabs, TabsContent } from "#/client/shared/shadcn/components/ui/tabs";
import { DetailOverviewTab } from "./detail-overview-tab";
import { DetailPdpaReminderSection } from "./detail-pdpa-reminder-section";
import { DetailRescheduleTab } from "./detail-reschedule-tab";

export function DetailSheetTabs() {
	const {
		hasAppointment,
		activeTab,
		handleTabChange,
		canReschedule,
		reminderCount,
	} = useDetailSheetTabs();

	if (!hasAppointment) return null;

	return (
		<Tabs
			value={activeTab}
			onValueChange={handleTabChange}
			className="flex min-h-0 flex-1 flex-col gap-0"
		>
			<div className="px-4 pb-3 sm:px-6">
				<AppTabsList className="w-full">
					<AppTabsTrigger value="overview" className="gap-2 px-3">
						<ClipboardList aria-hidden="true" />
						<span>ภาพรวม</span>
					</AppTabsTrigger>
					<AppTabsTrigger value="contact" className="gap-2 px-3">
						<Bell aria-hidden="true" />
						<span>ติดต่อ-แจ้งเตือน</span>
						{reminderCount > 0 ? (
							<Badge variant="secondary" className="tabular-nums">
								{reminderCount}
							</Badge>
						) : null}
					</AppTabsTrigger>
					{canReschedule ? (
						<AppTabsTrigger value="reschedule" className="gap-2 px-3">
							<CalendarClock aria-hidden="true" />
							<span>เลื่อนนัด</span>
						</AppTabsTrigger>
					) : null}
				</AppTabsList>
			</div>

			<Separator />

			<div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6">
				<TabsContent value="overview" className="mt-0">
					<DetailOverviewTab />
				</TabsContent>

				<TabsContent value="contact" className="mt-0">
					<DetailPdpaReminderSection />
				</TabsContent>

				{canReschedule ? (
					<TabsContent value="reschedule" className="mt-0">
						<DetailRescheduleTab />
					</TabsContent>
				) : null}
			</div>
		</Tabs>
	);
}
