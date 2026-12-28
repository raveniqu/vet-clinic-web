import {
	CalendarClock,
	CalendarPlus,
	ClockAlert,
	RotateCcw,
} from "lucide-react";
import { AppointmentScheduleExceptionItemProvider } from "#/client/features/appointments/contexts/appointment/appointment-schedule-exception-item.context";
import { useAppointmentScheduleExceptionListTab } from "#/client/features/appointments/hooks/appointment/use-appointment-schedule-exception-list-tab";
import { InfoBadge, WarningBadge } from "#/client/shared/components/app-badge";
import {
	AppCard,
	AppCardContent,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import { AppCollapsibleArchivedFooter } from "#/client/shared/components/app-collapsible-archived-footer";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { AppSelectContent } from "#/client/shared/components/app-select";
import { AppToggleGroupItem } from "#/client/shared/components/app-toggle-group";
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
import { ItemGroup } from "#/client/shared/shadcn/components/ui/item";
import {
	Select,
	SelectGroup,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";
import { ToggleGroup } from "#/client/shared/shadcn/components/ui/toggle-group";
import { AppointmentScheduleExceptionCard } from "./appointment-schedule-exception-card";

const SEGMENTED_FILTER_ITEM_CLASS =
	"h-8 flex-1 rounded-xl px-3 text-xs font-medium text-muted-foreground hover:bg-transparent hover:text-foreground aria-pressed:bg-background aria-pressed:text-primary aria-pressed:shadow-xs sm:flex-none dark:aria-pressed:bg-card dark:aria-pressed:text-primary-foreground";

export function AppointmentScheduleExceptionListTab() {
	const {
		dateScope,
		selectedDateLabel,
		vetFilterValue,
		vetFilterOptions,
		intentFilter,
		hasActiveFilters,
		totalActiveCount,
		filteredActiveItems,
		blockedCount,
		extraOpenCount,
		archivedItems,
		handleDateScopeChange,
		handleVetFilterChange,
		handleIntentFilterChange,
		resetFilters,
		openCreateTab,
	} = useAppointmentScheduleExceptionListTab();

	return (
		<div className="flex flex-col gap-4">
			<AppCard className="overflow-hidden bg-background">
				<AppCardHeader className="flex flex-col gap-3 p-4 md:p-5">
					<div className="flex flex-wrap items-center justify-between gap-2">
						<AppCardTitle className="flex flex-wrap items-center gap-2">
							<CalendarClock
								className="size-4 text-primary"
								aria-hidden="true"
							/>
							<span>รายการช่วงเวลาพิเศษ</span>
							<Badge variant="secondary" className="tabular-nums">
								{hasActiveFilters
									? `${filteredActiveItems.length}/${totalActiveCount}`
									: totalActiveCount}
							</Badge>
						</AppCardTitle>

						<div className="flex flex-wrap items-center gap-2">
							{blockedCount > 0 ? (
								<WarningBadge className="tabular-nums">
									กันเวลา {blockedCount}
								</WarningBadge>
							) : null}
							{extraOpenCount > 0 ? (
								<InfoBadge className="tabular-nums">
									เปิดพิเศษ {extraOpenCount}
								</InfoBadge>
							) : null}
							{hasActiveFilters ? (
								<Button
									type="button"
									variant="ghost"
									size="xs"
									onClick={resetFilters}
									className="gap-1 text-muted-foreground"
								>
									<RotateCcw aria-hidden="true" />
									<span>ล้างตัวกรอง</span>
								</Button>
							) : null}
						</div>
					</div>

					<div className="flex w-full flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
						<div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
							<div className="rounded-2xl bg-muted p-1 sm:w-fit">
								<ToggleGroup
									multiple={false}
									spacing={1}
									aria-label="กรองตามช่วงวันที่"
									value={[dateScope]}
									onValueChange={handleDateScopeChange}
									className="flex w-full gap-1 sm:w-fit"
								>
									<AppToggleGroupItem
										value="all"
										size="sm"
										className={SEGMENTED_FILTER_ITEM_CLASS}
									>
										ทั้งหมด ({totalActiveCount})
									</AppToggleGroupItem>
									<AppToggleGroupItem
										value="selectedDate"
										size="sm"
										className={SEGMENTED_FILTER_ITEM_CLASS}
									>
										วันที่ {selectedDateLabel}
									</AppToggleGroupItem>
								</ToggleGroup>
							</div>

							<div className="rounded-2xl bg-muted p-1 sm:w-fit">
								<ToggleGroup
									multiple={false}
									spacing={1}
									aria-label="กรองตามประเภทเจตนา"
									value={[intentFilter]}
									onValueChange={handleIntentFilterChange}
									className="flex w-full gap-1 sm:w-fit"
								>
									<AppToggleGroupItem
										value="ALL"
										size="sm"
										className={SEGMENTED_FILTER_ITEM_CLASS}
									>
										ทุกประเภท
									</AppToggleGroupItem>
									<AppToggleGroupItem
										value="BLOCK"
										size="sm"
										className={SEGMENTED_FILTER_ITEM_CLASS}
									>
										กันเวลา
									</AppToggleGroupItem>
									<AppToggleGroupItem
										value="EXTRA_OPEN"
										size="sm"
										className={SEGMENTED_FILTER_ITEM_CLASS}
									>
										เปิดพิเศษ
									</AppToggleGroupItem>
								</ToggleGroup>
							</div>
						</div>

						<Select
							items={vetFilterOptions}
							value={vetFilterValue}
							onValueChange={handleVetFilterChange}
						>
							<SelectTrigger
								id="exc-list-vet-filter"
								aria-label="กรองตามสัตวแพทย์"
								className={`w-full sm:w-48 ${BUTTON_TRANSLUCENT_HOVER}`}
							>
								<SelectValue />
							</SelectTrigger>
							<AppSelectContent>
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
				</AppCardHeader>

				<AppCardContent className="gap-4 p-4 md:p-5">
					{filteredActiveItems.length === 0 ? (
						<Empty className="gap-4 py-10">
							<EmptyHeader>
								<EmptyMedia variant="icon">
									<ClockAlert aria-hidden="true" />
								</EmptyMedia>
								<EmptyTitle className="text-base">
									{hasActiveFilters && totalActiveCount > 0
										? "ไม่พบรายการช่วงเวลาพิเศษที่ตรงกับตัวกรอง"
										: "ยังไม่มีรายการช่วงเวลาพิเศษที่ใช้งานอยู่"}
								</EmptyTitle>
								<EmptyDescription className="text-sm leading-relaxed">
									{hasActiveFilters && totalActiveCount > 0
										? "ลองล้างตัวกรองเพื่อดูรายการทั้งหมด หรือเพิ่มช่วงเวลาพิเศษใหม่"
										: "เพิ่มช่วงกันเวลาผ่าตัด เวลาพัก หรือเปิดรับนัดเพิ่มพิเศษให้สัตวแพทย์ได้ทันที"}
								</EmptyDescription>
							</EmptyHeader>
							<EmptyContent className="flex-row flex-wrap justify-center gap-2">
								{hasActiveFilters && totalActiveCount > 0 ? (
									<Button
										type="button"
										variant="ghost"
										size="sm"
										className={BUTTON_TRANSLUCENT_HOVER}
										onClick={resetFilters}
									>
										<RotateCcw data-icon="inline-start" aria-hidden="true" />
										<span>แสดงทั้งหมด ({totalActiveCount})</span>
									</Button>
								) : null}
								<Button type="button" size="sm" onClick={openCreateTab}>
									<CalendarPlus data-icon="inline-start" aria-hidden="true" />
									<span>เพิ่มช่วงเวลาพิเศษ</span>
								</Button>
							</EmptyContent>
						</Empty>
					) : (
						<ItemGroup className="gap-3">
							{filteredActiveItems.map((item) => (
								<AppointmentScheduleExceptionItemProvider
									key={item.raw.scheduleExceptionId}
									item={item}
								>
									<AppointmentScheduleExceptionCard />
								</AppointmentScheduleExceptionItemProvider>
							))}
						</ItemGroup>
					)}
				</AppCardContent>

				<AppCollapsibleArchivedFooter
					triggerPrefix="ประวัติรายการที่ยกเลิกแล้ว"
					items={archivedItems}
				/>
			</AppCard>
		</div>
	);
}
