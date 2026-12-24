import { AlertTriangle, CheckCircle2, Circle, Receipt } from "lucide-react";
import { useCloseEncounterSummaryDialog } from "#/client/features/encounters/hooks/use-close-encounter-summary-dialog";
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

export function CloseEncounterSummaryDialog() {
	const {
		open,
		onOpenChange,
		encounter,
		form,
		checklistItems,
		pendingInHouseLabWarning,
		pendingOutsourcedLabNotice,
		activeSurgeryBlockerWarning,
		isPending,
		submitCloseOnly,
		submitCloseAndGoPos,
	} = useCloseEncounterSummaryDialog();

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent
				showCloseButton={!isPending}
				className="flex flex-col gap-4 sm:max-w-lg"
			>
				<form
					onSubmit={(event) => {
						event.preventDefault();
						event.stopPropagation();
						submitCloseOnly();
					}}
					className="flex flex-col gap-4"
				>
					<DialogHeader className="gap-2">
						<DialogTitle className="flex items-center gap-2 text-base sm:text-lg">
							<CheckCircle2
								className="size-5 text-primary"
								aria-hidden="true"
							/>
							<span>ยืนยันลงนามปิดเคส ({encounter.encounterNumber})</span>
						</DialogTitle>
						<DialogDescription className="text-sm leading-relaxed">
							ตรวจสอบความครบถ้วนก่อนปิดเคสของ {encounter.petName} (
							{encounter.ownerName}) เมื่อลงนามปิดเคสแล้วบันทึกเดิมจะถูกล็อกความถูกต้องทันที
						</DialogDescription>
					</DialogHeader>

					<Item variant="muted" className="flex-col items-stretch gap-2 p-3">
						<ItemContent className="gap-2">
							<p className="text-xs font-medium text-muted-foreground">
								สรุปความพร้อมก่อนปิดเคส (Pre-close Checklist)
							</p>
							<div className="flex flex-col gap-2">
								{checklistItems.map((item) => (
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
												<span className="text-xs text-muted-foreground">
													{item.note}
												</span>
											) : null}
										</div>
									</div>
								))}
							</div>
						</ItemContent>
					</Item>

					{activeSurgeryBlockerWarning ? (
						<AppAlert
							alertType="negative"
							title="ยังไม่สามารถปิดเคสได้ — มีหัตถการหรือการพักฟื้นค้างอยู่"
							description={activeSurgeryBlockerWarning}
						/>
					) : null}

					{pendingInHouseLabWarning ? (
						<AppAlert
							alertType="warning"
							title="ยังมีรายการตรวจในคลินิกที่รอผล"
							description={pendingInHouseLabWarning}
						/>
					) : null}

					{pendingOutsourcedLabNotice ? (
						<AppAlert
							alertType="info"
							title="มีรายการส่งแล็บภายนอกที่รอผล"
							description={pendingOutsourcedLabNotice}
						/>
					) : null}

					<form.AppField name="dischargeInstructions">
						{(field) => (
							<field.TextareaField
								label="คำแนะนำการดูแลเมื่อกลับบ้าน (Discharge Instructions)"
								placeholder="เช่น ป้อนยาต่อเนื่องจนครบ 7 วัน งดอาบน้ำ 5 วัน และสังเกตอาการ..."
								rows={3}
								disabled={isPending}
							/>
						)}
					</form.AppField>

					<DialogFooter className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
						<Button
							type="button"
							variant="ghost"
							className={BUTTON_TRANSLUCENT_HOVER}
							disabled={isPending}
							onClick={() => onOpenChange(false)}
						>
							<span>ยกเลิก</span>
						</Button>

						<div className="flex flex-wrap items-center justify-end gap-2">
							<Button
								type="submit"
								size="sm"
								variant="ghost"
								className={BUTTON_TRANSLUCENT_HOVER}
								disabled={isPending || Boolean(activeSurgeryBlockerWarning)}
							>
								<span>{isPending ? "กำลังปิดเคส..." : "ลงนามปิดเคส"}</span>
							</Button>

							<Button
								type="button"
								size="sm"
								variant="default"
								disabled={isPending || Boolean(activeSurgeryBlockerWarning)}
								onClick={submitCloseAndGoPos}
							>
								<Receipt aria-hidden="true" />
								<span>ลงนามปิดเคส &amp; ไปหน้าคิดเงิน</span>
							</Button>
						</div>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
