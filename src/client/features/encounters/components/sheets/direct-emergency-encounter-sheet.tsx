import {
	Loader2,
	PawPrint,
	Phone,
	Siren,
	User,
	UserRoundPlus,
	X,
} from "lucide-react";
import { useDirectEmergencyEncounterSheet } from "#/client/features/encounters/hooks/use-direct-emergency-encounter-sheet";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	GhostBadge,
	NegativeBadge,
} from "#/client/shared/components/app-badge";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { extractFormErrorMessage } from "#/client/shared/components/app-form";
import {
	BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER,
	BUTTON_TRANSLUCENT_HOVER,
} from "#/client/shared/components/app-link";
import { AppPetOwnerCombobox } from "#/client/shared/components/app-pet-owner-combobox";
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
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import { Sheet } from "#/client/shared/shadcn/components/ui/sheet";
import { Skeleton } from "#/client/shared/shadcn/components/ui/skeleton";

export function DirectEmergencyEncounterSheet() {
	const {
		formId,
		form,
		open,
		onOpenChange,
		combobox,
		selectedPatient,
		clearSelectedPatient,
		isLoadingPets,
		isLoadingNewPet,
		vetOptions,
		submitError,
		isSubmitting,
		switchToQuickEmergencyRegistration,
	} = useDirectEmergencyEncounterSheet();

	return (
		<Sheet open={open} onOpenChange={onOpenChange}>
			<AppSheetContent className="flex flex-col gap-0 p-0">
				<AppSheetHeader className="gap-2 p-4 md:p-6">
					<AppSheetTitle icon={Siren} className="pr-8">
						เปิดเคสฉุกเฉินตรง (Fast-Track)
					</AppSheetTitle>
					<AppSheetDescription>
						สำหรับกรณีสัตว์ป่วยวิกฤตที่ต้องรับเข้าห้องตรวจทันทีโดยข้ามคิวรอ (ผูกสิทธิ์ EMERGENCY
						อัตโนมัติและแสดงบนสุดของตาราง)
					</AppSheetDescription>
				</AppSheetHeader>

				<div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-6 md:px-6">
					<AppAlert
						alertType="negative"
						title="ทางด่วนผู้ป่วยวิกฤต (ไม่ต้องรอคิว)"
						description="เคสที่เปิดจากหน้านี้จะไม่สร้างรายการคิวซ้ำในบอร์ดรอตรวจ และระบบจะปักหมุดไว้ลำดับบนสุดของห้องตรวจ OPD"
					/>

					<form
						id={formId}
						className="flex flex-col gap-4"
						onSubmit={(event) => {
							event.preventDefault();
							event.stopPropagation();
							void form.handleSubmit();
						}}
					>
						<form.AppField name="petId">
							{(field) => {
								const petError = extractFormErrorMessage(
									field.state.meta.errors[0],
								);

								return (
									<AppFieldSet className="gap-4">
										<AppFieldLegend>
											<PawPrint aria-hidden="true" />
											<span>ระบุตัวตนผู้ป่วยฉุกเฉิน</span>
										</AppFieldLegend>

										{isLoadingNewPet ? (
											<Skeleton className="h-24 w-full rounded-2xl" />
										) : selectedPatient ? (
											<div className="flex flex-col gap-3">
												<Item
													variant="outline"
													size="sm"
													className="border-destructive/30 bg-destructive/5"
												>
													<ItemContent className="gap-2">
														<ItemTitle className="flex flex-wrap items-center gap-2 text-sm">
															<span className="text-base font-semibold text-foreground">
																{selectedPatient.petName}
															</span>
															<GhostBadge className="font-mono tabular-nums">
																{selectedPatient.petCode}
															</GhostBadge>
															<NegativeBadge>
																<Siren aria-hidden="true" />
																<span>ฉุกเฉิน</span>
															</NegativeBadge>
														</ItemTitle>
														<div className="flex flex-wrap items-center gap-1">
															<GhostBadge>
																{selectedPatient.speciesBreedLabel}
															</GhostBadge>
															<GhostBadge>
																{selectedPatient.sexReproLabel}
															</GhostBadge>
															{selectedPatient.weightLabel ? (
																<GhostBadge className="tabular-nums">
																	{selectedPatient.weightLabel}
																</GhostBadge>
															) : null}
														</div>
														<div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
															<span className="inline-flex items-center gap-1 font-medium text-foreground">
																<User
																	className="size-3 shrink-0"
																	aria-hidden="true"
																/>
																<span>{selectedPatient.ownerName}</span>
															</span>
															<span className="inline-flex items-center gap-1 tabular-nums">
																<Phone
																	className="size-3 shrink-0"
																	aria-hidden="true"
																/>
																<span>
																	{selectedPatient.formattedOwnerPhone}
																</span>
															</span>
														</div>
													</ItemContent>
													<ItemActions>
														<Button
															type="button"
															variant="ghost"
															size="icon-xs"
															disabled={isSubmitting}
															onClick={clearSelectedPatient}
															aria-label="เปลี่ยนสัตว์เลี้ยงที่เลือก"
														>
															<X className="size-4" aria-hidden="true" />
														</Button>
													</ItemActions>
												</Item>

												{selectedPatient.statusWarning ? (
													<AppAlert
														alertType="warning"
														title="คำเตือนสถานะสัตว์เลี้ยง"
														description={selectedPatient.statusWarning}
													/>
												) : null}

												{selectedPatient.clinicalCaution ? (
													<AppAlert
														alertType="warning"
														title="ข้อมูลความปลอดภัยจากทะเบียนสัตว์"
														description={selectedPatient.clinicalCaution}
													/>
												) : null}
											</div>
										) : (
											<AppPetOwnerCombobox
												id={field.name}
												label="ค้นหาสัตว์เลี้ยงและเจ้าของในทะเบียน *"
												placeholder="พิมพ์ชื่อสัตว์, รหัส PET-..., ชื่อเจ้าของ หรือเบอร์โทร..."
												emptyMessage={
													isLoadingPets
														? "กำลังค้นหาข้อมูลในระบบ..."
														: "ไม่พบข้อมูลสัตว์เลี้ยง ลองค้นหาด้วยเบอร์โทร หรือกดปุ่ม ลูกค้าใหม่?"
												}
												error={petError}
												controller={combobox}
												actions={
													<Button
														type="button"
														variant="ghost"
														className={BUTTON_TRANSLUCENT_HOVER}
														disabled={isSubmitting}
														onClick={switchToQuickEmergencyRegistration}
													>
														<UserRoundPlus
															className="size-4"
															aria-hidden="true"
														/>
														<span>ลูกค้าใหม่?</span>
													</Button>
												}
											/>
										)}
									</AppFieldSet>
								);
							}}
						</form.AppField>

						<AppFieldSet className="gap-4">
							<AppFieldLegend>
								<Siren aria-hidden="true" />
								<span>มอบหมายสัตวแพทย์และอาการวิกฤตแรกรับ</span>
							</AppFieldLegend>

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

							<form.AppField name="chiefComplaint">
								{(field) => (
									<field.TextareaField
										label="อาการสำคัญแรกรับ (Chief Complaint)"
										required
										rows={3}
										disabled={isSubmitting}
										placeholder="เช่น ชักเกร็ง, หอบหายใจรุนแรง, ถูกกัดมีเลือดออก, หมดสติ..."
									/>
								)}
							</form.AppField>
						</AppFieldSet>
					</form>

					{submitError ? (
						<AppAlert
							alertType="negative"
							title="ไม่สามารถเปิดเคสฉุกเฉินตรงได้"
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
								variant="destructive"
								disabled={isSubmitting || formIsSubmitting || isLoadingNewPet}
								className={BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER}
							>
								{isSubmitting || formIsSubmitting ? (
									<>
										<Loader2
											className="size-4 animate-spin"
											aria-hidden="true"
										/>
										<span>กำลังเปิดเคสฉุกเฉิน...</span>
									</>
								) : (
									<span>เปิดเคสฉุกเฉินทันที</span>
								)}
							</Button>
						)}
					</form.Subscribe>
				</AppSheetFooter>
			</AppSheetContent>
		</Sheet>
	);
}
