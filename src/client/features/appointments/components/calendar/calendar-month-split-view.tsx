import { cn } from "cn";
import { CalendarDays, CalendarOff, CalendarPlus, Clock } from "lucide-react";
import { CalendarEventProvider } from "#/client/features/appointments/contexts/calendar-event.context";
import { useCalendarMonthSplit } from "#/client/features/appointments/hooks/use-calendar-month-split";
import { getScheduleExceptionTypeLabel } from "#/client/features/appointments/models/appointment-transitions.helpers";
import { formatThaiTimeRangeFromIsos } from "#/client/features/appointments/models/appointments-calendar.helpers";
import {
	Alert,
	AlertDescription,
	AlertTitle,
} from "#/client/shared/shadcn/components/ui/alert";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/client/shared/shadcn/components/ui/card";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/client/shared/shadcn/components/ui/empty";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import { CalendarEventBlock } from "./calendar-event-block";

export function CalendarMonthSplitView() {
	const {
		weekdayHeaders,
		monthCells,
		selectedDateHeading,
		selectedDateClosure,
		selectedDateAppointments,
		selectedDateExceptions,
		setSelectedDate,
		switchSelectedDateToDayView,
		createOnSelectedDate,
		getVetShortName,
	} = useCalendarMonthSplit();

	return (
		<div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
			{/* Left Pane: Interactive Month Grid */}
			<div className="flex min-w-0 flex-col gap-2">
				<div className="grid grid-cols-7 gap-2">
					{weekdayHeaders.map((header) => (
						<div
							key={header}
							className="py-2 text-center text-xs font-semibold text-muted-foreground"
						>
							{header}
						</div>
					))}
				</div>

				<div className="grid grid-cols-7 gap-2">
					{monthCells.map((cell) => (
						<div
							key={cell.isoDate}
							className={cn(
								"flex min-h-28 min-w-0 flex-col justify-between gap-2 rounded-xl p-2 transition-colors",
								cell.isSelected
									? "bg-primary/10"
									: cell.closure
										? "bg-destructive/5"
										: cell.isCurrentMonth
											? "bg-muted/35 hover:bg-muted/55"
											: "bg-muted/15 opacity-60 hover:opacity-85",
							)}
						>
							<div className="flex items-center justify-between gap-2">
								<button
									type="button"
									onClick={() => setSelectedDate(cell.isoDate)}
									aria-pressed={cell.isSelected}
									aria-label={`เลือกวันที่ ${cell.dayOfMonth}`}
									className={cn(
										"inline-flex size-7 items-center justify-center rounded-full text-xs font-semibold tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-ring",
										cell.isToday
											? "bg-primary text-primary-foreground"
											: cell.isSelected
												? "bg-secondary text-secondary-foreground"
												: "text-foreground hover:bg-accent",
									)}
								>
									{cell.dayOfMonth}
								</button>

								{cell.closure ? (
									<CalendarOff
										className="size-3.5 shrink-0 text-destructive"
										aria-hidden="true"
									/>
								) : cell.appointments.length > 0 ? (
									<Badge
										variant={cell.isSelected ? "default" : "secondary"}
										className="shrink-0 tabular-nums"
									>
										{cell.appointments.length}
									</Badge>
								) : null}
							</div>

							<div className="flex min-w-0 flex-col gap-2">
								{cell.closure ? (
									<span className="truncate text-xs font-medium text-destructive">
										{cell.closure.closureName}
									</span>
								) : null}

								<div className="hidden flex-col gap-2 md:flex">
									{cell.visiblePills.map((appointment) => (
										<CalendarEventProvider
											key={appointment.appointmentId}
											value={{
												appointment,
												layoutMode: "month",
											}}
										>
											<CalendarEventBlock />
										</CalendarEventProvider>
									))}
								</div>

								{cell.overflowCount > 0 ? (
									<button
										type="button"
										onClick={() => setSelectedDate(cell.isoDate)}
										className="truncate text-left text-xs font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-ring"
									>
										+อีก {cell.overflowCount} นัด
									</button>
								) : null}
							</div>
						</div>
					))}
				</div>
			</div>

			{/* Right Pane: Selected Day Agenda */}
			<Card className="h-fit gap-0 py-0">
				<CardHeader className="gap-4 p-4">
					<div className="flex items-start justify-between gap-2">
						<div className="flex min-w-0 flex-col gap-2">
							<CardTitle className="text-base font-semibold">
								{selectedDateHeading}
							</CardTitle>
							<CardDescription className="text-sm tabular-nums">
								ทั้งหมด {selectedDateAppointments.length} นัดหมายที่แสดงอยู่
							</CardDescription>
						</div>
						<Button
							type="button"
							variant="outline"
							size="sm"
							onClick={switchSelectedDateToDayView}
						>
							ดูรายชั่วโมง
						</Button>
					</div>

					<Button
						type="button"
						size="sm"
						className="w-full"
						onClick={createOnSelectedDate}
					>
						<CalendarPlus data-icon="inline-start" aria-hidden="true" />
						<span>จองนัดหมายวันนี้</span>
					</Button>
				</CardHeader>

				<Separator />

				<CardContent className="flex flex-col gap-4 p-4">
					{selectedDateClosure ? (
						<Alert variant="destructive" className="gap-2 has-[>svg]:gap-x-4">
							<CalendarOff className="size-4" aria-hidden="true" />
							<AlertTitle className="text-sm font-semibold">
								คลินิกปิดทำการ: {selectedDateClosure.closureName}
							</AlertTitle>
							<AlertDescription className="text-sm leading-relaxed">
								{selectedDateClosure.closureReason ?? "งดรับนัดหมายปกติในวันนี้"}
							</AlertDescription>
						</Alert>
					) : null}

					{selectedDateExceptions.length > 0 ? (
						<div className="flex flex-col gap-2">
							<span className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
								<Clock className="size-3.5" aria-hidden="true" />
								<span>บล็อก / ช่วงเวลาพิเศษของสัตวแพทย์</span>
							</span>
							{selectedDateExceptions.map((exc) => (
								<Item
									key={exc.scheduleExceptionId}
									variant="muted"
									className="p-2"
								>
									<ItemContent className="gap-2">
										<ItemTitle className="text-sm font-medium">
											{getVetShortName(exc.veterinarianId)} ·{" "}
											{getScheduleExceptionTypeLabel(exc.exceptionType)}
										</ItemTitle>
										<ItemDescription className="text-xs tabular-nums">
											{formatThaiTimeRangeFromIsos(exc.startAt, exc.endAt)}
											{exc.reason ? ` — ${exc.reason}` : ""}
										</ItemDescription>
									</ItemContent>
								</Item>
							))}
						</div>
					) : null}

					{selectedDateAppointments.length === 0 ? (
						<Empty className="py-8">
							<EmptyHeader>
								<EmptyMedia variant="icon">
									<CalendarDays aria-hidden="true" />
								</EmptyMedia>
								<EmptyTitle className="text-sm font-semibold">
									ไม่มีนัดหมายในวันที่เลือก
								</EmptyTitle>
								<EmptyDescription className="text-sm leading-relaxed">
									กดปุ่ม “จองนัดหมายวันนี้” หรือสลับไปมุมมองรายวันเพื่อดูตารางเวรของสัตวแพทย์
								</EmptyDescription>
							</EmptyHeader>
							<EmptyContent>
								<Button
									type="button"
									variant="outline"
									size="sm"
									onClick={switchSelectedDateToDayView}
								>
									เปิดมุมมองรายวัน
								</Button>
							</EmptyContent>
						</Empty>
					) : (
						<div className="flex flex-col gap-2">
							{selectedDateAppointments.map((appointment) => (
								<CalendarEventProvider
									key={appointment.appointmentId}
									value={{
										appointment,
										layoutMode: "agenda",
									}}
								>
									<CalendarEventBlock />
								</CalendarEventProvider>
							))}
						</div>
					)}
				</CardContent>
			</Card>
		</div>
	);
}
