import { ExternalLink, Plus, Scissors } from "lucide-react";
import { EncounterSurgeryRecordCard } from "#/client/features/encounters/components/details/tab-surgery/encounter-surgery-record-card";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { EncounterSurgeryRecordItemProvider } from "#/client/features/encounters/contexts/encounter-surgery-record-item.context";
import { useEncounterSurgeryRecordsSection } from "#/client/features/encounters/hooks/use-encounter-surgery-records-section";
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
	EmptyDescription,
	EmptyHeader,
	EmptyTitle,
} from "#/client/shared/shadcn/components/ui/empty";
import { ItemGroup } from "#/client/shared/shadcn/components/ui/item";

export function EncounterSurgeryRecordsSection() {
	const { highlightId } = useEncounterDetailContext();
	const {
		totalSurgeriesCount,
		filteredSurgeries,
		surgeryFilter,
		filterOptions,
		handleFilterChange,
		canStartSurgery,
		openStartSurgerySheet,
	} = useEncounterSurgeryRecordsSection();

	return (
		<AppCard>
			<AppCardHeader>
				<AppCardTitle className="flex items-center gap-2">
					<Scissors className="size-4 text-primary" aria-hidden="true" />
					<span>บันทึกการผ่าตัด หัตถการ และเฝ้าระวังระหว่างวางยาสลบ</span>
				</AppCardTitle>
				<AppCardDescription className="text-sm leading-relaxed">
					บันทึกขั้นตอนการผ่าตัด สัญญาณชีพระหว่างวางยาสลบและพักฟื้น (แบบไป-กลับ ไม่รับสัตว์ค้างคืน)
					รวมถึงการจำหน่ายกลับบ้านหรือส่งต่อโรงพยาบาลสัตว์
				</AppCardDescription>
				<AppCardAction className="flex flex-wrap items-center gap-2">
					<AppButtonLink
						to="/surgeries"
						size="sm"
						variant="ghost"
						className={BUTTON_TRANSLUCENT_HOVER}
					>
						<span>เปิดตารางห้องผ่าตัด</span>
						<ExternalLink data-icon="inline-end" aria-hidden="true" />
					</AppButtonLink>

					{canStartSurgery ? (
						<Button type="button" size="sm" onClick={openStartSurgerySheet}>
							<Plus data-icon="inline-start" aria-hidden="true" />
							<span>เริ่มบันทึกการผ่าตัดหรือหัตถการ</span>
						</Button>
					) : null}
				</AppCardAction>
			</AppCardHeader>

			<AppCardContent className="flex flex-col gap-4">
				{totalSurgeriesCount > 0 ? (
					<AppToggleGroup
						size="sm"
						value={surgeryFilter}
						onValueChange={handleFilterChange}
						aria-label="กรองรายการผ่าตัดตามสถานะ"
					>
						{filterOptions.map((opt) => (
							<AppToggleGroupItem key={opt.value} value={opt.value}>
								{opt.label}
							</AppToggleGroupItem>
						))}
					</AppToggleGroup>
				) : null}

				{filteredSurgeries.length === 0 ? (
					<Empty className="py-6">
						<EmptyHeader>
							<EmptyTitle>
								{totalSurgeriesCount === 0
									? "ยังไม่มีบันทึกการผ่าตัดหรือหัตถการในเคสนี้"
									: "ไม่พบรายการผ่าตัดที่ตรงกับตัวกรองสถานะ"}
							</EmptyTitle>
							<EmptyDescription className="leading-relaxed">
								{totalSurgeriesCount === 0
									? "เมื่อเตรียมใบยินยอมและประเมินความพร้อมเรียบร้อยแล้ว กดเริ่มบันทึกการผ่าตัดเพื่อติดตามสัญญาณชีพระหว่างวางยาสลบได้ทันที"
									: "ลองเปลี่ยนตัวกรองสถานะเพื่อดูรายการอื่นในเคสนี้"}
							</EmptyDescription>
						</EmptyHeader>
					</Empty>
				) : (
					<ItemGroup className="gap-4">
						{filteredSurgeries.map((surgery) => (
							<EncounterSurgeryRecordItemProvider
								key={surgery.surgeryRecordId}
								surgery={surgery}
								isHighlighted={highlightId === surgery.surgeryRecordId}
							>
								<EncounterSurgeryRecordCard />
							</EncounterSurgeryRecordItemProvider>
						))}
					</ItemGroup>
				)}
			</AppCardContent>
		</AppCard>
	);
}
