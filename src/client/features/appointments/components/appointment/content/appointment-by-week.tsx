import { CalendarOff } from "lucide-react";
import { Fragment } from "react";
import { AppointmentWeekColumnProvider } from "#/client/features/appointments/contexts/appointment/appointment-week-column.context";
import { useAppointmentWeekView } from "#/client/features/appointments/hooks/appointment/use-appointment-week-view";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/client/shared/shadcn/components/ui/empty";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import { AppointmentWeekDayColumn } from "./appointment-week-day-column";

export function AppointmentByWeek() {
	const {
		timelineScrollRef,
		hourMarks,
		hourHeightPx,
		totalGridHeightPx,
		dayColumns,
		hasNoColumns,
		enableWeeklyHolidays,
	} = useAppointmentWeekView();

	if (hasNoColumns) {
		return (
			<Empty className="min-h-0 flex-1 overflow-y-auto py-12">
				<EmptyHeader>
					<EmptyMedia variant="icon">
						<CalendarOff aria-hidden="true" />
					</EmptyMedia>
					<EmptyTitle className="text-base">
						ไม่มีวันเปิดทำการที่แสดงในสัปดาห์นี้
					</EmptyTitle>
					<EmptyDescription className="text-sm leading-relaxed">
						ทุกวันในสัปดาห์นี้ถูกตั้งเป็นวันหยุดประจำสัปดาห์และกำลังถูกซ่อนอยู่
					</EmptyDescription>
				</EmptyHeader>
				<EmptyContent>
					<Button type="button" size="sm" onClick={enableWeeklyHolidays}>
						แสดงวันหยุดประจำสัปดาห์
					</Button>
				</EmptyContent>
			</Empty>
		);
	}

	return (
		<div className="flex h-full min-h-0 flex-1 flex-col p-2 md:p-4">
			<div
				ref={timelineScrollRef}
				className="min-h-0 min-w-0 flex-1 scrollbar-none overflow-auto overscroll-contain rounded-xl bg-background"
			>
				<div className="flex min-w-full items-stretch">
					{/* Sticky Left Time Gutter */}
					<div className="sticky left-0 z-30 flex w-16 shrink-0 flex-col bg-card">
						<div className="sticky top-0 z-40 flex h-20 shrink-0 items-center justify-center bg-card p-2">
							<span className="text-xs font-medium text-muted-foreground">
								เวลา
							</span>
						</div>
						<Separator />
						<div
							className="relative w-full"
							style={{ height: `${totalGridHeightPx}px` }}
						>
							{hourMarks.slice(0, -1).map((hour, index) => (
								<div
									key={`week-gutter-${hour}`}
									style={{ top: `${index * hourHeightPx}px` }}
									className={
										index === 0
											? "absolute inset-x-0 top-1 pr-2 text-right"
											: "absolute inset-x-0 -translate-y-2 pr-2 text-right"
									}
								>
									<span className="text-xs font-medium text-muted-foreground tabular-nums">
										{String(hour).padStart(2, "0")}:00
									</span>
								</div>
							))}
						</div>
					</div>

					<Separator orientation="vertical" />

					{/* Week Day Columns */}
					<div className="flex min-w-0 flex-1 items-stretch">
						{dayColumns.map((col, idx) => (
							<Fragment key={col.columnId}>
								{idx > 0 ? <Separator orientation="vertical" /> : null}
								<AppointmentWeekColumnProvider value={col}>
									<AppointmentWeekDayColumn />
								</AppointmentWeekColumnProvider>
							</Fragment>
						))}
					</div>
				</div>
			</div>
		</div>
	);
}
