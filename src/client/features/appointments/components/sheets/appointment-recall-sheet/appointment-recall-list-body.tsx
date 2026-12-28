import {
	AlertTriangle,
	Calendar,
	CalendarClock,
	CheckCircle2,
	PhoneCall,
	RotateCcw,
	SearchX,
	ShieldPlus,
	Stethoscope,
} from "lucide-react";
import { AppointmentRecallItemProvider } from "#/client/features/appointments/contexts/appointment/appointment-recall-item.context";
import { useAppointmentRecallListBody } from "#/client/features/appointments/hooks/appointment/use-appointment-recall-list-body";
import {
	NegativeBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import {
	AppCard,
	AppCardContent,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import { AppCollapsibleArchivedFooter } from "#/client/shared/components/app-collapsible-archived-footer";
import { BUTTON_TRANSLUCENT_IDLE } from "#/client/shared/components/app-link";
import { AppSearchInput } from "#/client/shared/components/app-search-input";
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
import { Toggle } from "#/client/shared/shadcn/components/ui/toggle";
import { ToggleGroup } from "#/client/shared/shadcn/components/ui/toggle-group";
import { AppointmentRecallCard } from "./appointment-recall-card";

const SEGMENTED_FILTER_ITEM_CLASS =
	"h-8 flex-1 rounded-xl px-3 text-xs font-medium text-muted-foreground hover:bg-transparent hover:text-foreground aria-pressed:bg-background aria-pressed:text-primary aria-pressed:shadow-xs sm:flex-none dark:aria-pressed:bg-card dark:aria-pressed:text-primary-foreground";

export function AppointmentRecallListBody() {
	const {
		activeTab,
		searchInputRef,
		searchQuery,
		hasSearchTerm,
		handleSearchChange,
		clearSearch,
		followUpTypeFilter,
		handleFollowUpTypeChange,
		vaccineCategoryFilter,
		handleVaccineCategoryChange,
		pdpaPhoneOnly,
		togglePdpaPhoneOnly,
		pdpaPhoneOnlyCount,
		overdueCountInActiveTab,
		dueSoonCountInActiveTab,
		hasActiveFilters,
		resetFilters,
		urgencyGroups,
		archivedItems,
		totalActionableInActiveTab,
		filteredActionableInActiveTab,
		archivedTriggerPrefix,
	} = useAppointmentRecallListBody();

	const TabSectionIcon = activeTab === "FOLLOW_UPS" ? Stethoscope : ShieldPlus;
	const tabSectionTitle =
		activeTab === "FOLLOW_UPS" ? "รายการติดตามผลตรวจ" : "แผนวัคซีนและการป้องกันปรสิต";

	return (
		<div className="flex flex-col gap-4">
			<AppCard className="overflow-hidden bg-background">
				<AppCardHeader className="flex flex-col gap-3 p-4 md:p-5">
					<div className="flex flex-wrap items-center justify-between gap-2">
						<AppCardTitle className="flex flex-wrap items-center gap-2">
							<TabSectionIcon
								className="size-4 text-primary"
								aria-hidden="true"
							/>
							<span>{tabSectionTitle}</span>
							<Badge variant="secondary" className="tabular-nums">
								{hasActiveFilters
									? `${filteredActionableInActiveTab}/${totalActionableInActiveTab}`
									: totalActionableInActiveTab}
							</Badge>
						</AppCardTitle>

						<div className="flex flex-wrap items-center gap-2">
							{overdueCountInActiveTab > 0 ? (
								<NegativeBadge className="tabular-nums">
									เกินกำหนด {overdueCountInActiveTab}
								</NegativeBadge>
							) : null}
							{dueSoonCountInActiveTab > 0 ? (
								<WarningBadge className="tabular-nums">
									ครบกำหนด 7 วัน {dueSoonCountInActiveTab}
								</WarningBadge>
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

					<AppSearchInput
						inputRef={searchInputRef}
						value={searchQuery}
						placeholder="ค้นหาชื่อสัตว์เลี้ยง, เจ้าของ, เบอร์โทร, รายการ..."
						ariaLabel="ค้นหารายการติดตามอาการและวัคซีน"
						hasSearchTerm={hasSearchTerm}
						onChange={handleSearchChange}
						onClear={clearSearch}
						clearAriaLabel="ล้างคำค้นหา"
					/>

					<div className="flex w-full flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
						<div className="rounded-2xl bg-muted p-1 sm:w-fit">
							{activeTab === "FOLLOW_UPS" ? (
								<ToggleGroup
									multiple={false}
									spacing={1}
									aria-label="กรองตามรูปแบบการติดตามผล"
									value={[followUpTypeFilter]}
									onValueChange={handleFollowUpTypeChange}
									className="flex w-full gap-1 sm:w-fit"
								>
									<AppToggleGroupItem
										value="ALL"
										size="sm"
										className={SEGMENTED_FILTER_ITEM_CLASS}
									>
										ทั้งหมด ({totalActionableInActiveTab})
									</AppToggleGroupItem>
									<AppToggleGroupItem
										value="PHONE_CHECK"
										size="sm"
										className={SEGMENTED_FILTER_ITEM_CLASS}
									>
										โทรติดตาม
									</AppToggleGroupItem>
									<AppToggleGroupItem
										value="IN_CLINIC"
										size="sm"
										className={SEGMENTED_FILTER_ITEM_CLASS}
									>
										นัดเข้าตรวจ
									</AppToggleGroupItem>
								</ToggleGroup>
							) : (
								<ToggleGroup
									multiple={false}
									spacing={1}
									aria-label="กรองตามหมวดหมู่วัคซีนและปรสิต"
									value={[vaccineCategoryFilter]}
									onValueChange={handleVaccineCategoryChange}
									className="flex w-full flex-wrap gap-1 sm:w-fit"
								>
									<AppToggleGroupItem
										value="ALL"
										size="sm"
										className={SEGMENTED_FILTER_ITEM_CLASS}
									>
										ทั้งหมด ({totalActionableInActiveTab})
									</AppToggleGroupItem>
									<AppToggleGroupItem
										value="VACCINE"
										size="sm"
										className={SEGMENTED_FILTER_ITEM_CLASS}
									>
										วัคซีน
									</AppToggleGroupItem>
									<AppToggleGroupItem
										value="PARASITE_CONTROL"
										size="sm"
										className={SEGMENTED_FILTER_ITEM_CLASS}
									>
										เห็บหมัด/ไร
									</AppToggleGroupItem>
									<AppToggleGroupItem
										value="DEWORMING"
										size="sm"
										className={SEGMENTED_FILTER_ITEM_CLASS}
									>
										ถ่ายพยาธิ
									</AppToggleGroupItem>
								</ToggleGroup>
							)}
						</div>

						<Toggle
							variant="outline"
							size="sm"
							pressed={pdpaPhoneOnly}
							onPressedChange={togglePdpaPhoneOnly}
							aria-label="เฉพาะเคสต้องโทรแจ้งเอง (ไม่รับข้อความอัตโนมัติ)"
							className="w-full justify-center gap-2 rounded-full text-xs aria-pressed:border-primary/30 aria-pressed:bg-primary/15 aria-pressed:text-foreground sm:w-auto"
						>
							<PhoneCall className="size-3" aria-hidden="true" />
							<span className="tabular-nums">
								โทรเท่านั้น ({pdpaPhoneOnlyCount})
							</span>
						</Toggle>
					</div>
				</AppCardHeader>

				<AppCardContent className="gap-6 p-4 md:p-5">
					{urgencyGroups.length === 0 ? (
						<Empty className="gap-4 py-10">
							<EmptyHeader>
								<EmptyMedia variant="icon">
									{hasActiveFilters && totalActionableInActiveTab > 0 ? (
										<SearchX aria-hidden="true" />
									) : (
										<CheckCircle2 aria-hidden="true" />
									)}
								</EmptyMedia>
								<EmptyTitle className="text-base">
									{hasActiveFilters && totalActionableInActiveTab > 0
										? "ไม่พบรายการตามตัวกรองที่เลือก"
										: "ไม่มีรายการค้างดำเนินการในหมวดนี้"}
								</EmptyTitle>
								<EmptyDescription className="text-sm leading-relaxed">
									{hasActiveFilters && totalActionableInActiveTab > 0
										? "ลองปรับคำค้นหา ประเภทการติดตาม หรือตัวกรองความคุ้มครองส่วนบุคคล เพื่อดูรายการอื่น"
										: "รายการทั้งหมดในหมวดนี้ได้รับการติดต่อ ลงนัดหมาย หรือปิดเคสเรียบร้อยแล้ว"}
								</EmptyDescription>
							</EmptyHeader>
							{hasActiveFilters && totalActionableInActiveTab > 0 ? (
								<EmptyContent className="flex-row flex-wrap justify-center gap-2">
									<Button
										type="button"
										variant="ghost"
										size="sm"
										className={BUTTON_TRANSLUCENT_IDLE}
										onClick={resetFilters}
									>
										<RotateCcw data-icon="inline-start" aria-hidden="true" />
										<span>แสดงทั้งหมด ({totalActionableInActiveTab})</span>
									</Button>
								</EmptyContent>
							) : null}
						</Empty>
					) : (
						<div className="flex flex-col gap-6">
							{urgencyGroups.map((group) => {
								const GroupIcon =
									group.bucket === "OVERDUE"
										? AlertTriangle
										: group.bucket === "DUE_SOON"
											? CalendarClock
											: Calendar;
								const groupIconColor =
									group.bucket === "OVERDUE"
										? "text-destructive"
										: group.bucket === "DUE_SOON"
											? "text-warning"
											: "text-primary";

								return (
									<section key={group.bucket} className="flex flex-col gap-3">
										<div className="flex items-center justify-between gap-2 px-1">
											<div className="flex items-center gap-2">
												<GroupIcon
													className={`size-4 shrink-0 ${groupIconColor}`}
													aria-hidden="true"
												/>
												<h3 className="text-base font-semibold text-foreground">
													{group.heading}
												</h3>
											</div>
											<Badge variant="secondary" className="tabular-nums">
												{group.items.length} รายการ
											</Badge>
										</div>

										<ItemGroup className="gap-3">
											{group.items.map((item) => (
												<AppointmentRecallItemProvider
													key={item.key}
													item={item}
												>
													<AppointmentRecallCard />
												</AppointmentRecallItemProvider>
											))}
										</ItemGroup>
									</section>
								);
							})}
						</div>
					)}
				</AppCardContent>

				<AppCollapsibleArchivedFooter
					triggerPrefix={archivedTriggerPrefix}
					items={archivedItems}
				/>
			</AppCard>
		</div>
	);
}
