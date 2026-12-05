import { BellRing, CalendarCheck2, Search, Syringe } from "lucide-react";
import { RecallItemProvider } from "#/client/features/appointments/contexts/recall-item.context";
import { useRecallSheet } from "#/client/features/appointments/hooks/use-recall-sheet";
import { AppFieldLabel } from "#/client/shared/components/app-field";
import {
	AppInputGroup,
	AppInputGroupInput,
} from "#/client/shared/components/app-input-group";
import { AppSheetContent } from "#/client/shared/components/app-sheet";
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
import { Field } from "#/client/shared/shadcn/components/ui/field";
import { InputGroupAddon } from "#/client/shared/shadcn/components/ui/input-group";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import {
	Sheet,
	SheetDescription,
	SheetHeader,
	SheetTitle,
} from "#/client/shared/shadcn/components/ui/sheet";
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
			<AppSheetContent className="flex h-full w-full! flex-col gap-0 p-0 sm:max-w-xl">
				<SheetHeader className="gap-2 px-4 pt-6 pr-12 pb-4 text-left sm:px-6 sm:pr-16">
					<SheetTitle className="flex items-center gap-2 text-base sm:text-lg">
						<BellRing className="size-5 text-primary" aria-hidden="true" />
						<span>คิวติดตามนัดซ้ำ & แผนวัคซีน (Recall)</span>
					</SheetTitle>
					<SheetDescription className="text-sm leading-relaxed">
						ติดตามนัดตรวจซ้ำจากห้องตรวจและแผนวัคซีน/ถ่ายพยาธิที่ถึงกำหนด
						พร้อมสร้างใบนัดเชื่อมข้อมูลอัตโนมัติ
					</SheetDescription>
				</SheetHeader>

				<Separator />

				<div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-4 sm:px-6">
					<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
						<AppInputGroup className="w-full flex-1">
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

						<Field orientation="horizontal" className="w-fit shrink-0 gap-2">
							<Switch
								id="recall-only-pending"
								checked={onlyPending}
								onCheckedChange={setOnlyPending}
							/>
							<AppFieldLabel
								htmlFor="recall-only-pending"
								className="text-sm font-normal whitespace-nowrap"
							>
								เฉพาะรอนัดหมาย
							</AppFieldLabel>
						</Field>
					</div>

					<Tabs
						value={activeTab}
						onValueChange={handleTabChange}
						className="flex flex-col gap-4"
					>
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
					</Tabs>
				</div>
			</AppSheetContent>
		</Sheet>
	);
}
