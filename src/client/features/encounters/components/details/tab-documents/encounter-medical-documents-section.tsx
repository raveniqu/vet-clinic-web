import { FilePlus2, FileText, Sparkles } from "lucide-react";
import { EncounterMedicalDocumentCard } from "#/client/features/encounters/components/details/tab-documents/encounter-medical-document-card";
import { EncounterMedicalDocumentItemProvider } from "#/client/features/encounters/contexts/encounter-medical-document-item.context";
import { useEncounterMedicalDocumentsSection } from "#/client/features/encounters/hooks/use-encounter-medical-documents-section";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardDescription,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyTitle,
} from "#/client/shared/shadcn/components/ui/empty";
import { ItemGroup } from "#/client/shared/shadcn/components/ui/item";

export function EncounterMedicalDocumentsSection() {
	const {
		capabilities,
		medicalDocuments,
		openAutoReferralSheet,
		openCreateDocumentSheet,
	} = useEncounterMedicalDocumentsSection();

	return (
		<AppCard>
			<AppCardHeader>
				<AppCardTitle className="flex items-center gap-2">
					<FileText className="size-4 text-primary" aria-hidden="true" />
					<span>เอกสารทางการแพทย์ ({medicalDocuments.length} ฉบับ)</span>
				</AppCardTitle>
				<AppCardDescription className="text-sm leading-relaxed">
					ระบบดึงข้อมูลการรักษา สัญญาณชีพ ยาที่ใช้ และผลตรวจล่าสุดมาจัดร่างให้อัตโนมัติครบทั้ง 5
					ประเภท พร้อมบันทึกเลขที่ใบอนุญาตประกอบวิชาชีพการสัตวแพทย์ ณ วันที่ออกเอกสาร
				</AppCardDescription>
				{capabilities.canIssueMedicalDocument ? (
					<AppCardAction className="flex flex-wrap items-center gap-2">
						<Button
							type="button"
							size="sm"
							variant="outline"
							className={BUTTON_TRANSLUCENT_HOVER}
							onClick={openAutoReferralSheet}
						>
							<Sparkles data-icon="inline-start" aria-hidden="true" />
							<span>ออกใบส่งตัวอัตโนมัติ</span>
						</Button>

						<Button type="button" size="sm" onClick={openCreateDocumentSheet}>
							<FilePlus2 data-icon="inline-start" aria-hidden="true" />
							<span>ออกเอกสารทางการแพทย์</span>
						</Button>
					</AppCardAction>
				) : null}
			</AppCardHeader>

			<AppCardContent className="flex flex-col gap-4">
				{medicalDocuments.length === 0 ? (
					<Empty className="py-6">
						<EmptyHeader>
							<EmptyTitle>ยังไม่มีเอกสารทางการแพทย์ที่ออกในเคสนี้</EmptyTitle>
							<EmptyDescription className="leading-relaxed">
								{capabilities.canIssueMedicalDocument
									? "สามารถออกใบส่งตัวอัตโนมัติ สรุปการรักษา ใบรับรองสุขภาพ ใบรับรองวัคซีน หรือรายงานประวัติการรักษาได้ทันที"
									: "เมื่อสัตวแพทย์ออกเอกสารทางการแพทย์ในเคสนี้ รายการเอกสารสำหรับตรวจสอบและสั่งพิมพ์จะปรากฏที่นี่"}
							</EmptyDescription>
						</EmptyHeader>
						{capabilities.canIssueMedicalDocument ? (
							<EmptyContent className="flex flex-wrap justify-center gap-2">
								<Button
									type="button"
									size="sm"
									variant="outline"
									onClick={openAutoReferralSheet}
								>
									<Sparkles data-icon="inline-start" aria-hidden="true" />
									<span>ออกใบส่งตัวอัตโนมัติ</span>
								</Button>
								<Button
									type="button"
									size="sm"
									onClick={openCreateDocumentSheet}
								>
									<FilePlus2 data-icon="inline-start" aria-hidden="true" />
									<span>ออกเอกสารทางการแพทย์</span>
								</Button>
							</EmptyContent>
						) : null}
					</Empty>
				) : (
					<ItemGroup className="gap-4">
						{medicalDocuments.map((doc) => (
							<EncounterMedicalDocumentItemProvider
								key={doc.documentId}
								document={doc}
							>
								<EncounterMedicalDocumentCard />
							</EncounterMedicalDocumentItemProvider>
						))}
					</ItemGroup>
				)}
			</AppCardContent>
		</AppCard>
	);
}
