import { CalendarOff, CalendarPlus, Stethoscope } from "lucide-react";
import { Fragment } from "react";
import { CalendarVetColumnProvider } from "#/client/features/appointments/contexts/calendar-vet-column.context";
import { useCalendarDayView } from "#/client/features/appointments/hooks/use-calendar-day-view";
import {
	AppSelectContent,
	AppSelectTrigger,
} from "#/client/shared/components/app-select";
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
import {
	Select,
	SelectGroup,
	SelectItem,
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import { CalendarDayVetColumn } from "./calendar-day-vet-column";

export function CalendarDayView() {
	const {
		isMobile,
		dayClosure,
		hourMarks,
		hourHeightPx,
		totalGridHeightPx,
		columns,
		hasNoColumnsSelected,
		selectAllVets,
		goToNextOpenDay,
		mobileVetOptions,
		mobileVetValue,
		handleMobileVetChange,
		showCurrentTimeLine,
		currentTimeTopPx,
		currentTimeLabel,
		openCreateToday,
	} = useCalendarDayView();

	if (hasNoColumnsSelected) {
		return (
			<Empty className="py-12">
				<EmptyHeader>
					<EmptyMedia variant="icon">
						<Stethoscope aria-hidden="true" />
					</EmptyMedia>
					<EmptyTitle className="text-base">
						ยังไม่ได้เลือกแสดงตารางสัตวแพทย์
					</EmptyTitle>
					<EmptyDescription className="text-sm leading-relaxed">
						เลือกสัตวแพทย์อย่างน้อย 1 ท่านจากแถบด้านข้าง เพื่อดูตารางนัดหมายและช่วงเวลาว่าง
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
		<div className="flex flex-col gap-4">
			{dayClosure ? (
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
			) : null}

			{isMobile && mobileVetOptions.length > 1 ? (
				<div className="flex items-center justify-between gap-2">
					<Select
						items={mobileVetOptions}
						value={mobileVetValue}
						onValueChange={handleMobileVetChange}
					>
						<AppSelectTrigger className="w-full">
							<SelectValue />
						</AppSelectTrigger>
						<AppSelectContent align="start">
							<SelectGroup>
								{mobileVetOptions.map((option) => (
									<SelectItem key={option.value} value={option.value}>
										{option.label}
									</SelectItem>
								))}
							</SelectGroup>
						</AppSelectContent>
					</Select>

					<Button
						type="button"
						size="sm"
						className="shrink-0"
						onClick={openCreateToday}
					>
						<CalendarPlus data-icon="inline-start" aria-hidden="true" />
						<span>จองนัด</span>
					</Button>
				</div>
			) : null}

			<div className="min-w-0 [scrollbar-width:thin] overflow-x-auto">
				<div className="relative flex min-w-full items-stretch">
					{/* Time Gutter */}
					<div className="flex w-16 shrink-0 flex-col bg-card">
						<div className="sticky top-0 z-20 flex h-[72px] items-center justify-center bg-card p-2">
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
									className="absolute inset-x-0 -translate-y-2 pr-2 text-right"
								>
									<span className="text-xs font-medium text-muted-foreground tabular-nums">
										{String(hour).padStart(2, "0")}:00
									</span>
								</div>
							))}
						</div>
					</div>

					<Separator orientation="vertical" />

					{/* Multi-Vet Columns + Current Time Indicator */}
					<div className="relative flex min-w-0 flex-1 items-stretch">
						{columns.map((col, idx) => (
							<Fragment
								key={
									col.veterinarianId === null
										? "UNASSIGNED"
										: col.veterinarianId
								}
							>
								{idx > 0 ? <Separator orientation="vertical" /> : null}
								<CalendarVetColumnProvider value={col}>
									<CalendarDayVetColumn />
								</CalendarVetColumnProvider>
							</Fragment>
						))}

						{showCurrentTimeLine ? (
							<div
								style={{ top: `${73 + currentTimeTopPx}px` }}
								className="pointer-events-none absolute inset-x-0 z-30 flex items-center"
								aria-hidden="true"
							>
								<span className="size-2 shrink-0 -translate-x-1 rounded-full bg-destructive" />
								<div className="h-0.5 flex-1 bg-destructive" />
								<span className="rounded-full bg-destructive px-2 text-xs font-semibold text-primary-foreground tabular-nums">
									{currentTimeLabel}
								</span>
							</div>
						) : null}
					</div>
				</div>
			</div>
		</div>
	);
}
