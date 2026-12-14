import { cn } from "cn";
import { CalendarOff, Stethoscope } from "lucide-react";
import { Fragment } from "react";
import { AppointmentDayColumnProvider } from "#/client/features/appointments/contexts/appointment/appointment-day-column.context";
import { useAppointmentDayView } from "#/client/features/appointments/hooks/appointment/use-appointment-day-view";
import {
	Alert,
	AlertDescription,
	AlertTitle,
} from "#/client/shared/shadcn/components/ui/alert";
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
import { AppointmentDayVetColumn } from "./appointment-day-vet-column";

export function AppointmentByDate() {
	const {
		isMobile,
		timelineScrollRef,
		dayClosure,
		hourMarks,
		hourHeightPx,
		totalGridHeightPx,
		columns,
		hasNoColumnsSelected,
		selectAllVets,
		goToNextOpenDay,
		showCurrentTimeLine,
		currentTimeTopPx,
		currentTimeLabel,
		mobileVetFilter,
		setMobileVetFilter,
		mobileFilterOptions,
	} = useAppointmentDayView();

	if (hasNoColumnsSelected) {
		return (
			<Empty className="min-h-0 flex-1 overflow-y-auto py-12">
				<EmptyHeader>
					<EmptyMedia variant="icon">
						<Stethoscope aria-hidden="true" />
					</EmptyMedia>
					<EmptyTitle className="text-base">
						ยังไม่ได้เลือกแสดงตารางสัตวแพทย์
					</EmptyTitle>
					<EmptyDescription className="text-sm leading-relaxed">
						เลือกสัตวแพทย์อย่างน้อย 1 ท่านจากตัวกรองด้านล่าง เพื่อดูตารางนัดหมายและช่วงเวลาว่าง
					</EmptyDescription>
				</EmptyHeader>
				<EmptyContent>
					<Button type="button" size="sm" onClick={selectAllVets}>
						แสดงสัตวแพทย์ทั้งหมด
					</Button>
				</EmptyContent>
			</Empty>
		);
	}

	return (
		<div className="flex h-full min-h-0 flex-1 flex-col gap-4 p-2 md:p-4">
			{isMobile && mobileFilterOptions.length > 1 ? (
				<div className="flex shrink-0 flex-wrap items-center gap-1">
					{mobileFilterOptions.map((option) => (
						<Button
							key={String(option.key)}
							type="button"
							size="xs"
							variant={mobileVetFilter === option.key ? "secondary" : "ghost"}
							className={cn(
								mobileVetFilter === option.key && "font-semibold text-primary",
							)}
							onClick={() => setMobileVetFilter(option.key)}
						>
							{option.label}
						</Button>
					))}
				</div>
			) : null}

			{dayClosure ? (
				<div className="shrink-0">
					<Alert variant="destructive" className="gap-2 has-[>svg]:gap-x-4">
						<CalendarOff className="size-4" aria-hidden="true" />
						<AlertTitle className="text-sm font-semibold">
							คลินิกปิดทำการ: {dayClosure.closureName}
						</AlertTitle>
						<AlertDescription className="flex flex-wrap items-center justify-between gap-4 text-sm leading-relaxed">
							<span>
								{dayClosure.closureReason ??
									"ไม่สามารถสร้างหรือย้ายนัดหมายมาในวันที่คลินิกปิดทำการได้"}
							</span>
							<Button
								type="button"
								variant="outline"
								size="sm"
								onClick={goToNextOpenDay}
							>
								ไปวันถัดไป
							</Button>
						</AlertDescription>
					</Alert>
				</div>
			) : null}

			<div
				ref={timelineScrollRef}
				className="min-h-0 min-w-0 flex-1 scrollbar-none overflow-auto overscroll-contain rounded-xl bg-background"
			>
				<div className="relative flex min-w-full items-stretch">
					{/* Sticky Left Time Gutter */}
					<div className="sticky left-0 z-30 flex w-16 shrink-0 flex-col bg-card">
						<div className="sticky top-0 z-40 flex h-18 shrink-0 items-center justify-center bg-card p-2">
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
									key={`gutter-${hour}`}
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

					{/* Vet Columns + Current Time Indicator */}
					<div className="relative flex min-w-0 flex-1 items-stretch">
						{columns.map((col, idx) => (
							<Fragment
								key={
									col.isAllVetsColumn
										? "ALL"
										: col.veterinarianId === null
											? "UNASSIGNED"
											: col.veterinarianId
								}
							>
								{idx > 0 ? <Separator orientation="vertical" /> : null}
								<AppointmentDayColumnProvider value={col}>
									<AppointmentDayVetColumn />
								</AppointmentDayColumnProvider>
							</Fragment>
						))}

						{showCurrentTimeLine ? (
							<div
								className="pointer-events-none absolute inset-x-0 top-[73px] bottom-0 z-20"
								aria-hidden="true"
							>
								<div
									style={{ top: `${currentTimeTopPx}px` }}
									className="absolute inset-x-0 flex items-center"
								>
									<span className="size-2 shrink-0 -translate-x-1 rounded-full bg-destructive" />
									<div className="h-1 flex-1 bg-destructive" />
									<span className="rounded-full bg-destructive px-2 text-xs font-semibold text-primary-foreground tabular-nums">
										{currentTimeLabel}
									</span>
								</div>
							</div>
						) : null}
					</div>
				</div>
			</div>
		</div>
	);
}
