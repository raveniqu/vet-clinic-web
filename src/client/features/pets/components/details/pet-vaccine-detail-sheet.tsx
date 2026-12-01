import {
	ArrowUpRight,
	CheckCircle2,
	FileCheck2,
	FileImage,
	HelpCircle,
	Stethoscope,
	TriangleAlert,
} from "lucide-react";
import {
	formatCategoryLabel,
	formatLongThaiDate,
	formatRouteLabel,
	formatVerificationLabel,
	usePetVaccineBookContext,
} from "#/client/features/pets/contexts/pet-vaccine-book.context";
import {
	GhostBadge,
	InfoBadge,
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
	ItemMedia,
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

export function PetVaccineDetailSheet() {
	const {
		selectedRecord,
		isDetailSheetOpen,
		closeRecordDetail,
		onOpenMedicalRecord,
		onOpenEncounterRecord,
		onPreviewAttachment,
	} = usePetVaccineBookContext();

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

				{selectedRecord ? (
					<div className="flex flex-1 flex-col gap-6 overflow-y-auto p-6">
						{selectedRecord.adverseReactionObserved ? (
							<Alert variant="destructive">
								<TriangleAlert aria-hidden="true" />
								<AlertTitle>พบอาการไม่พึงประสงค์หลังรับบริการ</AlertTitle>
								<AlertDescription className="leading-relaxed">
									{selectedRecord.adverseReactionSummary ??
										"มีบันทึกปฏิกิริยาหลังรับวัคซีน กรุณาตรวจสอบรายละเอียดในเวชระเบียน"}
								</AlertDescription>
							</Alert>
						) : null}

						{selectedRecord.source === "OWNER_REPORTED" ? (
							<Alert>
								<HelpCircle aria-hidden="true" />
								<AlertTitle>ข้อมูลจากคำบอกเล่าของเจ้าของ (รอยืนยัน)</AlertTitle>
								<AlertDescription className="leading-relaxed">
									รายการนี้ยังไม่มีสมุดวัคซีนหรือเอกสารยืนยันจากสถานพยาบาล
									ควรตรวจสอบเพิ่มเติมในห้องตรวจก่อนใช้อ้างอิงทางการแพทย์
								</AlertDescription>
							</Alert>
						) : null}

						<section className="flex flex-col gap-3">
							<h3 className="text-sm font-semibold text-foreground">
								ข้อมูลการรับบริการและทางคลินิก
							</h3>
							<ItemGroup className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
								<Item size="xs" className="p-0">
									<ItemContent>
										<ItemDescription className="text-xs">
											วันที่ได้รับ
										</ItemDescription>
										<ItemTitle className="tabular-nums">
											<time dateTime={selectedRecord.administeredDate}>
												{formatLongThaiDate(selectedRecord.administeredDate)}
											</time>
										</ItemTitle>
									</ItemContent>
								</Item>

								<Item size="xs" className="p-0">
									<ItemContent>
										<ItemDescription className="text-xs">
											กำหนดรับครั้งถัดไป
										</ItemDescription>
										<ItemTitle className="tabular-nums">
											{selectedRecord.nextDueDate ? (
												<time dateTime={selectedRecord.nextDueDate}>
													{formatLongThaiDate(selectedRecord.nextDueDate)}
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
											ปริมาณ / ขนาดที่ให้
										</ItemDescription>
										<ItemTitle>{selectedRecord.doseVolume ?? "—"}</ItemTitle>
									</ItemContent>
								</Item>

								<Item size="xs" className="p-0">
									<ItemContent>
										<ItemDescription className="text-xs">
											วิธีการให้
										</ItemDescription>
										<ItemTitle>
											{formatRouteLabel(selectedRecord.route)}
										</ItemTitle>
									</ItemContent>
								</Item>

								{selectedRecord.category === "VACCINE" ||
								selectedRecord.injectionSite ? (
									<Item size="xs" className="p-0 sm:col-span-2">
										<ItemContent>
											<ItemDescription className="text-xs">
												ตำแหน่งที่ฉีด
											</ItemDescription>
											<ItemTitle>
												{selectedRecord.injectionSite ?? "ไม่ระบุตำแหน่ง"}
											</ItemTitle>
										</ItemContent>
									</Item>
								) : null}
							</ItemGroup>
						</section>

						<Separator />

						<section className="flex flex-col gap-3">
							<h3 className="text-sm font-semibold text-foreground">
								การตรวจสอบย้อนกลับผลิตภัณฑ์ (Traceability)
							</h3>
							<ItemGroup className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
								<Item size="xs" className="p-0">
									<ItemContent>
										<ItemDescription className="text-xs">
											หมายเลขล็อต (Lot Number)
										</ItemDescription>
										<ItemTitle className="font-mono tabular-nums">
											{selectedRecord.lotNumber ?? "—"}
										</ItemTitle>
									</ItemContent>
								</Item>

								<Item size="xs" className="p-0">
									<ItemContent>
										<ItemDescription className="text-xs">
											วันหมดอายุของล็อต
										</ItemDescription>
										<ItemTitle className="tabular-nums">
											{selectedRecord.expiryDate ? (
												<time dateTime={selectedRecord.expiryDate}>
													{formatLongThaiDate(selectedRecord.expiryDate)}
												</time>
											) : (
												"—"
											)}
										</ItemTitle>
									</ItemContent>
								</Item>

								<Item size="xs" className="p-0 sm:col-span-2">
									<ItemContent>
										<ItemDescription className="text-xs">
											บริษัทผู้ผลิต
										</ItemDescription>
										<ItemTitle>{selectedRecord.manufacturer ?? "—"}</ItemTitle>
									</ItemContent>
								</Item>
							</ItemGroup>
						</section>

						<Separator />

						<section className="flex flex-col gap-3">
							<h3 className="text-sm font-semibold text-foreground">
								ผู้รับผิดชอบและสถานพยาบาล
							</h3>
							<ItemGroup className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
								{selectedRecord.source === "IN_CLINIC" ? (
									<>
										<Item size="xs" className="p-0">
											<ItemContent>
												<ItemDescription className="text-xs">
													สัตวแพทย์ผู้รับผิดชอบ
												</ItemDescription>
												<ItemTitle>
													{selectedRecord.responsibleVetName ?? "—"}
												</ItemTitle>
											</ItemContent>
										</Item>
										<Item size="xs" className="p-0">
											<ItemContent>
												<ItemDescription className="text-xs">
													ผู้ดำเนินการให้วัคซีน/ยา
												</ItemDescription>
												<ItemTitle>
													{selectedRecord.administeredByName ?? "—"}
												</ItemTitle>
											</ItemContent>
										</Item>
										<Item size="xs" className="p-0">
											<ItemContent>
												<ItemDescription className="text-xs">
													สาขาที่ให้บริการ
												</ItemDescription>
												<ItemTitle>
													{selectedRecord.branchName ?? "—"}
												</ItemTitle>
											</ItemContent>
										</Item>
										<Item size="xs" className="p-0">
											<ItemContent>
												<ItemDescription className="text-xs">
													รหัสเวชระเบียน (Encounter)
												</ItemDescription>
												<ItemTitle className="font-mono tabular-nums">
													{selectedRecord.encounterCode ?? "—"}
												</ItemTitle>
											</ItemContent>
										</Item>
									</>
								) : selectedRecord.source === "EXTERNAL_CLINIC" ? (
									<>
										<Item size="xs" className="p-0 sm:col-span-2">
											<ItemContent>
												<ItemDescription className="text-xs">
													สถานพยาบาลภายนอก
												</ItemDescription>
												<ItemTitle>
													{selectedRecord.externalClinicName ?? "—"}
												</ItemTitle>
											</ItemContent>
										</Item>
										<Item size="xs" className="p-0 sm:col-span-2">
											<ItemContent>
												<ItemDescription className="text-xs">
													สัตวแพทย์ผู้ลงนาม
												</ItemDescription>
												<ItemTitle>
													{selectedRecord.externalVetName ?? "—"}
												</ItemTitle>
											</ItemContent>
										</Item>
									</>
								) : (
									<Item size="xs" className="p-0 sm:col-span-2">
										<ItemContent>
											<ItemDescription className="text-xs">
												แหล่งที่มาของข้อมูล
											</ItemDescription>
											<ItemTitle>
												เจ้าของสัตว์แจ้งข้อมูลด้วยตนเอง (ไม่มีเอกสารยืนยัน)
											</ItemTitle>
										</ItemContent>
									</Item>
								)}
							</ItemGroup>
						</section>

						{selectedRecord.notes ? (
							<>
								<Separator />
								<section className="flex flex-col gap-2">
									<h3 className="text-sm font-semibold text-foreground">
										หมายเหตุทางคลินิก
									</h3>
									<p className="text-sm leading-relaxed text-muted-foreground">
										{selectedRecord.notes}
									</p>
								</section>
							</>
						) : null}

						{selectedRecord.attachments.length > 0 ? (
							<>
								<Separator />
								<section className="flex flex-col gap-3">
									<h3 className="text-sm font-semibold text-foreground">
										เอกสารและภาพประกอบที่แนบไว้
									</h3>
									<ItemGroup className="gap-2">
										{selectedRecord.attachments.map((file) => (
											<Item
												key={file.attachmentId}
												variant="outline"
												size="sm"
												render={
													<button
														type="button"
														onClick={() => onPreviewAttachment(file.fileName)}
													/>
												}
												className="min-h-11 w-full cursor-pointer justify-between text-left hover:bg-muted/40"
											>
												<div className="flex min-w-0 items-center gap-3">
													<ItemMedia
														variant="icon"
														className="size-8 rounded-lg bg-primary/10 text-primary"
													>
														<FileImage aria-hidden="true" />
													</ItemMedia>
													<ItemContent className="min-w-0 gap-0.5">
														<ItemTitle className="truncate text-foreground">
															{file.fileName}
														</ItemTitle>
														<ItemDescription className="text-xs tabular-nums">
															{file.fileSizeLabel} · แนบเมื่อ{" "}
															{formatLongThaiDate(file.uploadedAt)}
														</ItemDescription>
													</ItemContent>
												</div>
												<ArrowUpRight
													className="size-4 shrink-0 text-muted-foreground"
													aria-hidden="true"
												/>
											</Item>
										))}
									</ItemGroup>
								</section>
							</>
						) : null}
					</div>
				) : null}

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
