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
import { InfoBadge } from "#/client/shared/components/app-badge";
import {
	AppCard,
	AppCardContent,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import {
	AppTabsList,
	AppTabsTrigger,
} from "#/client/shared/components/app-tabs";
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
import { Tabs, TabsContent } from "#/client/shared/shadcn/components/ui/tabs";
import { Toggle } from "#/client/shared/shadcn/components/ui/toggle";
import { AppointmentImpactedCard } from "./appointment-impacted-card";

const IMPACTED_CAUSE_TABS = [
	"ALL",
	"CLINIC_EXCEPTION",
	"CLINIC_CLOSURE",
] as const;

export function AppointmentImpactedListBody() {
	const {
		causeFilter,
		pdpaPhoneOnly,
		showPhoneFilter,
		hasActiveFilters,
		counts,
		filteredCount,
		dateGroups,
		handleCauseFilterChange,
		handlePdpaToggleChange,
		resetFilters,
		handleOpenExceptions,
		handleCloseSheet,
	} = useAppointmentImpactedListBody();

	return (
		<Tabs
			value={causeFilter}
			onValueChange={handleCauseFilterChange}
			className="gap-0"
		>
			<AppCard className="overflow-hidden">
				<AppCardHeader className="flex flex-col gap-3 p-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between md:p-5">
					<AppCardTitle className="flex flex-wrap items-center gap-2 text-sm lg:text-sm">
						<AlertTriangle
							className="size-4 shrink-0 text-warning"
							aria-hidden="true"
						/>
						<span>นัดหมายที่ต้องดำเนินการ</span>
						<Badge variant="secondary" className="tabular-nums">
							{hasActiveFilters
								? `${filteredCount}/${counts.totalCount}`
								: counts.totalCount}
						</Badge>
					</AppCardTitle>

					<div className="flex flex-wrap items-center justify-end gap-2">
						{showPhoneFilter ? (
							<Toggle
								variant="outline"
								size="sm"
								pressed={pdpaPhoneOnly}
								onPressedChange={handlePdpaToggleChange}
								aria-label="เฉพาะเคสต้องโทรแจ้งเอง (ไม่รับข้อความอัตโนมัติ)"
								className="gap-2 rounded-full text-xs aria-pressed:bg-warning/15 aria-pressed:text-foreground"
							>
								<PhoneCall className="size-3" aria-hidden="true" />
								<span>ต้องโทรแจ้งเอง</span>
							</Toggle>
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

						<AppTabsList
							aria-label="กรองตามสาเหตุผลกระทบ"
							className="w-full sm:w-fit"
						>
							<AppTabsTrigger value="ALL" className="px-3 text-xs md:text-sm">
								ทั้งหมด
							</AppTabsTrigger>
							<AppTabsTrigger
								value="CLINIC_EXCEPTION"
								className="px-3 text-xs md:text-sm"
							>
								บล็อกเวลาคลินิก
							</AppTabsTrigger>
							<AppTabsTrigger
								value="CLINIC_CLOSURE"
								className="px-3 text-xs md:text-sm"
							>
								ปิดคลินิก
							</AppTabsTrigger>
						</AppTabsList>
					</div>
				</AppCardHeader>

				<AppCardContent className="gap-6 p-4 md:p-5">
					{IMPACTED_CAUSE_TABS.map((tabValue) => (
						<TabsContent key={tabValue} value={tabValue} className="mt-0">
							{tabValue === causeFilter ? (
								dateGroups.length === 0 ? (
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
													<RotateCcw
														data-icon="inline-start"
														aria-hidden="true"
													/>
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
														<ClockAlert
															data-icon="inline-start"
															aria-hidden="true"
														/>
														<span>จัดการเวลาพิเศษคลินิก</span>
													</Button>
													<Button
														type="button"
														size="sm"
														onClick={handleCloseSheet}
													>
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
								)
							) : null}
						</TabsContent>
					))}
				</AppCardContent>
			</AppCard>
		</Tabs>
	);
}
