import {
	BellRing,
	CalendarCheck2,
	Search,
	SlidersHorizontal,
	Syringe,
} from "lucide-react";
import { RecallItemProvider } from "#/client/features/appointments-old/contexts/recall-item.context";
import { useRecallSheet } from "#/client/features/appointments-old/hooks/use-recall-sheet";
import {
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import {
	AppInputGroup,
	AppInputGroupInput,
} from "#/client/shared/components/app-input-group";
import {
	AppSheetContent,
	AppSheetDescription,
	AppSheetHeader,
	AppSheetTitle,
} from "#/client/shared/components/app-sheet";
import {
	AppTabsList,
	AppTabsTrigger,
} from "#/client/shared/components/app-tabs";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/client/shared/shadcn/components/ui/empty";
import { InputGroupAddon } from "#/client/shared/shadcn/components/ui/input-group";
import { Sheet } from "#/client/shared/shadcn/components/ui/sheet";
import { Switch } from "#/client/shared/shadcn/components/ui/switch";
import { Tabs, TabsContent } from "#/client/shared/shadcn/components/ui/tabs";
import { RecallItemCard } from "./recall-item-card";

export function RecallSheet() {
	const {
		isOpen,
		closeSheet,
		activeTab,
		handleTabChange,
		searchQuery,
		setSearchQuery,
		onlyPending,
		setOnlyPending,
		filteredFollowUps,
		filteredVaccinePlans,
		pendingFollowUpCount,
		dueVaccineCount,
	} = useRecallSheet();

	return (
		<Sheet
			open={isOpen}
			onOpenChange={(nextOpen) => {
				if (!nextOpen) closeSheet();
			}}
		>
			<AppSheetContent>
				<Tabs
					value={activeTab}
					onValueChange={handleTabChange}
					className="flex min-h-0 flex-1 flex-col gap-0"
				>
					<AppSheetHeader className="bg-transparent px-4 pt-6 pb-2 sm:px-6">
						<AppSheetTitle icon={BellRing} className="pr-8">
							<span>คิวติดตามนัดซ้ำ & แผนวัคซีน</span>
						</AppSheetTitle>
						<AppSheetDescription className="pr-8">
							ติดตามนัดตรวจซ้ำจากห้องตรวจและแผนวัคซีน/ถ่ายพยาธิที่ถึงกำหนด
							พร้อมสร้างใบนัดเชื่อมข้อมูลอัตโนมัติ
						</AppSheetDescription>

						<AppFieldSet className="mt-2 gap-4">
							<AppFieldLegend className="flex w-full flex-wrap items-center justify-between gap-2 text-sm! sm:text-base!">
								<span className="inline-flex items-center gap-2">
									<SlidersHorizontal aria-hidden="true" />
									<span>ค้นหาและกรอง</span>
								</span>

								<div className="flex items-center gap-2">
									<Switch
										id="recall-only-pending"
										checked={onlyPending}
										onCheckedChange={setOnlyPending}
									/>
									<AppFieldLabel
										htmlFor="recall-only-pending"
										className="cursor-pointer font-normal whitespace-nowrap"
									>
										เฉพาะรอนัดหมาย
									</AppFieldLabel>
								</div>
							</AppFieldLegend>

							<AppInputGroup className="w-full">
								<AppInputGroupInput
									value={searchQuery}
									onChange={(e) => setSearchQuery(e.target.value)}
									placeholder="ค้นหาชื่อสัตว์, เจ้าของ, เบอร์โทร หรือรายการ..."
									aria-label="ค้นหารายการติดตามนัด"
								/>
								<InputGroupAddon>
									<Search
										className="size-4 text-muted-foreground"
										aria-hidden="true"
									/>
								</InputGroupAddon>
							</AppInputGroup>

							<AppTabsList className="w-full">
								<AppTabsTrigger value="FOLLOW_UPS" className="flex-1 gap-2">
									<CalendarCheck2 className="size-4" aria-hidden="true" />
									<span>ติดตามอาการ</span>
									<Badge variant="secondary" className="tabular-nums">
										{pendingFollowUpCount}
									</Badge>
								</AppTabsTrigger>
								<AppTabsTrigger value="VACCINE_PLANS" className="flex-1 gap-2">
									<Syringe className="size-4" aria-hidden="true" />
									<span>วัคซีน & พยาธิ</span>
									<Badge variant="secondary" className="tabular-nums">
										{dueVaccineCount}
									</Badge>
								</AppTabsTrigger>
							</AppTabsList>
						</AppFieldSet>
					</AppSheetHeader>

					<div className="min-h-0 flex-1 overflow-y-auto px-4 pt-4 pb-6 sm:px-6">
						<TabsContent
							value="FOLLOW_UPS"
							className="mt-0 flex flex-col gap-4"
						>
							{filteredFollowUps.length === 0 ? (
								<Empty className="py-10">
									<EmptyHeader>
										<EmptyMedia variant="icon">
											<CalendarCheck2 aria-hidden="true" />
										</EmptyMedia>
										<EmptyTitle className="text-sm font-semibold">
											ไม่พบรายการติดตามนัดซ้ำ
										</EmptyTitle>
										<EmptyDescription className="text-sm leading-relaxed">
											ลองปิดตัวกรอง “เฉพาะรอนัดหมาย” หรือล้างคำค้นหา
										</EmptyDescription>
									</EmptyHeader>
								</Empty>
							) : (
								filteredFollowUps.map((item) => (
									<RecallItemProvider
										key={item.followUpId}
										value={{ kind: "FOLLOW_UP", item }}
									>
										<RecallItemCard />
									</RecallItemProvider>
								))
							)}
						</TabsContent>

						<TabsContent
							value="VACCINE_PLANS"
							className="mt-0 flex flex-col gap-4"
						>
							{filteredVaccinePlans.length === 0 ? (
								<Empty className="py-10">
									<EmptyHeader>
										<EmptyMedia variant="icon">
											<Syringe aria-hidden="true" />
										</EmptyMedia>
										<EmptyTitle className="text-sm font-semibold">
											ไม่พบแผนวัคซีนและป้องกันพยาธิ
										</EmptyTitle>
										<EmptyDescription className="text-sm leading-relaxed">
											ลองปิดตัวกรอง “เฉพาะรอนัดหมาย” หรือล้างคำค้นหา
										</EmptyDescription>
									</EmptyHeader>
								</Empty>
							) : (
								filteredVaccinePlans.map((item) => (
									<RecallItemProvider
										key={item.vaccinationPlanId}
										value={{ kind: "VACCINE_PLAN", item }}
									>
										<RecallItemCard />
									</RecallItemProvider>
								))
							)}
						</TabsContent>
					</div>
				</Tabs>
			</AppSheetContent>
		</Sheet>
	);
}
