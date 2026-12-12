import { ChevronLeft, ChevronRight } from "lucide-react";
import { AppSidebarTrigger } from "#/client/core/components/app-sidebar/app-sidebar-trigger";
import { NewAppointmentSheetProvider } from "#/client/features/appointments/contexts/appointment/appointment-new-sheet.context";
import { useAppointmentsHeaderContext } from "#/client/features/appointments/contexts/appointments-header.context";
import { AppDashboardHeader } from "#/client/shared/components/app-dashboard";
import {
	AppButtonLink,
	BUTTON_TRANSLUCENT_STYLE,
} from "#/client/shared/components/app-link";
import { useSidebar } from "#/client/shared/shadcn/components/ui/sidebar";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";
import { AppointmentRangeSelector } from "../appointment/headers/appointment-range-selector";
import { AppointmentSearchTrigger } from "../appointment/headers/appointment-search-trigger";
import { NewAppointmentSheet } from "../appointment/sheets/new-appointment-sheet";
import { QueueFilterByEmergency } from "../queue/header/queue-filter-by-emergency";
import { QueueFilterByVeterinarian } from "../queue/header/queue-filter-by-veterinarian";
import { QueueFilterReset } from "../queue/header/queue-filter-reset";
import { QueueMobileFilterPopover } from "../queue/header/queue-mobile-filter-popover";
import { QueueOpenNewCaseTrigger } from "../queue/header/queue-open-new-case-trigger";
import { QueueQuickSearchPopover } from "../queue/header/queue-quick-search-popover";
import { QueueTodayAppointmentTrigger } from "../queue/header/queue-today-appointment-trigger";
import { DashboardHeaderTabs } from "./dashboard-header-tabs";

export function DashboardHeader() {
	const {
		selectedMode,
		selectedRange,
		todayDate,
		prevDate,
		nextDate,
		dateLabel,
	} = useAppointmentsHeaderContext();

	const isMobile = useIsMobile();
	const { open: isSidebarOpen } = useSidebar();

	return (
		<AppDashboardHeader className="flex-row gap-4">
			{isMobile ? (
				<AppSidebarTrigger />
			) : isSidebarOpen ? (
				<AppSidebarTrigger />
			) : null}
			{selectedMode === "queue" ? (
				<div className="flex w-full items-center justify-end gap-2 md:justify-between md:gap-4">
					<div className="hidden items-center gap-2 md:flex lg:gap-4">
						<QueueFilterByVeterinarian />
						<QueueFilterByEmergency />
						<QueueFilterReset />
					</div>
					<div className="flex items-center gap-2 md:gap-4">
						<QueueMobileFilterPopover />
						<QueueQuickSearchPopover />
						<QueueTodayAppointmentTrigger />
						<QueueOpenNewCaseTrigger />
					</div>
				</div>
			) : null}

			{selectedMode === "appointment" ? (
				<div className="flex w-full items-center justify-between gap-2">
					<div className="flex items-center gap-4">
						<AppButtonLink
							to="/appointments"
							search={(prev) => ({
								...prev,
								date: todayDate,
							})}
							className={`${BUTTON_TRANSLUCENT_STYLE} min-w-20`}
							variant="ghost"
							inactiveProps={{
								className:
									"bg-primary/10 shadow-primary inset-shadow-primary shadow-md/20 inset-shadow-sm/10",
							}}
						>
							{selectedRange === "day" ? "วันนี้" : null}
							{selectedRange === "week" ? "สัปดาห์นี้" : null}
							{selectedRange === "month" ? "เดือนนี้" : null}
						</AppButtonLink>
						<div className="flex items-center gap-2">
							<AppButtonLink
								to="/appointments"
								search={(prev) => ({ ...prev, date: prevDate })}
								variant="ghost"
								size="icon"
							>
								<ChevronLeft className="size-5" />
							</AppButtonLink>
							<AppButtonLink
								to="/appointments"
								search={(prev) => ({ ...prev, date: nextDate })}
								variant="ghost"
								size="icon"
							>
								<ChevronRight className="size-5" />
							</AppButtonLink>
						</div>
						<p className="text-xl">{dateLabel}</p>
					</div>
					<div className="flex items-center gap-4">
						<AppointmentSearchTrigger />
						<AppointmentRangeSelector />
						<NewAppointmentSheetProvider>
							<NewAppointmentSheet />
						</NewAppointmentSheetProvider>
					</div>
				</div>
			) : null}

			<DashboardHeaderTabs />
		</AppDashboardHeader>
	);
}
