import { cn } from "cn";
import {
	CalendarDays,
	CalendarOff,
	CalendarPlus,
	ChevronLeft,
	ChevronRight,
	Clock,
} from "lucide-react";
import { useCalendarMobileView } from "#/client/features/appointments-old/hooks/use-calendar-mobile-view";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import {
	AppCard,
	AppCardContent,
	AppCardFooter,
} from "#/client/shared/components/app-card";
import {
	AppSelectContent,
	AppSelectTrigger,
} from "#/client/shared/components/app-select";
import { AppSpeciesIcon } from "#/client/shared/components/app-species-icon";
import {
	Alert,
	AlertDescription,
	AlertTitle,
} from "#/client/shared/shadcn/components/ui/alert";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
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
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemMedia,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import {
	Select,
	SelectGroup,
	SelectItem,
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";

import { CalendarDisplayPopover } from "./calendar-display-popover";

export function CalendarMobileView() {
	const {
		weekdayHeaders,
		monthYearHeading,
		monthCells,
		selectedDate,
		isViewingToday,
		vetFilterOptions,
		selectedVetValue,
		handleVetFilterChange,
		setSelectedDate,
		jumpToToday,
		handlePreviousMonth,
		handleNextMonth,
		agendaHeading,
		dayMetrics,
		selectedDateClosure,
		selectedDateAppointments,
		selectedDateExceptions,
		goToNextOpenDay,
		handleCreateOnSelectedDate,
		openDetailSheet,
	} = useCalendarMobileView();

	return (
		<div className="grid grid-cols-1 gap-6 @2xl/appointments:grid-cols-[320px_minmax(0,1fr)] @2xl/appointments:items-start @3xl/appointments:hidden">
			{/* Left Pane: Month Calendar + Tablet Day Metrics */}
			<div className="flex flex-col gap-4 @2xl/appointments:sticky @2xl/appointments:top-20">
				<AppCard>
					<AppCardContent className="gap-4 p-4">
						<div className="flex items-center justify-between gap-2">
							<div className="flex min-w-0 items-center gap-1">
								<Button
									type="button"
									variant="ghost"
									size="icon-xs"
									aria-label="เดือนก่อนหน้า"
									onClick={handlePreviousMonth}
								>
									<ChevronLeft aria-hidden="true" />
								</Button>
								<h2 className="truncate text-sm font-semibold text-foreground">
									<time dateTime={selectedDate}>{monthYearHeading}</time>
								</h2>
								<Button
									type="button"
									variant="ghost"
									size="icon-xs"
									aria-label="เดือนถัดไป"
									onClick={handleNextMonth}
								>
									<ChevronRight aria-hidden="true" />
								</Button>
							</div>

							<Select
								items={vetFilterOptions}
								value={selectedVetValue}
								onValueChange={handleVetFilterChange}
							>
								<AppSelectTrigger
									size="sm"
									aria-label="กรองตามสัตวแพทย์"
									className="max-w-40 text-xs"
								>
									<SelectValue />
								</AppSelectTrigger>
								<AppSelectContent align="end">
									<SelectGroup>
										{vetFilterOptions.map((option) => (
											<SelectItem key={option.value} value={option.value}>
												{option.label}
											</SelectItem>
										))}
									</SelectGroup>
								</AppSelectContent>
							</Select>
						</div>

						<div className="grid grid-cols-7 gap-1">
							{weekdayHeaders.map((header) => (
								<div
									key={header}
									className="py-1 text-center text-xs font-medium text-muted-foreground"
								>
									{header}
								</div>
							))}
						</div>

						<div className="grid grid-cols-7 gap-x-1 gap-y-2">
							{monthCells.map((cell) =>
								cell.isCurrentMonth ? (
									<button
										key={cell.isoDate}
										type="button"
										onClick={() => setSelectedDate(cell.isoDate)}
										aria-pressed={cell.isSelected}
										aria-label={`วันที่ ${cell.dayOfMonth}${cell.hasClosure ? " คลินิกปิดทำการ" : cell.appointmentCount > 0 ? ` มี ${cell.appointmentCount} นัดหมาย` : ""}`}
										className="flex flex-col items-center justify-start gap-1 rounded-xl py-1 transition-colors hover:bg-muted/40 focus-visible:outline-2 focus-visible:outline-ring"
									>
										<span
											className={cn(
												"inline-flex size-9 items-center justify-center rounded-full text-base leading-none font-medium tabular-nums transition-colors",
												cell.isSelected
													? "bg-primary font-semibold text-primary-foreground shadow-xs"
													: cell.isToday
														? "bg-primary/15 font-semibold text-primary"
														: cell.isWeekend
															? "text-muted-foreground"
															: "text-foreground",
											)}
										>
											{cell.dayOfMonth}
										</span>

										<span
											className="flex h-1 items-center justify-center"
											aria-hidden="true"
										>
											{cell.hasClosure ? (
												<span className="h-1 w-4 rounded-full bg-destructive" />
											) : cell.indicatorSegments.length === 1 ? (
												<span
													className={cn(
														"size-1 rounded-full",
														cell.indicatorSegments[0]?.colorClass,
													)}
												/>
											) : cell.indicatorSegments.length > 1 ? (
												<span className="flex h-1 overflow-hidden rounded-full">
													{cell.indicatorSegments.map((seg) => (
														<span
															key={seg.appointmentId}
															className={cn("h-1 w-2", seg.colorClass)}
														/>
													))}
												</span>
											) : null}
										</span>
									</button>
								) : (
									<div key={cell.isoDate} aria-hidden="true" />
								),
							)}
						</div>
					</AppCardContent>
					<AppCardFooter className="justify-between gap-2 px-4">
						<span className="text-xs text-muted-foreground">
							{"สีบริการ & ชั้นข้อมูล"}
						</span>
						<CalendarDisplayPopover />
					</AppCardFooter>
				</AppCard>

				{/* Compact Day Summary Card (Tablet Split-View Left Pane) */}
				<div className="hidden @2xl/appointments:block">
					<AppCard>
						<AppCardContent className="rounded-4xl p-4">
							<div className="grid grid-cols-3 gap-2">
								<Item
									variant="muted"
									className="flex-col items-start gap-1 p-2"
								>
									<ItemContent className="w-full flex-col items-start gap-1">
										<ItemDescription className="text-xs">ทั้งหมด</ItemDescription>
										<ItemTitle className="text-base font-semibold tabular-nums">
											{dayMetrics.totalActive}
										</ItemTitle>
									</ItemContent>
								</Item>
								<Item
									variant="muted"
									className="flex-col items-start gap-1 p-2"
								>
									<ItemContent className="w-full flex-col items-start gap-1">
										<ItemDescription className="text-xs">
											รอยืนยัน
										</ItemDescription>
										<ItemTitle className="text-base font-semibold text-warning tabular-nums">
											{dayMetrics.pendingConfirmCount}
										</ItemTitle>
									</ItemContent>
								</Item>
								<Item
									variant="muted"
									className="flex-col items-start gap-1 p-2"
								>
									<ItemContent className="w-full flex-col items-start gap-1">
										<ItemDescription className="text-xs">
											มาถึงแล้ว
										</ItemDescription>
										<ItemTitle className="text-base font-semibold text-primary tabular-nums">
											{dayMetrics.checkedInOrServiceCount}
										</ItemTitle>
									</ItemContent>
								</Item>
							</div>
						</AppCardContent>
					</AppCard>
				</div>
			</div>

			{/* Right Pane: Agenda Section (Today / Selected Date) */}
			<section
				aria-label="รายการนัดหมายประจำวัน"
				className="flex min-w-0 flex-col gap-3"
			>
				<div className="flex items-center justify-between gap-2 px-1">
					<div className="flex min-w-0 items-center gap-2">
						<h2 className="truncate text-lg font-semibold text-foreground">
							{agendaHeading}
						</h2>
						{!isViewingToday ? (
							<Button
								type="button"
								variant="ghost"
								size="xs"
								onClick={jumpToToday}
							>
								กลับวันนี้
							</Button>
						) : null}
					</div>
					<span className="shrink-0 text-sm font-medium text-muted-foreground tabular-nums">
						{selectedDateAppointments.length} นัดหมาย
					</span>
				</div>

				{selectedDateClosure ? (
					<Alert variant="destructive" className="gap-2 has-[>svg]:gap-x-4">
						<CalendarOff className="size-4" aria-hidden="true" />
						<AlertTitle className="text-sm font-semibold">
							คลินิกปิดทำการ: {selectedDateClosure.closureName}
						</AlertTitle>
						<AlertDescription className="flex flex-wrap items-center justify-between gap-2 text-sm leading-relaxed">
							<span>
								{selectedDateClosure.closureReason ?? "งดรับนัดหมายปกติในวันนี้"}
							</span>
							<Button
								type="button"
								variant="outline"
								size="xs"
								onClick={goToNextOpenDay}
							>
								ไปวันถัดไป
							</Button>
						</AlertDescription>
					</Alert>
				) : null}

				{selectedDateAppointments.length === 0 ? (
					<AppCard>
						<AppCardContent className="rounded-4xl p-6">
							<Empty className="py-4">
								<EmptyHeader>
									<EmptyMedia variant="icon">
										<CalendarDays aria-hidden="true" />
									</EmptyMedia>
									<EmptyTitle className="text-sm font-semibold">
										ไม่มีนัดหมายในวันที่เลือก
									</EmptyTitle>
									<EmptyDescription className="text-sm leading-relaxed">
										แตะปุ่มด้านล่างเพื่อสร้างนัดหมายใหม่ในวันนี้
									</EmptyDescription>
								</EmptyHeader>
								<EmptyContent>
									<Button
										type="button"
										size="sm"
										onClick={handleCreateOnSelectedDate}
									>
										<CalendarPlus data-icon="inline-start" aria-hidden="true" />
										<span>สร้างนัดหมาย</span>
									</Button>
								</EmptyContent>
							</Empty>
						</AppCardContent>
					</AppCard>
				) : (
					<ItemGroup>
						{selectedDateAppointments.map(
							({
								appointment,
								typeMeta,
								typeLabel,
								bookingMeta,
								vetShortName,
								startTimeLabel,
							}) => (
								<Item
									key={appointment.appointmentId}
									onClick={() => openDetailSheet(appointment.appointmentId)}
									className="border-0 shadow-sm inset-shadow-xs"
								>
									<ItemMedia>
										<span
											className={cn(
												"flex size-11 shrink-0 items-center justify-center rounded-full",
												typeMeta.surfaceClass,
											)}
											aria-hidden="true"
										>
											<AppSpeciesIcon
												code={appointment.speciesGroup}
												className={cn("size-5", typeMeta.textClass)}
											/>
										</span>
									</ItemMedia>
									<ItemContent>
										<ItemTitle className="truncate text-sm font-semibold text-foreground">
											{appointment.petName}
										</ItemTitle>
										<ItemDescription className="truncate text-xs leading-relaxed text-muted-foreground">
											{typeLabel} · {vetShortName}
										</ItemDescription>
									</ItemContent>
									<ItemActions className="flex flex-col items-end">
										<Badge
											variant="default"
											className="px-3 py-1 text-xs font-semibold tabular-nums"
										>
											{startTimeLabel}
										</Badge>
										{appointment.linkedQueueNumber ? (
											<InfoBadge className="font-mono">
												{appointment.linkedQueueNumber}
											</InfoBadge>
										) : bookingMeta.tone === "warning" ? (
											<WarningBadge>{bookingMeta.label}</WarningBadge>
										) : bookingMeta.tone === "info" ? (
											<InfoBadge>{bookingMeta.label}</InfoBadge>
										) : bookingMeta.tone === "success" ? (
											<SuccessBadge>{bookingMeta.label}</SuccessBadge>
										) : bookingMeta.tone === "negative" ? (
											<NegativeBadge>{bookingMeta.label}</NegativeBadge>
										) : (
											<GhostBadge>{bookingMeta.label}</GhostBadge>
										)}
									</ItemActions>
								</Item>
							),
						)}
					</ItemGroup>
				)}

				{selectedDateExceptions.length > 0 ? (
					<div className="flex flex-col gap-2 pt-2">
						<span className="flex items-center gap-2 px-1 text-xs font-medium text-muted-foreground">
							<Clock className="size-3 shrink-0" aria-hidden="true" />
							<span>ช่วงเวลาพิเศษ / บล็อกเวลาสัตวแพทย์</span>
						</span>
						{selectedDateExceptions.map((exc) => (
							<Item
								key={exc.scheduleExceptionId}
								variant="muted"
								className="rounded-2xl p-3"
							>
								<ItemContent className="gap-1">
									<ItemTitle className="text-sm font-medium">
										{exc.title}
									</ItemTitle>
									<ItemDescription className="text-xs leading-relaxed tabular-nums">
										{exc.timeRange}
										{exc.reason ? ` — ${exc.reason}` : ""}
									</ItemDescription>
								</ItemContent>
							</Item>
						))}
					</div>
				) : null}
			</section>
		</div>
	);
}
