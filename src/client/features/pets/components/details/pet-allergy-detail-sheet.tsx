import {
	Activity,
	AlertCircle,
	ArrowUpRight,
	CheckCircle2,
	HelpCircle,
	Info,
	OctagonAlert,
	Stethoscope,
} from "lucide-react";
import {
	formatAllergySeverityLabel,
	formatAllergyTypeLabel,
	formatAllergyVerificationLabel,
	formatConditionSeverityLabel,
	formatConditionStatusLabel,
	formatDataSourceLabel,
	formatSafetyLongDate,
	usePetAllergyRecordsContext,
} from "#/client/features/pets/contexts/pet-allergy-records.context";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import { AppSheetContent } from "#/client/shared/components/app-sheet";
import {
	Alert,
	AlertDescription,
	AlertTitle,
} from "#/client/shared/shadcn/components/ui/alert";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import {
	Sheet,
	SheetDescription,
	SheetFooter,
	SheetHeader,
	SheetTitle,
} from "#/client/shared/shadcn/components/ui/sheet";

export function PetAllergyDetailSheet() {
	const {
		selectedDetail,
		isDetailSheetOpen,
		closeDetailSheet,
		onOpenMedicalRecord,
		onOpenEncounterRecord,
	} = usePetAllergyRecordsContext();

	const encounterCode = selectedDetail?.data.encounterCode ?? null;

	return (
		<Sheet
			open={isDetailSheetOpen}
			onOpenChange={(open) => {
				if (!open) {
					closeDetailSheet();
				}
			}}
		>
			<AppSheetContent className="flex flex-col overflow-hidden p-0">
				<SheetHeader className="gap-2 pr-12">
					{selectedDetail?.kind === "ALLERGY" ? (
						<div className="flex flex-wrap items-center gap-2">
							{selectedDetail.data.severity === "LIFE_THREATENING" ||
							selectedDetail.data.severity === "SEVERE" ? (
								<NegativeBadge>
									<OctagonAlert aria-hidden="true" />
									<span>
										{formatAllergySeverityLabel(selectedDetail.data.severity)}
									</span>
								</NegativeBadge>
							) : selectedDetail.data.severity === "MODERATE" ? (
								<WarningBadge>
									<AlertCircle aria-hidden="true" />
									<span>
										{formatAllergySeverityLabel(selectedDetail.data.severity)}
									</span>
								</WarningBadge>
							) : (
								<InfoBadge>
									<span>
										{formatAllergySeverityLabel(selectedDetail.data.severity)}
									</span>
								</InfoBadge>
							)}
							<GhostBadge>
								{formatAllergyTypeLabel(selectedDetail.data.allergyType)}
							</GhostBadge>
							{selectedDetail.data.verificationStatus === "CONFIRMED" ? (
								<SuccessBadge>
									<CheckCircle2 aria-hidden="true" />
									<span>
										{formatAllergyVerificationLabel(
											selectedDetail.data.verificationStatus,
										)}
									</span>
								</SuccessBadge>
							) : selectedDetail.data.verificationStatus === "SUSPECTED" ? (
								<WarningBadge>
									<HelpCircle aria-hidden="true" />
									<span>
										{formatAllergyVerificationLabel(
											selectedDetail.data.verificationStatus,
										)}
									</span>
								</WarningBadge>
							) : (
								<GhostBadge>
									{formatAllergyVerificationLabel(
										selectedDetail.data.verificationStatus,
									)}
								</GhostBadge>
							)}
						</div>
					) : selectedDetail?.kind === "CONDITION" ? (
						<div className="flex flex-wrap items-center gap-2">
							{selectedDetail.data.conditionStatus === "ACTIVE" ? (
								<NegativeBadge>
									<Activity aria-hidden="true" />
									<span>
										{formatConditionStatusLabel(
											selectedDetail.data.conditionStatus,
										)}
									</span>
								</NegativeBadge>
							) : selectedDetail.data.conditionStatus === "SUSPECTED" ? (
								<WarningBadge>
									<HelpCircle aria-hidden="true" />
									<span>
										{formatConditionStatusLabel(
											selectedDetail.data.conditionStatus,
										)}
									</span>
								</WarningBadge>
							) : selectedDetail.data.conditionStatus === "CONTROLLED" ? (
								<InfoBadge>
									<CheckCircle2 aria-hidden="true" />
									<span>
										{formatConditionStatusLabel(
											selectedDetail.data.conditionStatus,
										)}
									</span>
								</InfoBadge>
							) : (
								<GhostBadge>
									{formatConditionStatusLabel(
										selectedDetail.data.conditionStatus,
									)}
								</GhostBadge>
							)}
							<GhostBadge>
								ความรุนแรง:{" "}
								{formatConditionSeverityLabel(selectedDetail.data.severity)}
							</GhostBadge>
						</div>
					) : null}

					<SheetTitle>
						{selectedDetail?.kind === "ALLERGY"
							? selectedDetail.data.allergenName
							: selectedDetail?.kind === "CONDITION"
								? selectedDetail.data.conditionName
								: "รายละเอียดข้อมูลความปลอดภัยทางคลินิก"}
					</SheetTitle>

					<SheetDescription className="leading-relaxed">
						{selectedDetail?.kind === "ALLERGY"
							? (selectedDetail.data.relatedProductName ??
								"ข้อมูลประวัติการแพ้และอาการที่พบทางคลินิก")
							: selectedDetail?.kind === "CONDITION"
								? "ข้อมูลโรคประจำตัว แนวทางการดูแล และข้อจำกัดในการรักษา"
								: "ตรวจสอบรายละเอียดทางคลินิกและแหล่งที่มาของข้อมูล"}
					</SheetDescription>
				</SheetHeader>

				<Separator />

				{selectedDetail?.kind === "ALLERGY" ? (
					<div className="flex flex-1 flex-col gap-6 overflow-y-auto p-6">
						{selectedDetail.data.severity === "LIFE_THREATENING" ||
						selectedDetail.data.severity === "SEVERE" ? (
							<Alert variant="destructive">
								<OctagonAlert aria-hidden="true" />
								<AlertTitle>
									ความเสี่ยงระดับ
									{formatAllergySeverityLabel(selectedDetail.data.severity)}
								</AlertTitle>
								<AlertDescription className="leading-relaxed">
									ต้องแจ้งเตือนสัตวแพทย์และห้องยาทุกครั้งก่อนสั่งจ่ายยาหรือทำหัตถการที่อาจเกี่ยวข้องกับสารนี้
								</AlertDescription>
							</Alert>
						) : null}

						{selectedDetail.data.verificationStatus === "SUSPECTED" ? (
							<Alert>
								<HelpCircle aria-hidden="true" />
								<AlertTitle>สถานะสงสัย / รอสัตวแพทย์ยืนยัน</AlertTitle>
								<AlertDescription className="leading-relaxed">
									รายการนี้ยังไม่ผ่านการยืนยันทางคลินิกอย่างเป็นทางการ
									ควรซักประวัติเพิ่มเติมในห้องตรวจเพื่อยืนยันหรือยกเลิกสถานะ
								</AlertDescription>
							</Alert>
						) : null}

						{selectedDetail.data.refutedOrResolvedReason ? (
							<Alert>
								<Info aria-hidden="true" />
								<AlertTitle>
									เหตุผลการเปลี่ยนสถานะ (
									{formatAllergyVerificationLabel(
										selectedDetail.data.verificationStatus,
									)}
									)
								</AlertTitle>
								<AlertDescription className="leading-relaxed">
									{selectedDetail.data.refutedOrResolvedReason}
								</AlertDescription>
							</Alert>
						) : null}

						<section className="flex flex-col gap-2">
							<h3 className="text-sm font-semibold text-foreground">
								อาการและปฏิกิริยาที่พบ
							</h3>
							<p className="text-sm leading-relaxed text-muted-foreground">
								{selectedDetail.data.reactionDescription}
							</p>
						</section>

						<Separator />

						<section className="flex flex-col gap-3">
							<h3 className="text-sm font-semibold text-foreground">
								แหล่งที่มาและการยืนยันข้อมูล
							</h3>
							<ItemGroup className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
								<Item size="xs" className="p-0">
									<ItemContent>
										<ItemDescription className="text-xs">
											แหล่งข้อมูล
										</ItemDescription>
										<ItemTitle>
											{formatDataSourceLabel(selectedDetail.data.dataSource)}
										</ItemTitle>
									</ItemContent>
								</Item>

								<Item size="xs" className="p-0">
									<ItemContent>
										<ItemDescription className="text-xs">
											วันที่เริ่มพบอาการ
										</ItemDescription>
										<ItemTitle className="tabular-nums">
											{selectedDetail.data.identifiedDate ? (
												<time dateTime={selectedDetail.data.identifiedDate}>
													{formatSafetyLongDate(
														selectedDetail.data.identifiedDate,
													)}
												</time>
											) : (
												"ไม่ระบุวันที่"
											)}
										</ItemTitle>
									</ItemContent>
								</Item>

								<Item size="xs" className="p-0">
									<ItemContent>
										<ItemDescription className="text-xs">
											ผู้บันทึกข้อมูล
										</ItemDescription>
										<ItemTitle>{selectedDetail.data.recordedByName}</ItemTitle>
									</ItemContent>
								</Item>

								<Item size="xs" className="p-0">
									<ItemContent>
										<ItemDescription className="text-xs">
											สัตวแพทย์ผู้ยืนยัน / ทบทวน
										</ItemDescription>
										<ItemTitle>
											{selectedDetail.data.verifiedByName ?? "ยังไม่ยืนยัน"}
										</ItemTitle>
									</ItemContent>
								</Item>

								<Item size="xs" className="p-0">
									<ItemContent>
										<ItemDescription className="text-xs">
											วันที่ยืนยันล่าสุด
										</ItemDescription>
										<ItemTitle className="tabular-nums">
											{selectedDetail.data.verifiedAt ? (
												<time dateTime={selectedDetail.data.verifiedAt}>
													{formatSafetyLongDate(selectedDetail.data.verifiedAt)}
												</time>
											) : (
												"—"
											)}
										</ItemTitle>
									</ItemContent>
								</Item>

								<Item size="xs" className="p-0">
									<ItemContent>
										<ItemDescription className="text-xs">
											รหัสเวชระเบียน (Encounter)
										</ItemDescription>
										<ItemTitle className="font-mono tabular-nums">
											{selectedDetail.data.encounterCode ?? "—"}
										</ItemTitle>
									</ItemContent>
								</Item>
							</ItemGroup>
						</section>

						{selectedDetail.data.notes ? (
							<>
								<Separator />
								<section className="flex flex-col gap-2">
									<h3 className="text-sm font-semibold text-foreground">
										ข้อควรระวังและหมายเหตุเพิ่มเติม
									</h3>
									<p className="text-sm leading-relaxed text-muted-foreground">
										{selectedDetail.data.notes}
									</p>
								</section>
							</>
						) : null}
					</div>
				) : selectedDetail?.kind === "CONDITION" ? (
					<div className="flex flex-1 flex-col gap-6 overflow-y-auto p-6">
						{selectedDetail.data.resolvedReason ? (
							<Alert>
								<Info aria-hidden="true" />
								<AlertTitle>บันทึกการปิดภาวะโรค</AlertTitle>
								<AlertDescription className="leading-relaxed">
									{selectedDetail.data.resolvedReason}
								</AlertDescription>
							</Alert>
						) : null}

						<section className="flex flex-col gap-2">
							<h3 className="text-sm font-semibold text-foreground">
								แนวทางการดูแลต่อเนื่องและข้อจำกัดทางการแพทย์
							</h3>
							<p className="text-sm leading-relaxed text-muted-foreground">
								{selectedDetail.data.managementNotes}
							</p>
						</section>

						<Separator />

						<section className="flex flex-col gap-3">
							<h3 className="text-sm font-semibold text-foreground">
								ข้อมูลการวินิจฉัยและแหล่งที่มา
							</h3>
							<ItemGroup className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
								<Item size="xs" className="p-0">
									<ItemContent>
										<ItemDescription className="text-xs">
											แหล่งข้อมูล
										</ItemDescription>
										<ItemTitle>
											{formatDataSourceLabel(selectedDetail.data.dataSource)}
										</ItemTitle>
									</ItemContent>
								</Item>

								<Item size="xs" className="p-0">
									<ItemContent>
										<ItemDescription className="text-xs">
											วันที่เริ่มวินิจฉัย
										</ItemDescription>
										<ItemTitle className="tabular-nums">
											{selectedDetail.data.diagnosedDate ? (
												<time dateTime={selectedDetail.data.diagnosedDate}>
													{formatSafetyLongDate(
														selectedDetail.data.diagnosedDate,
													)}
												</time>
											) : (
												"ไม่ระบุวันที่"
											)}
										</ItemTitle>
									</ItemContent>
								</Item>

								{selectedDetail.data.externalClinicName ? (
									<Item size="xs" className="p-0 sm:col-span-2">
										<ItemContent>
											<ItemDescription className="text-xs">
												สถานพยาบาลเดิมที่วินิจฉัย
											</ItemDescription>
											<ItemTitle>
												{selectedDetail.data.externalClinicName}
											</ItemTitle>
										</ItemContent>
									</Item>
								) : (
									<Item size="xs" className="p-0">
										<ItemContent>
											<ItemDescription className="text-xs">
												สัตวแพทย์ผู้วินิจฉัย
											</ItemDescription>
											<ItemTitle>
												{selectedDetail.data.diagnosedByName ?? "—"}
											</ItemTitle>
										</ItemContent>
									</Item>
								)}

								<Item size="xs" className="p-0">
									<ItemContent>
										<ItemDescription className="text-xs">
											ผู้บันทึกข้อมูล
										</ItemDescription>
										<ItemTitle>{selectedDetail.data.recordedByName}</ItemTitle>
									</ItemContent>
								</Item>

								<Item size="xs" className="p-0">
									<ItemContent>
										<ItemDescription className="text-xs">
											รหัสเวชระเบียน (Encounter)
										</ItemDescription>
										<ItemTitle className="font-mono tabular-nums">
											{selectedDetail.data.encounterCode ?? "—"}
										</ItemTitle>
									</ItemContent>
								</Item>
							</ItemGroup>
						</section>
					</div>
				) : null}

				<Separator />

				<SheetFooter className="flex-col-reverse gap-2 sm:flex-row sm:justify-end">
					<Button
						type="button"
						variant="outline"
						className="min-h-10 sm:min-h-9"
						onClick={closeDetailSheet}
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
