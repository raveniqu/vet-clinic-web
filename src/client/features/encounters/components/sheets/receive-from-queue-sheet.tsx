import {
	ArrowRight,
	CalendarCheck,
	CheckCircle2,
	Circle,
	Clock,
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

export function ReceiveFromQueueSheet() {
	const {
		formId,
		form,
		open,
		onOpenChange,
		isLoading,
		isError,
		waitingAppointments,
		waitingAppointmentItems,
		selectedAppointment,
		selectedAppointmentContext,
		selectedAppointmentId,
		selectAppointment,
		encounterTypeOptions,
		submitError,
		isSubmitting,
		goToAppointments,
		refetch,
	} = useReceiveFromQueueSheet();

	return (
		<Sheet open={open} onOpenChange={onOpenChange}>
			<AppSheetContent className="flex flex-col gap-0 p-0">
				<AppSheetHeader className="gap-2 p-4 md:p-6">
					<div className="flex flex-wrap items-center gap-2 pr-8">
						<AppSheetTitle icon={Stethoscope}>รับเคสจากนัดหมายวันนี้</AppSheetTitle>
						{waitingAppointments.length > 0 ? (
							<GhostBadge className="tabular-nums">
								รอเข้าตรวจ {waitingAppointments.length} รายการ
							</GhostBadge>
						) : null}
					</div>
					<AppSheetDescription className="leading-relaxed">
						เลือกนัดหมายที่รอเข้าตรวจของวันนี้ เพื่อเปิดเวชระเบียนและเริ่มการตรวจรักษาทันที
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
							title="ไม่สามารถโหลดข้อมูลนัดหมายวันนี้ได้"
							description="กรุณาลองโหลดรายการใหม่อีกครั้ง"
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
					) : waitingAppointments.length === 0 ? (
						<AppAlert
							alertType="info"
							title="ไม่มีนัดหมายที่รอเข้าตรวจในขณะนี้"
							description="สามารถสร้างนัดหมายใหม่หรือเปิดเคส Walk-in ได้ที่หน้าตารางนัดหมาย"
							actions={
								<Button
									type="button"
									size="sm"
									variant="outline"
									onClick={goToAppointments}
								>
									ไปหน้าตารางนัดหมาย
								</Button>
							}
						/>
					) : (
						<>
							<AppFieldSet className="gap-3">
								<AppFieldLegend className="text-sm font-semibold">
									<CalendarCheck aria-hidden="true" />
									<span>นัดหมายที่รอเข้าตรวจวันนี้</span>
								</AppFieldLegend>

								<ItemGroup className="gap-2">
									{waitingAppointmentItems.map((item) => {
										const isSelected =
											item.appointmentId === selectedAppointmentId;
										return (
											<Item
												key={item.appointmentId}
												variant={isSelected ? "muted" : "outline"}
												className="cursor-pointer gap-3 p-3"
												onClick={() => selectAppointment(item.appointment)}
											>
												<ItemContent className="min-w-0 gap-1">
													<ItemTitle className="flex flex-wrap items-center gap-2 text-sm">
														{isSelected ? (
															<CheckCircle2
																className="size-4 text-primary"
																aria-hidden="true"
															/>
														) : (
															<Circle
																className="size-4 text-muted-foreground"
																aria-hidden="true"
															/>
														)}
														<span className="font-mono text-xs tabular-nums">
															{item.appointmentNumber}
														</span>
														<span className="font-semibold">
															{item.petName}
														</span>
														{item.isWalkIn ? (
															<GhostBadge>Walk-in</GhostBadge>
														) : null}
														{item.priorityLevel === "EMERGENCY" ? (
															<NegativeBadge>
																<Siren aria-hidden="true" />
																<span>ฉุกเฉิน</span>
															</NegativeBadge>
														) : item.priorityLevel === "URGENT" ? (
															<WarningBadge>เร่งด่วน</WarningBadge>
														) : null}
														{item.isConfirmed ? (
															<InfoBadge>ยืนยันแล้ว</InfoBadge>
														) : (
															<WarningBadge>รอยืนยัน</WarningBadge>
														)}
													</ItemTitle>
													<ItemDescription className="text-xs leading-relaxed">
														{item.ownerName} · {item.timeRangeLabel} ·{" "}
														{item.visitReasonLabel}
													</ItemDescription>
													{item.safetyBadgeLabel ? (
														<div className="flex flex-wrap gap-1 pt-1">
															{item.hasSafetyRisk ? (
																<NegativeBadge>
																	{item.safetyBadgeLabel}
																</NegativeBadge>
															) : (
																<WarningBadge>
																	{item.safetyBadgeLabel}
																</WarningBadge>
															)}
														</div>
													) : null}
												</ItemContent>
												<ItemActions>
													<ArrowRight
														className="size-4 text-muted-foreground"
														aria-hidden="true"
													/>
												</ItemActions>
											</Item>
										);
									})}
								</ItemGroup>
							</AppFieldSet>

							{selectedAppointment && selectedAppointmentContext ? (
								<>
									<Separator />
									<div className="flex flex-col gap-3">
										<div className="flex flex-wrap items-center gap-2 text-sm">
											<PawPrint
												className="size-4 text-primary"
												aria-hidden="true"
											/>
											<span className="font-semibold">
												{selectedAppointmentContext.petName}
											</span>
											<span className="text-muted-foreground">
												{selectedAppointmentContext.speciesBreedLabel} ·{" "}
												{selectedAppointmentContext.ageLabel}
											</span>
										</div>
										<div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
											<span className="inline-flex items-center gap-1">
												<User className="size-3" aria-hidden="true" />
												<span>{selectedAppointmentContext.ownerName}</span>
											</span>
											<span className="inline-flex items-center gap-1 tabular-nums">
												<Phone className="size-3" aria-hidden="true" />
												<span>
													{selectedAppointmentContext.formattedOwnerPhone}
												</span>
											</span>
											<span className="inline-flex items-center gap-1 tabular-nums">
												<Clock className="size-3" aria-hidden="true" />
												<span>{selectedAppointmentContext.timeRangeLabel}</span>
											</span>
										</div>

										{selectedAppointmentContext.temperamentCautionLabel ? (
											<AppAlert
												alertType={
													selectedAppointmentContext.isTemperamentNegative
														? "negative"
														: "warning"
												}
												title="ข้อควรระวังด้านพฤติกรรมสัตว์"
												description={
													selectedAppointmentContext.temperamentCautionLabel
												}
											/>
										) : null}

										<form.AppForm>
											<form
												id={formId}
												className="flex flex-col gap-4"
												onSubmit={(event) => {
													event.preventDefault();
													event.stopPropagation();
													void form.handleSubmit();
												}}
											>
												<form.AppField name="encounterType">
													{(field) => (
														<field.SelectField
															label="ประเภทเคสตรวจรักษา"
															disabled={isSubmitting}
															options={[...encounterTypeOptions]}
														/>
													)}
												</form.AppField>

												<form.AppField name="chiefComplaint">
													{(field) => (
														<field.TextareaField
															label="อาการสำคัญ (Chief Complaint)"
															rows={3}
															disabled={isSubmitting}
															placeholder="ระบุอาการสำคัญที่เจ้าของแจ้ง..."
														/>
													)}
												</form.AppField>
											</form>
										</form.AppForm>

										{submitError ? (
											<AppAlert
												alertType="negative"
												title="ไม่สามารถเปิดเวชระเบียนได้"
												description={submitError}
											/>
										) : null}
									</div>
								</>
							) : null}
						</>
					)}
				</div>

				<AppSheetFooter className="flex-row items-center justify-between gap-2 p-4 md:p-6">
					<Button
						type="button"
						variant="ghost"
						className={BUTTON_TRANSLUCENT_HOVER}
						onClick={goToAppointments}
						disabled={isSubmitting}
					>
						เปิดหน้าตารางนัด
					</Button>
					<Button
						type="submit"
						form={formId}
						disabled={!selectedAppointment || isSubmitting}
					>
						{isSubmitting ? (
							<>
								<Loader2 className="size-4 animate-spin" aria-hidden="true" />
								<span>กำลังเปิดเคส...</span>
							</>
						) : (
							<>
								<Stethoscope className="size-4" aria-hidden="true" />
								<span>รับเข้าห้องตรวจ</span>
							</>
						)}
					</Button>
				</AppSheetFooter>
			</AppSheetContent>
		</Sheet>
	);
}
