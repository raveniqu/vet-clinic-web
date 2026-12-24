import { CheckCircle2, Circle, Files, FileText, Printer } from "lucide-react";
import { useEncounterPrintDocumentsSheet } from "#/client/features/encounters/hooks/use-encounter-print-documents-sheet";
import { AppAlert } from "#/client/shared/components/app-alert";
import { GhostBadge, InfoBadge } from "#/client/shared/components/app-badge";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import {
	AppSheetContent,
	AppSheetDescription,
	AppSheetFooter,
	AppSheetHeader,
	AppSheetTitle,
} from "#/client/shared/components/app-sheet";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import { Sheet } from "#/client/shared/shadcn/components/ui/sheet";
import { Skeleton } from "#/client/shared/shadcn/components/ui/skeleton";

export function EncounterPrintDocumentsSheet() {
	const {
		open,
		encounter,
		documents,
		selectedDocument,
		selectedDocId,
		setSelectedDocId,
		isLoading,
		isError,
		refetch,
		handlePrint,
		onOpenChange,
	} = useEncounterPrintDocumentsSheet();

	return (
		<Sheet open={open} onOpenChange={onOpenChange}>
			<AppSheetContent className="flex flex-col gap-0 p-0">
				<AppSheetHeader className="gap-2 p-4 md:p-6">
					<AppSheetTitle icon={FileText} className="pr-8">
						เอกสารทางการแพทย์ ({encounter?.encounterNumber ?? "—"})
					</AppSheetTitle>
					<AppSheetDescription>
						{encounter
							? `สัตว์เลี้ยง: ${encounter.petName} (${encounter.petCode}) · เจ้าของ: ${encounter.ownerName}`
							: "เลือกเอกสารทางการแพทย์ที่ออกในเคสนี้เพื่อตรวจสอบและสั่งพิมพ์"}
					</AppSheetDescription>
				</AppSheetHeader>

				<div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-6 md:px-6">
					{isLoading ? (
						<div className="flex flex-col gap-4">
							<Skeleton className="h-36 w-full rounded-4xl" />
							<Skeleton className="h-44 w-full rounded-4xl" />
						</div>
					) : isError ? (
						<AppAlert
							alertType="negative"
							title="ไม่สามารถโหลดเอกสารทางการแพทย์ได้"
							description="เกิดข้อผิดพลาดระหว่างดึงรายการเอกสาร กรุณาลองใหม่อีกครั้ง"
							actions={
								<Button
									type="button"
									size="sm"
									variant="outline"
									onClick={refetch}
								>
									ลองโหลดใหม่
								</Button>
							}
						/>
					) : documents.length === 0 ? (
						<AppAlert
							alertType="ghost"
							title="เคสนี้ยังไม่มีเอกสารทางการแพทย์ที่ออกแล้ว"
							description="เมื่อสัตวแพทย์บันทึกสรุปการรักษา ใบรับรองสุขภาพ หรือใบรับรองวัคซีน เอกสารจะปรากฏในหน้านี้"
						/>
					) : (
						<>
							<AppFieldSet className="gap-4">
								<AppFieldLegend>
									<Files aria-hidden="true" />
									<span>เลือกเอกสารที่ต้องการพิมพ์ ({documents.length} ฉบับ)</span>
								</AppFieldLegend>

								<ItemGroup className="flex max-h-56 flex-col gap-2 overflow-y-auto pr-1">
									{documents.map((doc) => {
										const isSelected = doc.documentId === selectedDocId;
										return (
											<Item
												key={doc.documentId}
												size="sm"
												variant={isSelected ? "outline" : "muted"}
												className={
													isSelected
														? "cursor-pointer border-primary/30 bg-primary/10 text-left"
														: "cursor-pointer text-left hover:bg-muted"
												}
												render={
													<button
														type="button"
														aria-pressed={isSelected}
														onClick={() => setSelectedDocId(doc.documentId)}
													/>
												}
											>
												<ItemContent className="gap-1">
													<ItemTitle className="flex flex-wrap items-center gap-2 text-sm">
														<InfoBadge>{doc.typeLabel}</InfoBadge>
														<GhostBadge className="font-mono tabular-nums">
															{doc.documentNumber}
														</GhostBadge>
													</ItemTitle>
													<ItemDescription className="text-sm font-medium text-foreground">
														{doc.title}
													</ItemDescription>
													<span className="text-xs text-muted-foreground tabular-nums">
														ออกโดย {doc.issuedByVetName}
														{doc.vetLicenseNumberSnapshot
															? ` (${doc.vetLicenseNumberSnapshot})`
															: ""}{" "}
														· {doc.issuedAtLabel}
													</span>
												</ItemContent>
												<ItemActions>
													{isSelected ? (
														<CheckCircle2
															className="size-5 text-primary"
															aria-hidden="true"
														/>
													) : (
														<Circle
															className="size-5 text-muted-foreground/40"
															aria-hidden="true"
														/>
													)}
												</ItemActions>
											</Item>
										);
									})}
								</ItemGroup>
							</AppFieldSet>

							{selectedDocument ? (
								<AppFieldSet className="gap-4">
									<AppFieldLegend>
										<FileText aria-hidden="true" />
										<span>ตัวอย่างเนื้อหาเอกสาร</span>
										<GhostBadge className="font-mono tabular-nums">
											{selectedDocument.documentNumber}
										</GhostBadge>
									</AppFieldLegend>

									<div className="flex flex-col gap-2">
										<h3 className="text-base font-semibold text-foreground">
											{selectedDocument.title}
										</h3>
										<p className="text-xs text-muted-foreground tabular-nums">
											ออกโดย {selectedDocument.issuedByVetName}
											{selectedDocument.vetLicenseNumberSnapshot
												? ` · เลขที่ใบอนุญาตประกอบวิชาชีพ ${selectedDocument.vetLicenseNumberSnapshot}`
												: ""}{" "}
											· {selectedDocument.issuedAtLabel}
										</p>
										{selectedDocument.referredHospitalName ? (
											<p className="text-sm text-foreground">
												<span className="text-muted-foreground">
													โรงพยาบาลสัตว์ปลายทาง:{" "}
												</span>
												<span className="font-medium">
													{selectedDocument.referredHospitalName}
												</span>
											</p>
										) : null}
									</div>

									<Separator />

									<p className="text-sm leading-relaxed whitespace-pre-line text-foreground">
										{selectedDocument.contentSummary}
									</p>
								</AppFieldSet>
							) : null}
						</>
					)}
				</div>

				<AppSheetFooter className="flex flex-col-reverse gap-2 bg-card p-4 shadow-sm sm:flex-row sm:justify-between md:p-6">
					<Button
						type="button"
						variant="ghost"
						className={BUTTON_TRANSLUCENT_HOVER}
						onClick={() => onOpenChange(false)}
					>
						ปิดหน้าต่าง
					</Button>
					{documents.length > 0 && selectedDocument ? (
						<Button type="button" onClick={handlePrint} className="gap-1">
							<Printer className="size-4" aria-hidden="true" />
							<span>พิมพ์เอกสาร</span>
						</Button>
					) : null}
				</AppSheetFooter>
			</AppSheetContent>
		</Sheet>
	);
}
