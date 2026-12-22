import {
	ArrowUpRight,
	CheckCircle2,
	FileCheck2,
	HelpCircle,
	Stethoscope,
} from "lucide-react";
import { usePetVaccineBookContext } from "#/client/features/pets/contexts/pet-vaccine-book.context";
import { usePetVaccineActions } from "#/client/features/pets/hooks/use-pet-vaccine-actions";
import {
	GhostBadge,
	InfoBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import { AppSheetContent } from "#/client/shared/components/app-sheet";
import {
	formatCategoryLabel,
	formatVerificationLabel,
} from "#/client/shared/helpers/clinical-vaccine-display.helper";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import {
	Sheet,
	SheetDescription,
	SheetFooter,
	SheetHeader,
	SheetTitle,
} from "#/client/shared/shadcn/components/ui/sheet";
import { PetVaccineDetailBody } from "./pet-vaccine-detail-body";

export function PetVaccineDetailSheet() {
	const { selectedRecord, isDetailSheetOpen, closeRecordDetail } =
		usePetVaccineBookContext();
	const { onOpenMedicalRecord, onOpenEncounterRecord } = usePetVaccineActions();

	const encounterCode = selectedRecord?.encounterCode ?? null;

	return (
		<Sheet
			open={isDetailSheetOpen}
			onOpenChange={(open) => {
				if (!open) {
					closeRecordDetail();
				}
			}}
		>
			<AppSheetContent className="flex flex-col overflow-hidden p-0">
				<SheetHeader className="gap-2 pr-12">
					{selectedRecord ? (
						<div className="flex flex-wrap items-center gap-2">
							<GhostBadge>
								{formatCategoryLabel(selectedRecord.category)}
							</GhostBadge>
							{selectedRecord.vaccineCategory === "CORE" ? (
								<InfoBadge>วัคซีนหลัก (Core)</InfoBadge>
							) : selectedRecord.vaccineCategory === "NON_CORE" ? (
								<GhostBadge>วัคซีนทางเลือก (Non-core)</GhostBadge>
							) : null}
							{selectedRecord.verificationStatus === "VERIFIED_IN_CLINIC" ? (
								<SuccessBadge>
									<CheckCircle2 aria-hidden="true" />
									<span>
										{formatVerificationLabel(selectedRecord.verificationStatus)}
									</span>
								</SuccessBadge>
							) : selectedRecord.verificationStatus === "DOCUMENT_VERIFIED" ? (
								<InfoBadge>
									<FileCheck2 aria-hidden="true" />
									<span>
										{formatVerificationLabel(selectedRecord.verificationStatus)}
									</span>
								</InfoBadge>
							) : (
								<WarningBadge>
									<HelpCircle aria-hidden="true" />
									<span>
										{formatVerificationLabel(selectedRecord.verificationStatus)}
									</span>
								</WarningBadge>
							)}
						</div>
					) : null}

					<SheetTitle>
						{selectedRecord?.itemName ?? "รายละเอียดรายการป้องกันโรค"}
					</SheetTitle>
					<SheetDescription className="leading-relaxed">
						{selectedRecord
							? `ป้องกัน: ${selectedRecord.targetDiseases}`
							: "ข้อมูลรายละเอียดเชิงคลินิกและการตรวจสอบย้อนหลัง"}
					</SheetDescription>
				</SheetHeader>

				<Separator />

				<PetVaccineDetailBody />

				<Separator />

				<SheetFooter className="flex-col-reverse gap-2 sm:flex-row sm:justify-end">
					<Button
						type="button"
						variant="outline"
						className="min-h-10 sm:min-h-9"
						onClick={closeRecordDetail}
					>
						ปิดหน้าต่าง
					</Button>
					{encounterCode ? (
						<Button
							type="button"
							className="min-h-10 sm:min-h-9"
							onClick={() => onOpenEncounterRecord(encounterCode)}
						>
							<Stethoscope data-icon="inline-start" aria-hidden="true" />
							<span>เปิดเวชระเบียน ({encounterCode})</span>
							<ArrowUpRight data-icon="inline-end" aria-hidden="true" />
						</Button>
					) : (
						<Button
							type="button"
							className="min-h-10 sm:min-h-9"
							onClick={onOpenMedicalRecord}
						>
							<Stethoscope data-icon="inline-start" aria-hidden="true" />
							<span>ไปหน้าเวชระเบียน</span>
							<ArrowUpRight data-icon="inline-end" aria-hidden="true" />
						</Button>
					)}
				</SheetFooter>
			</AppSheetContent>
		</Sheet>
	);
}
