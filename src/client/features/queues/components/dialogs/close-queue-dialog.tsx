import {
	AlertTriangle,
	ArrowUpRight,
	CheckCircle2,
	Circle,
	Loader2,
	RefreshCw,
	Stethoscope,
} from "lucide-react";
import { useCloseQueueDialog } from "#/client/features/queues/hooks/use-close-queue-dialog";
import { AppAlert } from "#/client/shared/components/app-alert";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "#/client/shared/shadcn/components/ui/dialog";
import { Item, ItemContent } from "#/client/shared/shadcn/components/ui/item";

export function CloseQueueDialog() {
	const {
		open,
		targetEntry,
		hasLinkedEncounter,
		encounterNumber,
		form,
		isCheckingEncounter,
		isEncounterError,
		readinessView,
		isBlockedBySurgery,
		isPending,
		handleOpenChange,
		closeCloseQueueDialog,
		handleGoToEncounter,
		handleOpenOpdFirst,
		handleRetryEncounterCheck,
	} = useCloseQueueDialog();

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogContent
				showCloseButton={!isPending}
				className="flex max-h-[85vh] flex-col gap-4 overflow-y-auto sm:max-w-lg"
			>
				<form
					onSubmit={(event) => {
						event.preventDefault();
						event.stopPropagation();
						void form.handleSubmit();
					}}
					className="flex flex-col gap-4"
				>
					<DialogHeader className="gap-2">
						<DialogTitle className="flex items-center gap-2 text-base sm:text-lg">
							<CheckCircle2
								className="size-5 shrink-0 text-primary"
								aria-hidden="true"
							/>
							<span>
								{encounterNumber
									? `ยืนยันลงนามปิดเคส (${encounterNumber})`
									: targetEntry
										? `ยืนยันปิดคิว ${targetEntry.queueNumber}`
										: "ยืนยันปิดคิวตรวจ"}
							</span>
						</DialogTitle>
						<DialogDescription className="text-start text-sm leading-relaxed">
							{targetEntry
								? hasLinkedEncounter
									? `ตรวจสอบความพร้อมจากเวชระเบียนของ ${targetEntry.petName} (${targetEntry.ownerName}) ก่อนลงนามปิดเคส เมื่อปิดแล้วบันทึกเดิมจะถูกล็อกความถูกต้องทันที`
									: `คิว ${targetEntry.queueNumber} (${targetEntry.petName} · ${targetEntry.ownerName}) ยังไม่ได้เปิดเวชระเบียน สามารถเลือกเปิดเวชระเบียนก่อนหรือยืนยันปิดคิวได้ทันที`
								: "ตรวจสอบข้อมูลก่อนปิดคิวตรวจ"}
						</DialogDescription>
					</DialogHeader>

					{hasLinkedEncounter ? (
						isCheckingEncounter ? (
							<Item variant="muted" className="gap-3 p-4">
								<Loader2
									className="size-4 shrink-0 animate-spin text-muted-foreground motion-reduce:animate-none"
									aria-hidden="true"
								/>
								<ItemContent>
									<p className="text-sm leading-relaxed text-muted-foreground">
										กำลังตรวจสอบความพร้อมจากเวชระเบียน...
									</p>
								</ItemContent>
							</Item>
						) : isEncounterError ? (
							<div className="flex flex-col gap-3">
								<AppAlert
									alertType="negative"
									title="ตรวจสอบความพร้อมจากเวชระเบียนไม่สำเร็จ"
									description="ไม่สามารถโหลดสถานะล่าสุดของเวชระเบียนได้ กรุณาลองตรวจสอบใหม่อีกครั้งก่อนปิดเคส"
								/>
								<div className="flex justify-start">
									<Button
										type="button"
										size="sm"
										variant="outline"
										className={BUTTON_TRANSLUCENT_HOVER}
										onClick={handleRetryEncounterCheck}
									>
										<RefreshCw data-icon="inline-start" aria-hidden="true" />
										<span>ลองตรวจสอบใหม่</span>
									</Button>
								</div>
							</div>
						) : readinessView ? (
							<>
								<Item
									variant="muted"
									className="flex-col items-stretch gap-2 p-3"
								>
									<ItemContent className="gap-2">
										<p className="text-xs font-medium text-muted-foreground">
											สรุปความพร้อมก่อนปิดเคส
										</p>
										<div className="flex flex-col gap-2">
											{readinessView.checklistItems.map((item) => (
												<div
													key={item.id}
													className="flex items-start gap-2 text-sm leading-relaxed"
												>
													{item.completed ? (
														<CheckCircle2
															className="mt-1 size-4 shrink-0 text-emerald-600"
															aria-hidden="true"
														/>
													) : item.isWarning ? (
														<AlertTriangle
															className="mt-1 size-4 shrink-0 text-warning"
															aria-hidden="true"
														/>
													) : (
														<Circle
															className="mt-1 size-4 shrink-0 text-muted-foreground"
															aria-hidden="true"
														/>
													)}
													<div className="flex min-w-0 flex-col">
														<span className="font-medium text-foreground">
															{item.label}
														</span>
														{item.note ? (
															<span className="text-xs leading-relaxed text-muted-foreground">
																{item.note}
															</span>
														) : null}
													</div>
												</div>
											))}
										</div>
									</ItemContent>
								</Item>

								{readinessView.activeSurgeryBlockerWarning ? (
									<AppAlert
										alertType="negative"
										title="ยังไม่สามารถปิดเคสได้ — มีหัตถการหรือการพักฟื้นค้างอยู่"
										description={readinessView.activeSurgeryBlockerWarning}
									/>
								) : null}

								{readinessView.pendingInHouseLabWarning ? (
									<AppAlert
										alertType="warning"
										title="ยังมีรายการตรวจในคลินิกที่รอผล"
										description={readinessView.pendingInHouseLabWarning}
									/>
								) : null}

								{readinessView.pendingOutsourcedLabNotice ? (
									<AppAlert
										alertType="info"
										title="มีรายการส่งแล็บภายนอกที่รอผล"
										description={readinessView.pendingOutsourcedLabNotice}
									/>
								) : null}

								<form.AppField name="dischargeInstructions">
									{(field) => (
										<field.TextareaField
											label="คำแนะนำการดูแลเมื่อกลับบ้าน"
											placeholder="เช่น ป้อนยาต่อเนื่องจนครบ 7 วัน งดอาบน้ำ 5 วัน และสังเกตอาการ..."
											rows={3}
											disabled={isPending}
										/>
									)}
								</form.AppField>
							</>
						) : null
					) : (
						<AppAlert
							alertType="info"
							title="คิวนี้ยังไม่เคยเปิดเวชระเบียน"
							description="หากต้องการบันทึกสัญญาณชีพ วินิจฉัย หรือสั่งยา สามารถกดเปิดเวชระเบียนก่อนได้ หรือยืนยันปิดคิวหากให้บริการเสร็จสิ้นแล้ว"
						/>
					)}

					<DialogFooter className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
						<Button
							type="button"
							variant="ghost"
							size="sm"
							className={BUTTON_TRANSLUCENT_HOVER}
							disabled={isPending}
							onClick={closeCloseQueueDialog}
						>
							<span>ยกเลิก</span>
						</Button>

						<div className="flex flex-wrap items-center justify-end gap-2">
							{hasLinkedEncounter ? (
								<Button
									type="button"
									variant="outline"
									size="sm"
									className={BUTTON_TRANSLUCENT_HOVER}
									disabled={isPending}
									onClick={handleGoToEncounter}
								>
									<span>ไปจัดการในเวชระเบียน</span>
									<ArrowUpRight data-icon="inline-end" aria-hidden="true" />
								</Button>
							) : (
								<Button
									type="button"
									variant="outline"
									size="sm"
									className={BUTTON_TRANSLUCENT_HOVER}
									disabled={isPending}
									onClick={handleOpenOpdFirst}
								>
									<Stethoscope data-icon="inline-start" aria-hidden="true" />
									<span>เปิดเวชระเบียนก่อน</span>
								</Button>
							)}

							<Button
								type="submit"
								size="sm"
								variant="default"
								disabled={
									isPending ||
									isCheckingEncounter ||
									isEncounterError ||
									isBlockedBySurgery
								}
							>
								<span>
									{isPending
										? "กำลังปิดเคส..."
										: hasLinkedEncounter
											? "ลงนามปิดเคส"
											: "ยืนยันปิดคิว"}
								</span>
							</Button>
						</div>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
