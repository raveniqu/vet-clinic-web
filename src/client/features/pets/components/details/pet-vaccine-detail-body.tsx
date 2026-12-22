import {
	ArrowUpRight,
	FileImage,
	HelpCircle,
	TriangleAlert,
} from "lucide-react";
import { usePetVaccineBookContext } from "#/client/features/pets/contexts/pet-vaccine-book.context";
import { usePetVaccineActions } from "#/client/features/pets/hooks/use-pet-vaccine-actions";
import {
	formatLongThaiDate,
	formatRouteLabel,
} from "#/client/shared/helpers/clinical-vaccine-display.helper";
import {
	Alert,
	AlertDescription,
	AlertTitle,
} from "#/client/shared/shadcn/components/ui/alert";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemMedia,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";

export function PetVaccineDetailBody() {
	const { selectedRecord } = usePetVaccineBookContext();
	const { onPreviewAttachment } = usePetVaccineActions();

	if (!selectedRecord) {
		return null;
	}

	return (
		<div className="flex flex-1 flex-col gap-6 overflow-y-auto p-6">
			{selectedRecord.adverseReactionObserved ? (
				<Alert variant="destructive" className="gap-2 has-[>svg]:gap-x-4">
					<TriangleAlert aria-hidden="true" />
					<AlertTitle>พบอาการไม่พึงประสงค์หลังรับบริการ</AlertTitle>
					<AlertDescription className="leading-relaxed">
						{selectedRecord.adverseReactionSummary ??
							"มีบันทึกปฏิกิริยาหลังรับวัคซีน กรุณาตรวจสอบรายละเอียดในเวชระเบียน"}
					</AlertDescription>
				</Alert>
			) : null}

			{selectedRecord.source === "OWNER_REPORTED" ? (
				<Alert className="gap-2 has-[>svg]:gap-x-4">
					<HelpCircle aria-hidden="true" />
					<AlertTitle>ข้อมูลจากคำบอกเล่าของเจ้าของ (รอยืนยัน)</AlertTitle>
					<AlertDescription className="leading-relaxed">
						รายการนี้ยังไม่มีสมุดวัคซีนหรือเอกสารยืนยันจากสถานพยาบาล
						ควรตรวจสอบเพิ่มเติมในห้องตรวจก่อนใช้อ้างอิงทางการแพทย์
					</AlertDescription>
				</Alert>
			) : null}

			<section className="flex flex-col gap-4">
				<h3 className="text-sm font-semibold text-foreground">
					ข้อมูลการรับบริการและทางคลินิก
				</h3>
				<ItemGroup className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
					<Item size="xs" className="gap-2 p-0">
						<ItemContent className="gap-2">
							<ItemDescription>วันที่ได้รับ</ItemDescription>
							<ItemTitle className="tabular-nums">
								<time dateTime={selectedRecord.administeredDate}>
									{formatLongThaiDate(selectedRecord.administeredDate)}
								</time>
							</ItemTitle>
						</ItemContent>
					</Item>

					<Item size="xs" className="gap-2 p-0">
						<ItemContent className="gap-2">
							<ItemDescription>กำหนดรับครั้งถัดไป</ItemDescription>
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

					<Item size="xs" className="gap-2 p-0">
						<ItemContent className="gap-2">
							<ItemDescription>ปริมาณ / ขนาดที่ให้</ItemDescription>
							<ItemTitle>{selectedRecord.doseVolume ?? "—"}</ItemTitle>
						</ItemContent>
					</Item>

					<Item size="xs" className="gap-2 p-0">
						<ItemContent className="gap-2">
							<ItemDescription>วิธีการให้</ItemDescription>
							<ItemTitle>{formatRouteLabel(selectedRecord.route)}</ItemTitle>
						</ItemContent>
					</Item>

					{selectedRecord.category === "VACCINE" ||
					selectedRecord.injectionSite ? (
						<Item size="xs" className="gap-2 p-0 sm:col-span-2">
							<ItemContent className="gap-2">
								<ItemDescription>ตำแหน่งที่ฉีด</ItemDescription>
								<ItemTitle>
									{selectedRecord.injectionSite ?? "ไม่ระบุตำแหน่ง"}
								</ItemTitle>
							</ItemContent>
						</Item>
					) : null}
				</ItemGroup>
			</section>

			<Separator />

			<section className="flex flex-col gap-4">
				<h3 className="text-sm font-semibold text-foreground">
					การตรวจสอบย้อนกลับผลิตภัณฑ์ (Traceability)
				</h3>
				<ItemGroup className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
					<Item size="xs" className="gap-2 p-0">
						<ItemContent className="gap-2">
							<ItemDescription>หมายเลขล็อต (Lot Number)</ItemDescription>
							<ItemTitle className="font-mono tabular-nums">
								{selectedRecord.lotNumber ?? "—"}
							</ItemTitle>
						</ItemContent>
					</Item>

					<Item size="xs" className="gap-2 p-0">
						<ItemContent className="gap-2">
							<ItemDescription>วันหมดอายุของล็อต</ItemDescription>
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

					<Item size="xs" className="gap-2 p-0 sm:col-span-2">
						<ItemContent className="gap-2">
							<ItemDescription>บริษัทผู้ผลิต</ItemDescription>
							<ItemTitle>{selectedRecord.manufacturer ?? "—"}</ItemTitle>
						</ItemContent>
					</Item>

					{selectedRecord.dispensingNumber ? (
						<>
							<Item size="xs" className="gap-2 p-0">
								<ItemContent className="gap-2">
									<ItemDescription>เลขที่ใบเบิกใช้จากคลังยา</ItemDescription>
									<ItemTitle className="font-mono tabular-nums">
										{selectedRecord.dispensingNumber}
									</ItemTitle>
								</ItemContent>
							</Item>
							<Item size="xs" className="gap-2 p-0">
								<ItemContent className="gap-2">
									<ItemDescription>จำนวนที่ตัดสต็อก</ItemDescription>
									<ItemTitle className="tabular-nums">
										{selectedRecord.dispensedQty !== null &&
										selectedRecord.dispensedUnit
											? `${selectedRecord.dispensedQty.toLocaleString("th-TH", { maximumFractionDigits: 3 })} ${selectedRecord.dispensedUnit}`
											: "—"}
									</ItemTitle>
								</ItemContent>
							</Item>
						</>
					) : null}
				</ItemGroup>
			</section>

			<Separator />

			<section className="flex flex-col gap-4">
				<h3 className="text-sm font-semibold text-foreground">
					ผู้รับผิดชอบและสถานพยาบาล
				</h3>
				<ItemGroup className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
					{selectedRecord.source === "IN_CLINIC" ? (
						<>
							<Item size="xs" className="gap-2 p-0">
								<ItemContent className="gap-2">
									<ItemDescription>สัตวแพทย์ผู้รับผิดชอบ</ItemDescription>
									<ItemTitle>
										{selectedRecord.responsibleVetName ?? "—"}
									</ItemTitle>
								</ItemContent>
							</Item>
							<Item size="xs" className="gap-2 p-0">
								<ItemContent className="gap-2">
									<ItemDescription>ผู้ดำเนินการให้วัคซีน/ยา</ItemDescription>
									<ItemTitle>
										{selectedRecord.administeredByName ?? "—"}
									</ItemTitle>
								</ItemContent>
							</Item>
							<Item size="xs" className="gap-2 p-0">
								<ItemContent className="gap-2">
									<ItemDescription>สถานที่ให้บริการ</ItemDescription>
									<ItemTitle>คลินิกของเรา</ItemTitle>
								</ItemContent>
							</Item>
							<Item size="xs" className="gap-2 p-0">
								<ItemContent className="gap-2">
									<ItemDescription>รหัสเวชระเบียน (Encounter)</ItemDescription>
									<ItemTitle className="font-mono tabular-nums">
										{selectedRecord.encounterCode ?? "—"}
									</ItemTitle>
								</ItemContent>
							</Item>
						</>
					) : selectedRecord.source === "EXTERNAL_CLINIC" ? (
						<>
							<Item size="xs" className="gap-2 p-0 sm:col-span-2">
								<ItemContent className="gap-2">
									<ItemDescription>สถานพยาบาลภายนอก</ItemDescription>
									<ItemTitle>
										{selectedRecord.externalClinicName ?? "—"}
									</ItemTitle>
								</ItemContent>
							</Item>
							<Item size="xs" className="gap-2 p-0 sm:col-span-2">
								<ItemContent className="gap-2">
									<ItemDescription>สัตวแพทย์ผู้ลงนาม</ItemDescription>
									<ItemTitle>{selectedRecord.externalVetName ?? "—"}</ItemTitle>
								</ItemContent>
							</Item>
						</>
					) : (
						<Item size="xs" className="gap-2 p-0 sm:col-span-2">
							<ItemContent className="gap-2">
								<ItemDescription>แหล่งที่มาของข้อมูล</ItemDescription>
								<ItemTitle>เจ้าของสัตว์แจ้งข้อมูลด้วยตนเอง (ไม่มีเอกสารยืนยัน)</ItemTitle>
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
					<section className="flex flex-col gap-4">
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
									className="w-full cursor-pointer justify-between gap-4 text-left hover:bg-muted/40"
								>
									<div className="flex min-w-0 items-center gap-4">
										<ItemMedia
											variant="icon"
											className="size-8 rounded-lg bg-primary/10 text-primary"
										>
											<FileImage aria-hidden="true" />
										</ItemMedia>
										<ItemContent className="min-w-0 gap-2">
											<ItemTitle className="truncate text-foreground">
												{file.fileName}
											</ItemTitle>
											<ItemDescription className="tabular-nums">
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
	);
}
