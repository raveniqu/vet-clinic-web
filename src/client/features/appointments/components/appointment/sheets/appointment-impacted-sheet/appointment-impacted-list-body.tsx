import {
	AlertTriangle,
	Calendar,
	CheckCircle2,
	ClockAlert,
	PhoneCall,
	RotateCcw,
} from "lucide-react";
import { AppointmentImpactedItemProvider } from "#/client/features/appointments/contexts/appointment/appointment-impacted-item.context";
import { useAppointmentImpactedListBody } from "#/client/features/appointments/hooks/appointment/use-appointment-impacted-list-body";
import {
	InfoBadge,
	NegativeBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import {
	AppCard,
	AppCardContent,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import {
	AppSelectContent,
	AppSelectTrigger,
} from "#/client/shared/components/app-select";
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
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";
import { Toggle } from "#/client/shared/shadcn/components/ui/toggle";
import { ToggleGroup } from "#/client/shared/shadcn/components/ui/toggle-group";
import { AppointmentImpactedCard } from "./appointment-impacted-card";

const SEGMENTED_FILTER_ITEM_CLASS =
	"h-8 flex-1 rounded-xl px-3 text-xs font-medium text-muted-foreground hover:bg-transparent hover:text-foreground aria-pressed:bg-background aria-pressed:text-primary aria-pressed:shadow-xs sm:flex-none dark:aria-pressed:bg-card dark:aria-pressed:text-primary-foreground";

export function AppointmentImpactedListBody() {
	const {
		causeFilter,
		pdpaPhoneOnly,
		vetFilterValue,
		vetFilterOptions,
		hasActiveFilters,
		counts,
		filteredCount,
		dateGroups,
		handleCauseFilterChange,
		handlePdpaToggleChange,
		handleVetFilterChange,
		resetFilters,
		handleOpenExceptions,
		handleCloseSheet,
	} = useAppointmentImpactedListBody();

	return (
		<div className="flex flex-col gap-4">
			<AppCard className="overflow-hidden">
				<AppCardHeader className="flex flex-col gap-3 p-4 md:p-5">
					<div className="flex flex-wrap items-center justify-between gap-2">
						<AppCardTitle className="flex flex-wrap items-center gap-2">
							<AlertTriangle
								className="size-4 text-warning"
								aria-hidden="true"
							/>
							<span>นัดหมายที่ต้องดำเนินการ</span>
							<Badge variant="secondary" className="tabular-nums">
								{hasActiveFilters
									? `${filteredCount}/${counts.totalCount}`
									: counts.totalCount}
							</Badge>
						</AppCardTitle>

						<div className="flex flex-wrap items-center gap-2">
							{counts.pdpaPhoneCount > 0 ? (
								<WarningBadge className="tabular-nums">
									<PhoneCall aria-hidden="true" />
									<span>ต้องโทรเอง {counts.pdpaPhoneCount}</span>
								</WarningBadge>
							) : null}
							{counts.clinicClosureCount > 0 ? (
								<NegativeBadge className="tabular-nums">
									ปิดคลินิก {counts.clinicClosureCount}
								</NegativeBadge>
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

					<div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
						<div className="rounded-2xl bg-muted p-1 sm:w-fit">
							<ToggleGroup
								multiple={false}
								spacing={1}
								aria-label="กรองตามสาเหตุผลกระทบ"
								value={[causeFilter]}
								onValueChange={handleCauseFilterChange}
								className="flex w-full gap-1 sm:w-fit"
							>
								<AppToggleGroupItem
									value="ALL"
									size="sm"
									className={SEGMENTED_FILTER_ITEM_CLASS}
								>
									ทั้งหมด ({counts.totalCount})
								</AppToggleGroupItem>
								<AppToggleGroupItem
									value="VET_DISRUPTION"
									size="sm"
									className={SEGMENTED_FILTER_ITEM_CLASS}
								>
									หมอลา / บล็อก
								</AppToggleGroupItem>
								<AppToggleGroupItem
									value="CLINIC_CLOSURE"
									size="sm"
									className={SEGMENTED_FILTER_ITEM_CLASS}
								>
									ปิดคลินิก
								</AppToggleGroupItem>
							</ToggleGroup>
						</div>

						<div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
							<Toggle
								variant="outline"
								size="sm"
								pressed={pdpaPhoneOnly}
								onPressedChange={handlePdpaToggleChange}
								aria-label="เฉพาะเคสต้องโทรแจ้งเอง (ไม่รับข้อความอัตโนมัติ)"
								className="w-full justify-center gap-2 rounded-xl text-xs aria-pressed:bg-warning/15 aria-pressed:text-foreground sm:w-auto"
							>
								<PhoneCall className="size-3" aria-hidden="true" />
								<span className="tabular-nums">
									ต้องโทรแจ้งเอง ({counts.pdpaPhoneCount})
								</span>
							</Toggle>

							<Select
								items={vetFilterOptions}
								value={vetFilterValue}
								onValueChange={handleVetFilterChange}
							>
								<AppSelectTrigger
									id="impacted-vet-filter"
									aria-label="กรองตามสัตวแพทย์"
									className="w-full sm:w-48"
								>
									<SelectValue />
								</AppSelectTrigger>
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
					</div>
				</AppCardHeader>

				<AppCardContent className="gap-6 p-4 md:p-5">
					{dateGroups.length === 0 ? (
						<Empty className="gap-4 py-10">
							<EmptyHeader>
								<EmptyMedia variant="icon">
									<CheckCircle2 aria-hidden="true" />
								</EmptyMedia>
								<EmptyTitle className="text-base">
									{hasActiveFilters && counts.totalCount > 0
										? "ไม่พบนัดหมายที่ตรงกับตัวกรอง"
										: "ไม่มีนัดหมายที่ได้รับผลกระทบค้างจัดการ"}
								</EmptyTitle>
								<EmptyDescription className="text-sm leading-relaxed">
									{hasActiveFilters && counts.totalCount > 0
										? "ลองปรับหรือล้างตัวกรองเพื่อดูนัดหมายที่ยังเหลืออยู่"
										: "นัดหมายทั้งหมดสอดคล้องกับตารางเวร วันลา และเวลาทำการคลินิกเรียบร้อยแล้ว"}
								</EmptyDescription>
							</EmptyHeader>
							<EmptyContent className="flex-row flex-wrap justify-center gap-2">
								{hasActiveFilters && counts.totalCount > 0 ? (
									<Button
										type="button"
										variant="outline"
										size="sm"
										onClick={resetFilters}
									>
										<RotateCcw data-icon="inline-start" aria-hidden="true" />
										<span>แสดงทั้งหมด ({counts.totalCount})</span>
									</Button>
								) : (
									<>
										<Button
											type="button"
											variant="outline"
											size="sm"
											onClick={handleOpenExceptions}
										>
											<ClockAlert data-icon="inline-start" aria-hidden="true" />
											<span>จัดการเวลาพิเศษหมอ</span>
										</Button>
										<Button type="button" size="sm" onClick={handleCloseSheet}>
											ปิดหน้าต่าง
										</Button>
									</>
								)}
							</EmptyContent>
						</Empty>
					) : (
						<div className="flex flex-col gap-6">
							{dateGroups.map((group) => (
								<div key={group.isoDate} className="flex flex-col gap-3">
									<div className="flex items-center justify-between gap-2 px-1">
										<div className="flex items-center gap-2">
											<Calendar
												className="size-4 shrink-0 text-primary"
												aria-hidden="true"
											/>
											<h3 className="text-sm font-semibold text-foreground tabular-nums">
												{group.groupLabel}
											</h3>
											{group.isToday ? <InfoBadge>วันนี้</InfoBadge> : null}
										</div>
										<Badge variant="secondary" className="tabular-nums">
											{group.items.length} นัด
										</Badge>
									</div>

									<ItemGroup className="gap-3">
										{group.items.map((item) => (
											<AppointmentImpactedItemProvider
												key={item.appointmentId}
												item={item}
											>
												<AppointmentImpactedCard />
											</AppointmentImpactedItemProvider>
										))}
									</ItemGroup>
								</div>
							))}
						</div>
					)}
				</AppCardContent>
			</AppCard>
		</div>
	);
}
