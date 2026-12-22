import {
	CheckCircle2,
	ChevronRight,
	FileCheck2,
	HelpCircle,
	PackageCheck,
	TriangleAlert,
} from "lucide-react";
import { usePetVaccineBookContext } from "#/client/features/pets/contexts/pet-vaccine-book.context";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import {
	formatCategoryLabel,
	formatDispensedInventorySummary,
	formatShortThaiDate,
	formatSourceLabel,
} from "#/client/shared/helpers/clinical-vaccine-display.helper";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";

export function PetVaccineHistoryMobileList() {
	const { paginatedHistory, openRecordDetail } = usePetVaccineBookContext();

	return (
		<ItemGroup className="gap-4">
			{paginatedHistory.map((record) => (
				<Item
					key={record.recordId}
					variant="outline"
					render={
						<button
							type="button"
							onClick={() => openRecordDetail(record.recordId)}
						/>
					}
					className="w-full cursor-pointer flex-col items-stretch gap-2 text-left hover:bg-muted/40"
				>
					<div className="flex flex-wrap items-center justify-between gap-2">
						<time
							dateTime={record.administeredDate}
							className="text-sm font-medium text-muted-foreground tabular-nums"
						>
							{formatShortThaiDate(record.administeredDate)}
						</time>
						<div className="flex flex-wrap items-center gap-2">
							<GhostBadge>{formatCategoryLabel(record.category)}</GhostBadge>
							{record.verificationStatus === "VERIFIED_IN_CLINIC" ? (
								<SuccessBadge>
									<CheckCircle2 aria-hidden="true" />
									<span>{formatSourceLabel(record.source)}</span>
								</SuccessBadge>
							) : record.verificationStatus === "DOCUMENT_VERIFIED" ? (
								<InfoBadge>
									<FileCheck2 aria-hidden="true" />
									<span>ยืนยันสมุด</span>
								</InfoBadge>
							) : (
								<WarningBadge>
									<HelpCircle aria-hidden="true" />
									<span>รอยืนยัน</span>
								</WarningBadge>
							)}
						</div>
					</div>

					<ItemContent className="gap-2">
						<ItemTitle className="flex-wrap gap-2 p-px text-foreground">
							<span className="text-base">{record.itemName}</span>
							{record.adverseReactionObserved ? (
								<NegativeBadge>
									<TriangleAlert aria-hidden="true" />
									<span>อาการข้างเคียง</span>
								</NegativeBadge>
							) : null}
						</ItemTitle>
						<ItemDescription className="leading-relaxed">
							{record.targetDiseases}
						</ItemDescription>
						{record.dispensingNumber ? (
							<div className="flex flex-wrap items-center gap-2">
								<GhostBadge className="font-mono tabular-nums">
									<PackageCheck aria-hidden="true" />
									<span>{formatDispensedInventorySummary(record)}</span>
								</GhostBadge>
							</div>
						) : null}
					</ItemContent>

					<div className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
						<span className="truncate">
							{record.responsibleVetName ??
								record.externalClinicName ??
								"เจ้าของแจ้งด้วยตนเอง"}
						</span>
						<span className="flex shrink-0 items-center gap-2 font-medium text-primary">
							<span>รายละเอียด</span>
							<ChevronRight className="size-4" aria-hidden="true" />
						</span>
					</div>
				</Item>
			))}
		</ItemGroup>
	);
}
