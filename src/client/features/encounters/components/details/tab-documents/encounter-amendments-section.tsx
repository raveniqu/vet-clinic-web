import { FilePenLine, Lock, Plus } from "lucide-react";
import { EncounterAmendmentCard } from "#/client/features/encounters/components/details/tab-documents/encounter-amendment-card";
import { EncounterAmendmentItemProvider } from "#/client/features/encounters/contexts/encounter-amendment-item.context";
import { useEncounterAmendmentsSection } from "#/client/features/encounters/hooks/use-encounter-amendments-section";
import { AppAlert } from "#/client/shared/components/app-alert";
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

export function EncounterAmendmentsSection() {
	const {
		isClosed,
		isCancelled,
		canCreateAmendment,
		amendments,
		openAmendmentSheet,
		jumpToClinicalTab,
		jumpToSafetyTab,
		jumpToMedicationsTab,
		jumpToDiagnosticsTab,
		jumpToSurgeryTab,
	} = useEncounterAmendmentsSection();

	return (
		<AppCard>
			<AppCardHeader>
				<AppCardTitle className="flex items-center gap-2">
					{isClosed ? (
						<FilePenLine className="size-4 text-primary" aria-hidden="true" />
					) : (
						<Lock className="size-4 text-muted-foreground" aria-hidden="true" />
					)}
					<span>บันทึกแก้ไขเวชระเบียนย้อนหลัง ({amendments.length} รายการ)</span>
				</AppCardTitle>
				<AppCardDescription className="text-sm leading-relaxed">
					ใช้หลักการบันทึกต่อท้ายแบบถาวรหลังปิดเคส โดยไม่แก้ไขหรือลบทับข้อมูลเวชระเบียนเดิม
					เพื่อคงประวัติการรักษาที่ตรวจสอบย้อนหลังได้ครบถ้วน
				</AppCardDescription>
				{canCreateAmendment ? (
					<AppCardAction>
						<Button type="button" size="sm" onClick={openAmendmentSheet}>
							<Plus data-icon="inline-start" aria-hidden="true" />
							<span>บันทึกแก้ไขเพิ่มเติม</span>
						</Button>
					</AppCardAction>
				) : null}
			</AppCardHeader>

			<AppCardContent className="flex flex-col gap-4">
				{!isClosed && !isCancelled ? (
					<AppAlert
						alertType="info"
						title="เคสนี้ยังไม่ปิด — สามารถกลับไปแก้ไขเวชระเบียนได้โดยตรง"
						description="ก่อนลงนามปิดเคส คุณสามารถแก้ไขสัญญาณชีพ บันทึกการตรวจ คำวินิจฉัย ยา และหัตถการได้โดยตรงในแต่ละแท็บ ส่วนบันทึกแก้ไขเพิ่มเติมถาวรจะปลดล็อกให้อัตโนมัติหลังลงนามปิดเคส"
						actions={
							<div className="flex flex-wrap gap-2">
								<Button
									type="button"
									size="xs"
									variant="outline"
									className={BUTTON_TRANSLUCENT_HOVER}
									onClick={jumpToClinicalTab}
								>
									ไปแท็บตรวจรักษาและวินิจฉัย
								</Button>
								<Button
									type="button"
									size="xs"
									variant="outline"
									className={BUTTON_TRANSLUCENT_HOVER}
									onClick={jumpToSafetyTab}
								>
									ไปแท็บความปลอดภัย
								</Button>
								<Button
									type="button"
									size="xs"
									variant="outline"
									className={BUTTON_TRANSLUCENT_HOVER}
									onClick={jumpToMedicationsTab}
								>
									ไปแท็บยาและเวชภัณฑ์
								</Button>
								<Button
									type="button"
									size="xs"
									variant="outline"
									className={BUTTON_TRANSLUCENT_HOVER}
									onClick={jumpToDiagnosticsTab}
								>
									ไปแท็บแล็บและภาพ
								</Button>
								<Button
									type="button"
									size="xs"
									variant="outline"
									className={BUTTON_TRANSLUCENT_HOVER}
									onClick={jumpToSurgeryTab}
								>
									ไปแท็บผ่าตัดและใบยินยอม
								</Button>
							</div>
						}
					/>
				) : null}

				{amendments.length === 0 ? (
					isClosed ? (
						<Empty className="py-6">
							<EmptyHeader>
								<EmptyTitle>ยังไม่มีบันทึกแก้ไขเพิ่มเติมหลังปิดเคส</EmptyTitle>
								<EmptyDescription className="leading-relaxed">
									{canCreateAmendment
										? "หากได้รับผลตรวจทางห้องปฏิบัติการเพิ่มเติม หรือมีคำแนะนำเพิ่มเติมให้เจ้าของสัตว์ สามารถเพิ่มบันทึกต่อท้ายถาวรได้ที่นี่"
										: "ยังไม่มีรายการบันทึกแก้ไขเพิ่มเติมย้อนหลังในเคสนี้"}
								</EmptyDescription>
							</EmptyHeader>
							{canCreateAmendment ? (
								<EmptyContent>
									<Button type="button" size="sm" onClick={openAmendmentSheet}>
										<Plus data-icon="inline-start" aria-hidden="true" />
										<span>บันทึกแก้ไขเพิ่มเติมแรก</span>
									</Button>
								</EmptyContent>
							) : null}
						</Empty>
					) : null
				) : (
					<ItemGroup className="gap-4">
						{amendments.map((item) => (
							<EncounterAmendmentItemProvider
								key={item.amendmentId}
								amendment={item}
							>
								<EncounterAmendmentCard />
							</EncounterAmendmentItemProvider>
						))}
					</ItemGroup>
				)}
			</AppCardContent>
		</AppCard>
	);
}
