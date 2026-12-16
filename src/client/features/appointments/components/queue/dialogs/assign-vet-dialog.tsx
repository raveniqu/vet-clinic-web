import { Stethoscope } from "lucide-react";
import { useAssignVetDialog } from "#/client/features/appointments/hooks/queue/use-assign-vet-dialog";
import { AppFieldError } from "#/client/shared/components/app-field";
import { extractFormErrorMessage } from "#/client/shared/components/app-form";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "#/client/shared/shadcn/components/ui/dialog";
import {
	Field,
	FieldContent,
	FieldDescription,
	FieldLabel,
	FieldTitle,
} from "#/client/shared/shadcn/components/ui/field";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import {
	RadioGroup,
	RadioGroupItem,
} from "#/client/shared/shadcn/components/ui/radio-group";

export function AssignVetDialog() {
	const {
		open,
		targetEntry,
		autoMoveToInService,
		vetWorkloads,
		form,
		isPending,
		handleOpenChange,
		closeAssignVetDialog,
	} = useAssignVetDialog();

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogContent
				showCloseButton={!isPending}
				className="flex max-h-[85vh] flex-col gap-4 sm:max-w-lg"
			>
				<form
					className="flex flex-col gap-4"
					onSubmit={(event) => {
						event.preventDefault();
						event.stopPropagation();
						void form.handleSubmit();
					}}
				>
					<DialogHeader>
						<DialogTitle className="flex items-center gap-2 text-base sm:text-lg">
							<Stethoscope className="size-5 text-primary" aria-hidden="true" />
							<span>
								{autoMoveToInService
									? "ระบุสัตวแพทย์ก่อนส่งเข้าห้องตรวจ"
									: "มอบหมายสัตวแพทย์ผู้ตรวจ"}
							</span>
						</DialogTitle>
						<DialogDescription className="text-sm leading-relaxed">
							{targetEntry
								? `คิว ${targetEntry.queueNumber} (${targetEntry.petName}) กรุณาเลือกสัตวแพทย์ที่ดูแลเคสนี้`
								: "เลือกสัตวแพทย์ผู้รับผิดชอบสำหรับคิวตรวจ"}
						</DialogDescription>
					</DialogHeader>

					<form.Field name="veterinarianId">
						{(field) => {
							const errorMessage = extractFormErrorMessage(
								field.state.meta.errors[0],
							);
							return (
								<div className="flex max-h-72 flex-col gap-2 overflow-y-auto pr-1">
									<RadioGroup
										value={field.state.value}
										onValueChange={(value) => {
											if (typeof value === "string") {
												field.handleChange(value);
											}
										}}
									>
										{vetWorkloads.map((vet) => {
											const value = String(vet.employeeId);
											const radioId = `assign-vet-${vet.employeeId}`;
											return (
												<FieldLabel
													key={vet.employeeId}
													htmlFor={radioId}
													className="w-full has-data-checked:rounded-2xl has-data-checked:*:border-primary/30"
												>
													<Item
														variant="outline"
														size="xs"
														className="w-full gap-3 px-3 py-3"
													>
														<Field
															orientation="horizontal"
															className="w-full items-center gap-3"
														>
															<RadioGroupItem id={radioId} value={value} />
															<FieldContent className="gap-1">
																<FieldTitle className="text-sm font-medium">
																	{vet.fullName}
																</FieldTitle>
																<FieldDescription className="text-xs leading-relaxed">
																	{vet.licenseNumber
																		? `${vet.licenseNumber} · ${vet.workloadSummary}`
																		: vet.workloadSummary}
																</FieldDescription>
															</FieldContent>
														</Field>
													</Item>
												</FieldLabel>
											);
										})}
									</RadioGroup>
									{vetWorkloads.length === 0 ? (
										<Item variant="muted" size="xs" className="gap-2 px-3 py-3">
											<ItemContent>
												<ItemTitle className="text-sm">
													ไม่พบรายชื่อสัตวแพทย์ที่พร้อมให้บริการ
												</ItemTitle>
												<ItemDescription className="text-xs">
													กรุณาตรวจสอบตารางปฏิบัติงานของสัตวแพทย์
												</ItemDescription>
											</ItemContent>
										</Item>
									) : null}
									{errorMessage ? (
										<AppFieldError>{errorMessage}</AppFieldError>
									) : null}
								</div>
							);
						}}
					</form.Field>

					<DialogFooter>
						<Button
							type="button"
							variant="ghost"
							size="sm"
							disabled={isPending}
							onClick={closeAssignVetDialog}
						>
							ยกเลิก
						</Button>
						<form.AppForm>
							<form.SubmitButton
								size="sm"
								loadingLabel="กำลังบันทึก..."
								disabled={vetWorkloads.length === 0}
							>
								{autoMoveToInService ? "มอบหมายและส่งเข้าตรวจ" : "ยืนยันสัตวแพทย์"}
							</form.SubmitButton>
						</form.AppForm>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
