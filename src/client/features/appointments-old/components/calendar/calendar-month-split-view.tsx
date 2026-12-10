import { cn } from "cn";
import { CalendarDays, CalendarOff, CalendarPlus, Clock } from "lucide-react";
import { CalendarEventProvider } from "#/client/features/appointments-old/contexts/calendar-event.context";
import { useCalendarMonthSplit } from "#/client/features/appointments-old/hooks/use-calendar-month-split";
import { getScheduleExceptionTypeLabel } from "#/client/features/appointments-old/models/appointment-transitions.helpers";
import { formatThaiTimeRangeFromIsos } from "#/client/features/appointments-old/models/appointments-calendar.helpers";
import { BUTTON_TRANSLUCENT_CLASSNAME } from "#/client/shared/components/app-link";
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
		<div className="flex min-h-0 flex-1 scrollbar-none flex-col gap-4 overflow-y-auto overscroll-contain md:grid md:grid-cols-1 md:gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
			{/* Left Pane: Interactive Month Grid */}
			<div className="flex min-w-0 flex-col gap-1 px-3 pt-2 md:gap-2 md:p-0">
				<div className="grid grid-cols-7 gap-1 md:gap-2">
					{weekdayHeaders.map((header) => (
						<div
							key={header}
							className="py-2 text-center text-xs font-semibold text-muted-foreground"
						>
							{header}
						</div>
					))}
				</div>

				{/* Compact iOS-style Month Grid on Mobile (< md) */}
				<div className="grid grid-cols-7 gap-1 md:hidden">
					{monthCells.map((cell) => (
						<button
							key={`mobile-${cell.isoDate}`}
							type="button"
							onClick={() => setSelectedDate(cell.isoDate)}
							aria-pressed={cell.isSelected}
							aria-label={`เลือกวันที่ ${cell.dayOfMonth}${cell.closure ? " คลินิกปิดทำการ" : cell.appointments.length > 0 ? ` มี ${cell.appointments.length} นัดหมาย` : ""}`}
							className={cn(
								"flex min-h-12 min-w-0 flex-col items-center justify-center gap-1 rounded-xl py-1 transition-colors focus-visible:outline-2 focus-visible:outline-ring",
								cell.isSelected
									? "bg-primary/10"
									: cell.closure
										? "bg-destructive/5"
										: cell.isCurrentMonth
											? "hover:bg-muted/50"
											: "opacity-50",
							)}
						>
							<span
								className={cn(
									"inline-flex size-7 items-center justify-center rounded-full text-sm font-semibold tabular-nums transition-colors",
									cell.isToday
										? "bg-primary text-primary-foreground"
										: cell.isSelected
											? "bg-secondary text-secondary-foreground"
											: "text-foreground",
								)}
							>
								{cell.dayOfMonth}
							</span>

							<span className="flex h-2 items-center justify-center gap-1">
								{cell.closure ? (
									<CalendarOff
										className="size-3 text-destructive"
										aria-hidden="true"
									/>
								) : cell.mobileDots.length > 0 ? (
									cell.mobileDots.map((dot) => (
										<span
											key={dot.appointmentId}
											className={cn("size-1 rounded-full", dot.dotClass)}
											aria-hidden="true"
										/>
									))
								) : null}
							</span>
						</button>
					))}
				</div>

				{/* Rich Multi-pill Month Grid on Tablet/Desktop (md:+) */}
				<div className="hidden md:grid md:grid-cols-7 md:gap-2">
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
										className="size-3 shrink-0 text-destructive"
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

								<div className="flex flex-col gap-2">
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
			<div className="px-3 pb-4 md:p-0">
				<Card className="h-fit gap-0 py-0">
					<CardHeader className="gap-4 p-4">
						<div className="flex items-start justify-between gap-2">
							<div className="flex min-w-0 flex-col gap-1">
								<CardTitle className="text-base font-semibold">
									{selectedDateHeading}
								</CardTitle>
								<CardDescription className="text-sm tabular-nums">
									ทั้งหมด {selectedDateAppointments.length} นัดหมายที่แสดงอยู่
								</CardDescription>
							</div>
							<Button
								type="button"
								variant="ghost"
								size="sm"
								className={`shrink-0 ${BUTTON_TRANSLUCENT_CLASSNAME}`}
								onClick={switchSelectedDateToDayView}
							>
								ดูรายชั่วโมง
							</Button>
						</div>

						<Button
							type="button"
							size="sm"
							className="hidden w-full md:inline-flex"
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
									<Clock className="size-3 shrink-0" aria-hidden="true" />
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
										กดปุ่ม “จองนัดหมายวันนี้”
										หรือสลับไปมุมมองรายชั่วโมงเพื่อดูตารางเวรของสัตวแพทย์
									</EmptyDescription>
								</EmptyHeader>
								<EmptyContent className="flex-row flex-wrap justify-center gap-2">
									<Button
										type="button"
										size="sm"
										onClick={createOnSelectedDate}
									>
										<CalendarPlus data-icon="inline-start" aria-hidden="true" />
										<span>จองนัดหมายวันนี้</span>
									</Button>
									<Button
										type="button"
										variant="ghost"
										className={`shrink-0 ${BUTTON_TRANSLUCENT_CLASSNAME}`}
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
		</div>
	);
}
