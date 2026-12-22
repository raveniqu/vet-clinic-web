import {
	ArrowRight,
	CalendarCheck,
	CheckCircle2,
	Circle,
	Clock,
	ListOrdered,
	Loader2,
	PawPrint,
	Phone,
	Siren,
	Stethoscope,
	User,
} from "lucide-react";
import { useReceiveFromQueueSheet } from "#/client/features/encounters/hooks/use-receive-from-queue-sheet";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import {
	AppFieldError,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { extractFormErrorMessage } from "#/client/shared/components/app-form";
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

export function ReceiveFromQueueSheet() {
	const {
		formId,
		form,
		open,
		onOpenChange,
		isLoading,
		isError,
		waitingQueues,
		waitingQueueItems,
		selectedQueue,
		selectedQueueContext,
		selectedQueueEntryId,
		selectQueueEntry,
		vetOptions,
		encounterTypeOptions,
		submitError,
		isSubmitting,
		goToQueueBoard,
		refetch,
	} = useReceiveFromQueueSheet();

	return (
		<Sheet open={open} onOpenChange={onOpenChange}>
			<AppSheetContent className="flex flex-col gap-0 p-0">
				<AppSheetHeader className="gap-2 p-4 md:p-6">
					<div className="flex flex-wrap items-center gap-2 pr-8">
						<AppSheetTitle icon={Stethoscope}>รับเคสจากคิวรอตรวจ</AppSheetTitle>
						{waitingQueues.length > 0 ? (
							<GhostBadge className="tabular-nums">
								รอตรวจ {waitingQueues.length} คิว
							</GhostBadge>
						) : null}
					</div>
					<AppSheetDescription>
						เลือกคิวที่เช็คอินและอยู่ในสถานะรอตรวจ (WAITING) วันนี้
						เพื่อตรวจสอบประวัติความปลอดภัยและเปิดเคสเข้าห้องตรวจอัตโนมัติ
					</AppSheetDescription>
				</AppSheetHeader>

				<div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-6 md:px-6">
					{isLoading ? (
						<div className="flex flex-col gap-4">
							<Skeleton className="h-44 w-full rounded-4xl" />
							<Skeleton className="h-64 w-full rounded-4xl" />
						</div>
					) : isError ? (
						<AppAlert
							alertType="negative"
							title="ไม่สามารถโหลดข้อมูลคิวรอตรวจได้"
							description="กรุณาลองโหลดรายการคิวใหม่อีกครั้ง"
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
					) : waitingQueues.length === 0 ? (
						<AppAlert
							alertType="info"
							title="ยังไม่มีคิวรอตรวจ (WAITING) ในขณะนี้"
							description="สามารถส่งคิวหรือเช็คอินนัดหมายล่วงหน้าได้ที่หน้า นัดหมายและคิวตรวจ"
							actions={
								<Button
									type="button"
									size="sm"
									variant="outline"
									onClick={goToQueueBoard}
									className="gap-1"
								>
									<span>ไปหน้านัดหมายและคิวตรวจ</span>
									<ArrowRight className="size-4" aria-hidden="true" />
								</Button>
							}
						/>
					) : (
						<form
							id={formId}
							className="flex flex-col gap-4"
							onSubmit={(event) => {
								event.preventDefault();
								event.stopPropagation();
								void form.handleSubmit();
							}}
						>
							<form.AppField name="queueEntryId">
								{(field) => {
									const queueError = extractFormErrorMessage(
										field.state.meta.errors[0],
									);
									return (
										<AppFieldSet className="gap-4">
											<AppFieldLegend>
												<ListOrdered aria-hidden="true" />
												<span>เลือกคิวรอตรวจวันนี้</span>
											</AppFieldLegend>

											<ItemGroup className="flex max-h-60 flex-col gap-2 overflow-y-auto pr-1">
												{waitingQueueItems.map((item) => {
													const isSelected =
														item.queueEntryId === selectedQueueEntryId;
													return (
														<Item
															key={item.queueEntryId}
															size="sm"
															variant={isSelected ? "outline" : "muted"}
															className={
																isSelected
																	? "cursor-pointer border-primary/50 bg-primary/10 text-left"
																	: "cursor-pointer text-left hover:bg-muted"
															}
															render={
																<button
																	type="button"
																	disabled={isSubmitting}
																	aria-pressed={isSelected}
																	onClick={() => selectQueueEntry(item.entry)}
																/>
															}
														>
															<ItemContent className="gap-1">
																<ItemTitle className="flex flex-wrap items-center gap-2 p-px text-sm">
																	<span className="font-mono font-bold text-primary tabular-nums">
																		{item.queueNumber}
																	</span>
																	<span className="font-semibold text-foreground">
																		{item.petName}
																	</span>
																	<span className="text-xs text-muted-foreground">
																		({item.speciesBreedLabel})
																	</span>
																	{item.priorityLevel === "EMERGENCY" ? (
																		<NegativeBadge>
																			<Siren aria-hidden="true" />
																			<span>ฉุกเฉิน</span>
																		</NegativeBadge>
																	) : item.priorityLevel === "URGENT" ? (
																		<WarningBadge>เร่งด่วน</WarningBadge>
																	) : null}
																	{item.entryType === "APPOINTMENT" ? (
																		<InfoBadge>นัดหมาย</InfoBadge>
																	) : (
																		<GhostBadge>วอล์กอิน</GhostBadge>
																	)}
																	{item.safetyBadgeLabel ? (
																		item.hasSafetyRisk ? (
																			<NegativeBadge>
																				{item.safetyBadgeLabel}
																			</NegativeBadge>
																		) : (
																			<WarningBadge>
																				{item.safetyBadgeLabel}
																			</WarningBadge>
																		)
																	) : null}
																</ItemTitle>
																<ItemDescription className="text-xs leading-relaxed">
																	{item.visitReasonLabel}
																</ItemDescription>
																<div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground tabular-nums">
																	<span className="inline-flex items-center gap-1">
																		<User
																			className="size-3 shrink-0"
																			aria-hidden="true"
																		/>
																		<span>{item.ownerName}</span>
																	</span>
																	<span className="inline-flex items-center gap-1">
																		<Phone
																			className="size-3 shrink-0"
																			aria-hidden="true"
																		/>
																		<span>{item.formattedOwnerPhone}</span>
																	</span>
																	<span className="inline-flex items-center gap-1">
																		<Clock
																			className="size-3 shrink-0"
																			aria-hidden="true"
																		/>
																		<span>
																			เช็คอิน {item.arrivedClockLabel} (
																			{item.waitDurationLabel})
																		</span>
																	</span>
																</div>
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

											{queueError ? (
												<AppFieldError>{queueError}</AppFieldError>
											) : null}
										</AppFieldSet>
									);
								}}
							</form.AppField>

							{selectedQueue && selectedQueueContext ? (
								<AppFieldSet className="gap-4">
									<AppFieldLegend>
										<Stethoscope aria-hidden="true" />
										<span>
											รายละเอียดการรับเข้าตรวจ ({selectedQueueContext.queueNumber})
										</span>
									</AppFieldLegend>

									<div className="grid grid-cols-1 gap-3 md:grid-cols-2">
										<Item
											variant="muted"
											size="sm"
											className="flex flex-col items-stretch gap-3 p-4"
										>
											<div className="flex items-start gap-2">
												<PawPrint
													className="mt-1 size-4 shrink-0 text-primary"
													aria-hidden="true"
												/>
												<div className="flex min-w-0 flex-1 flex-col gap-1">
													<span className="text-xs font-medium text-muted-foreground">
														ผู้ป่วย
													</span>
													<div className="flex flex-wrap items-baseline gap-2">
														<span className="text-base font-semibold text-foreground">
															{selectedQueueContext.petName}
														</span>
														<span className="text-xs text-muted-foreground">
															{selectedQueueContext.speciesBreedLabel}
														</span>
													</div>
													<div className="flex flex-wrap gap-1 pt-1">
														<GhostBadge>
															{selectedQueueContext.sexReproLabel}
														</GhostBadge>
														<GhostBadge className="tabular-nums">
															อายุ {selectedQueueContext.ageLabel}
														</GhostBadge>
														{selectedQueueContext.weightLabel ? (
															<GhostBadge className="tabular-nums">
																{selectedQueueContext.weightLabel}
															</GhostBadge>
														) : null}
													</div>
												</div>
											</div>

											<Separator />

											<div className="flex items-start gap-2">
												<User
													className="mt-1 size-4 shrink-0 text-muted-foreground"
													aria-hidden="true"
												/>
												<div className="flex min-w-0 flex-1 flex-col gap-1">
													<span className="text-xs font-medium text-muted-foreground">
														เจ้าของสัตว์เลี้ยง
													</span>
													<span className="text-sm font-medium text-foreground">
														{selectedQueueContext.ownerName}
													</span>
													<span className="inline-flex items-center gap-1 text-xs text-muted-foreground tabular-nums">
														<Phone
															className="size-3 shrink-0"
															aria-hidden="true"
														/>
														<span>
															{selectedQueueContext.formattedOwnerPhone}
														</span>
													</span>
												</div>
											</div>
										</Item>

										<Item
											variant="muted"
											size="sm"
											className="flex flex-col items-stretch gap-3 p-4"
										>
											<div className="flex items-start gap-2">
												<CalendarCheck
													className="mt-1 size-4 shrink-0 text-primary"
													aria-hidden="true"
												/>
												<div className="flex min-w-0 flex-1 flex-col gap-2">
													<span className="text-xs font-medium text-muted-foreground">
														{selectedQueueContext.entryType === "APPOINTMENT"
															? "บริการที่นัดหมายไว้"
															: "ประเภทการเข้ารับบริการ"}
													</span>
													{selectedQueueContext.bookedServices.length > 0 ? (
														<ul className="flex flex-col gap-2">
															{selectedQueueContext.bookedServices.map(
																(service) => (
																	<li
																		key={service.id}
																		className="flex items-baseline justify-between gap-2 text-sm"
																	>
																		<span className="min-w-0 font-medium text-foreground">
																			{service.name}
																		</span>
																		<GhostBadge className="shrink-0 tabular-nums">
																			{service.durationMinutes} นาที
																		</GhostBadge>
																	</li>
																),
															)}
														</ul>
													) : (
														<div>
															<GhostBadge>
																{selectedQueueContext.entryType ===
																"APPOINTMENT"
																	? "นัดหมายล่วงหน้า"
																	: "ผู้ป่วย Walk-in"}
															</GhostBadge>
														</div>
													)}
												</div>
											</div>

											<Separator />

											<div className="flex items-start gap-2">
												<Clock
													className="mt-1 size-4 shrink-0 text-muted-foreground"
													aria-hidden="true"
												/>
												<div className="flex min-w-0 flex-1 flex-col gap-1">
													<span className="text-xs font-medium text-muted-foreground">
														เวลาเช็คอินและระยะเวลารอ
													</span>
													<div className="flex flex-wrap items-center gap-2">
														<span className="text-sm font-medium text-foreground tabular-nums">
															เช็คอิน {selectedQueueContext.arrivedClockLabel}
														</span>
														<GhostBadge className="tabular-nums">
															{selectedQueueContext.waitDurationLabel}
														</GhostBadge>
													</div>
												</div>
											</div>
										</Item>
									</div>

									{selectedQueueContext.safetyAlert.shouldRender ? (
										<AppAlert
											alertType={
												selectedQueueContext.safetyAlert.tone === "destructive"
													? "negative"
													: "warning"
											}
											title="ข้อควรระวังและข้อมูลสำคัญทางคลินิก"
											description={
												<div className="flex flex-col gap-1 leading-relaxed">
													{selectedQueueContext.safetyAlert
														.temperamentCautionLabel ? (
														<p>
															<span className="font-medium">
																นิสัยและการจับบังคับ:{" "}
															</span>
															<span>
																{
																	selectedQueueContext.safetyAlert
																		.temperamentCautionLabel
																}
															</span>
														</p>
													) : null}
													{selectedQueueContext.safetyAlert.criticalAlerts
														.length > 0 ? (
														<p>
															<span className="font-medium">
																คำเตือนเฉพาะทาง:{" "}
															</span>
															<span>
																{selectedQueueContext.safetyAlert.criticalAlerts.join(
																	" · ",
																)}
															</span>
														</p>
													) : null}
													{selectedQueueContext.safetyAlert.allergies.length >
													0 ? (
														<p>
															<span className="font-medium">
																ประวัติแพ้ยา / อาหาร:{" "}
															</span>
															<span>
																{selectedQueueContext.safetyAlert.allergies.join(
																	", ",
																)}
															</span>
														</p>
													) : null}
													{selectedQueueContext.safetyAlert.chronicConditions
														.length > 0 ? (
														<p>
															<span className="font-medium">โรคประจำตัว: </span>
															<span>
																{selectedQueueContext.safetyAlert.chronicConditions.join(
																	", ",
																)}
															</span>
														</p>
													) : null}
													{selectedQueueContext.safetyAlert
														.needsAllergyAssessmentNotice ? (
														<p>
															ยังไม่เคยประเมินประวัติแพ้ยาและโรคประจำตัว
															(โปรดซักประวัติก่อนสั่งจ่ายยา)
														</p>
													) : null}
													{selectedQueueContext.safetyAlert
														.isPendingProfileCompletion ? (
														<p>
															เคสนี้เปิดคิวผ่านทางลัดฉุกเฉินวิกฤต
															กรุณาอัปเดตข้อมูลเจ้าของและสัตว์เลี้ยงเพิ่มเติมหลังพ้นภาวะวิกฤต
														</p>
													) : null}
												</div>
											}
										/>
									) : null}

									<Separator />

									<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
										<form.AppField name="veterinarianId">
											{(field) => (
												<field.SelectField
													label="สัตวแพทย์ผู้รับผิดชอบ"
													placeholder="เลือกสัตวแพทย์ผู้ตรวจ"
													disabled={isSubmitting}
													options={vetOptions}
												/>
											)}
										</form.AppField>

										<form.AppField name="encounterType">
											{(field) => (
												<field.SelectField
													label="ประเภทเคสตรวจรักษา"
													placeholder="เลือกประเภทเคส"
													disabled={isSubmitting}
													options={encounterTypeOptions}
												/>
											)}
										</form.AppField>
									</div>

									<form.AppField name="chiefComplaint">
										{(field) => (
											<field.TextareaField
												label="อาการสำคัญเบื้องต้น (Chief Complaint)"
												rows={3}
												disabled={isSubmitting}
												placeholder="ระบุอาการนำหรือเหตุผลที่มารับบริการ..."
											/>
										)}
									</form.AppField>
								</AppFieldSet>
							) : null}
						</form>
					)}

					{submitError ? (
						<AppAlert
							alertType="negative"
							title="ไม่สามารถรับคิวเข้าตรวจได้"
							description={submitError}
						/>
					) : null}
				</div>

				<AppSheetFooter className="flex flex-col-reverse gap-2 bg-card p-4 shadow-sm sm:flex-row sm:justify-between md:p-6">
					<Button
						type="button"
						variant="ghost"
						className={BUTTON_TRANSLUCENT_HOVER}
						onClick={() => onOpenChange(false)}
						disabled={isSubmitting}
					>
						ยกเลิก
					</Button>
					<form.Subscribe selector={(state) => state.isSubmitting}>
						{(formIsSubmitting) => (
							<Button
								type="submit"
								form={formId}
								disabled={
									isSubmitting ||
									formIsSubmitting ||
									!selectedQueue ||
									waitingQueues.length === 0
								}
							>
								{isSubmitting || formIsSubmitting ? (
									<>
										<Loader2
											className="size-4 animate-spin"
											aria-hidden="true"
										/>
										<span>กำลังเปิดเคส...</span>
									</>
								) : (
									<span>รับเข้าห้องตรวจและเปิดเคส</span>
								)}
							</Button>
						)}
					</form.Subscribe>
				</AppSheetFooter>
			</AppSheetContent>
		</Sheet>
	);
}
