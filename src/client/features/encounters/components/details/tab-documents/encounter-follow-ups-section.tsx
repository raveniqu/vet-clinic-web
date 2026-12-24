import { CalendarClock, ExternalLink, Plus } from "lucide-react";
import { EncounterFollowUpCard } from "#/client/features/encounters/components/details/tab-documents/encounter-follow-up-card";
import { EncounterFollowUpItemProvider } from "#/client/features/encounters/contexts/encounter-follow-up-item.context";
import { useEncounterFollowUpsSection } from "#/client/features/encounters/hooks/use-encounter-follow-ups-section";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardDescription,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import {
	AppButtonLink,
	BUTTON_TRANSLUCENT_HOVER,
} from "#/client/shared/components/app-link";
import {
	AppToggleGroup,
	AppToggleGroupItem,
} from "#/client/shared/components/app-toggle-group";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyTitle,
} from "#/client/shared/shadcn/components/ui/empty";
import { ItemGroup } from "#/client/shared/shadcn/components/ui/item";

export function EncounterFollowUpsSection() {
	const {
		capabilities,
		followUps,
		filteredFollowUps,
		followUpFilter,
		filterOptions,
		handleFilterChange,
		resetFilter,
		openCreateFollowUpSheet,
	} = useEncounterFollowUpsSection();

	return (
		<AppCard>
			<AppCardHeader>
				<AppCardTitle className="flex items-center gap-2">
					<CalendarClock className="size-4 text-primary" aria-hidden="true" />
					<span>รายการติดตามผลหลังการรักษา</span>
				</AppCardTitle>
				<AppCardDescription className="text-sm leading-relaxed">
					เชื่อมโยงโดยตรงกับรายการติดตามผลในหน้าตารางนัดหมาย สามารถส่งไปลงวัน-เวลานัด
					บันทึกเสร็จสิ้น หรือปิดรายการได้จากที่เดียว
				</AppCardDescription>
				<AppCardAction className="flex flex-wrap items-center gap-2">
					<AppButtonLink
						to="/appointments"
						search={{ mode: "appointment" }}
						size="sm"
						variant="ghost"
						className={BUTTON_TRANSLUCENT_HOVER}
					>
						<span>เปิดหน้าตารางนัดหมาย</span>
						<ExternalLink data-icon="inline-end" aria-hidden="true" />
					</AppButtonLink>

					{capabilities.canCreateFollowUp ? (
						<Button type="button" size="sm" onClick={openCreateFollowUpSheet}>
							<Plus data-icon="inline-start" aria-hidden="true" />
							<span>เพิ่มรายการติดตามผล</span>
						</Button>
					) : null}
				</AppCardAction>
			</AppCardHeader>

			<AppCardContent className="flex flex-col gap-4">
				{followUps.length > 0 ? (
					<AppToggleGroup
						size="sm"
						value={followUpFilter}
						onValueChange={handleFilterChange}
						aria-label="กรองรายการติดตามผลตามสถานะ"
					>
						{filterOptions.map((opt) => (
							<AppToggleGroupItem key={opt.value} value={opt.value}>
								{opt.label} ({opt.count})
							</AppToggleGroupItem>
						))}
					</AppToggleGroup>
				) : null}

				{filteredFollowUps.length === 0 ? (
					<Empty className="py-6">
						<EmptyHeader>
							<EmptyTitle>
								{followUps.length === 0
									? "ยังไม่มีรายการติดตามผลหลังรักษาในเคสนี้"
									: "ไม่พบรายการติดตามผลตามตัวกรองที่เลือก"}
							</EmptyTitle>
							<EmptyDescription className="leading-relaxed">
								{followUps.length === 0
									? capabilities.canCreateFollowUp
										? "เพิ่มรายการติดตามอาการ ตัดไหม ฟังผลตรวจ หรือโทรสอบถาม เพื่อให้ทีมหน้าเคาน์เตอร์นำไปลงเวลานัดหมายต่อได้ทันที"
										: "เคสนี้ยังไม่มีรายการติดตามผลหลังรักษาที่บันทึกไว้"
									: "ลองสลับตัวกรองกลับเป็นทั้งหมดเพื่อดูรายการที่มีอยู่"}
							</EmptyDescription>
						</EmptyHeader>
						{followUps.length > 0 ? (
							<EmptyContent>
								<Button
									type="button"
									size="sm"
									variant="outline"
									onClick={resetFilter}
								>
									แสดงรายการทั้งหมด
								</Button>
							</EmptyContent>
						) : capabilities.canCreateFollowUp ? (
							<EmptyContent>
								<Button
									type="button"
									size="sm"
									onClick={openCreateFollowUpSheet}
								>
									<Plus data-icon="inline-start" aria-hidden="true" />
									<span>เพิ่มรายการติดตามผลแรก</span>
								</Button>
							</EmptyContent>
						) : null}
					</Empty>
				) : (
					<ItemGroup className="gap-4">
						{filteredFollowUps.map((item) => (
							<EncounterFollowUpItemProvider
								key={item.followUpId}
								followUp={item}
							>
								<EncounterFollowUpCard />
							</EncounterFollowUpItemProvider>
						))}
					</ItemGroup>
				)}
			</AppCardContent>
		</AppCard>
	);
}
