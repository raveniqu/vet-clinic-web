import { Cat, Dog, PawPrint, RotateCcw, Siren } from "lucide-react";
import { useEmergencyRegistrationDialog } from "#/client/features/emergency-registrations/hooks/use-emergency-registration-dialog";
import { EMERGENCY_PREFIX_OPTIONS } from "#/client/features/emergency-registrations/models/emergency-registration-form.model";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	AppFieldDescription,
	AppFieldError,
	AppFieldLabel,
} from "#/client/shared/components/app-field";
import { extractFormErrorMessage } from "#/client/shared/components/app-form";
import { AppInput } from "#/client/shared/components/app-input-group";
import {
	BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER,
	BUTTON_TRANSLUCENT_HOVER,
} from "#/client/shared/components/app-link";
import { formatPhoneNumber } from "#/client/shared/helpers/formatters";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Checkbox } from "#/client/shared/shadcn/components/ui/checkbox";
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
	FieldTitle,
} from "#/client/shared/shadcn/components/ui/field";
import { EmergencyDuplicateOwnerAlert } from "./emergency-duplicate-owner-alert";
import { EmergencyQueueIntakeSection } from "./emergency-queue-intake-section";

export function EmergencyRegistrationDialog() {
	const {
		isQueueMode,
		open,
		isPending,
		form,
		phoneNumberValue,
		verbalPrivacyAccepted,
		speciesQuickPick,
		dogSpeciesAvailable,
		catSpeciesAvailable,
		isLoadingSpecies,
		isLoadSpeciesError,
		otherSpeciesOptions,
		speciesError,
		handleOpenChange,
		closeModal,
		handlePhoneInputChange,
		handleVerbalPrivacyChange,
		selectSpeciesQuickPick,
		retryLoadSpecies,
	} = useEmergencyRegistrationDialog();

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogContent
				showCloseButton={!isPending}
				className="flex max-h-[90vh] flex-col gap-4 overflow-y-auto sm:max-w-xl"
			>
				<form
					className="flex flex-col gap-4"
					noValidate
					onSubmit={(event) => {
						event.preventDefault();
						event.stopPropagation();
						void form.handleSubmit();
					}}
				>
					<DialogHeader>
						<DialogTitle className="flex items-center gap-2 text-base sm:text-lg">
							<Siren className="size-5 text-destructive" aria-hidden="true" />
							<span>
								{isQueueMode
									? "รับเคสฉุกเฉินด่วน (Emergency Fast-Track)"
									: "ลงทะเบียนเจ้าของและสัตว์ฉุกเฉิน"}
							</span>
						</DialogTitle>
						<DialogDescription className="text-sm leading-relaxed">
							{isQueueMode
								? "กรอกข้อมูลเร่งด่วนเพื่อเปิดนัดหมายฉุกเฉินและเริ่มเวชระเบียนเข้าตรวจทันที สามารถเติมข้อมูลเจ้าของสัตว์ให้ครบภายหลังได้"
								: "กรอกข้อมูลเร่งด่วนเพื่อเปิดประวัติเจ้าของและสัตว์เลี้ยงเบื้องต้น และสามารถเติมข้อมูลให้ครบภายหลังได้"}
						</DialogDescription>
					</DialogHeader>

					<AppAlert
						alertType="warning"
						title="ประวัติชั่วคราวสำหรับภาวะวิกฤต"
						description="รายการฉุกเฉินจะติดแท็ก รอเติมประวัติ เพื่อให้เจ้าหน้าที่เติมเลขบัตรประชาชน ที่อยู่ และความยินยอมให้ครบหลังพ้นภาวะเร่งด่วน"
					/>

					{isLoadSpeciesError ? (
						<AppAlert
							alertType="negative"
							title="ไม่สามารถโหลดข้อมูลชนิดสัตว์ได้"
							description="กรุณาลองโหลดรายการชนิดสัตว์ใหม่อีกครั้งก่อนบันทึก"
							actions={
								<Button
									type="button"
									size="sm"
									variant="outline"
									onClick={retryLoadSpecies}
								>
									<RotateCcw className="size-4" aria-hidden="true" />
									<span>โหลดใหม่</span>
								</Button>
							}
						/>
					) : null}

					<EmergencyDuplicateOwnerAlert />

					<div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
						<div className="sm:col-span-4">
							<form.AppField name="prefix">
								{(field) => (
									<field.SelectField
										label="คำนำหน้า *"
										disabled={isPending}
										options={EMERGENCY_PREFIX_OPTIONS}
									/>
								)}
							</form.AppField>
						</div>

						<div className="sm:col-span-8">
							<form.AppField name="firstName">
								{(field) => (
									<field.TextField
										label="ชื่อเจ้าของ / ผู้นำส่งสัตว์"
										required
										disabled={isPending}
										placeholder="เช่น พลอยไพลิน"
									/>
								)}
							</form.AppField>
						</div>
					</div>

					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<form.Field name="phoneNumber">
							{(field) => {
								const errorMessage = extractFormErrorMessage(
									field.state.meta.errors[0],
								);
								return (
									<Field data-invalid={Boolean(errorMessage)} className="gap-2">
										<AppFieldLabel htmlFor="emergency-phone-number">
											<span>เบอร์โทรติดต่อ</span>
											<span className="font-bold text-destructive">*</span>
										</AppFieldLabel>
										<AppInput
											id="emergency-phone-number"
											name="phoneNumber"
											type="tel"
											inputMode="tel"
											maxLength={12}
											disabled={isPending}
											value={formatPhoneNumber(phoneNumberValue)}
											placeholder="เช่น 081-234-5678"
											aria-invalid={Boolean(errorMessage)}
											onBlur={field.handleBlur}
											onChange={(event) =>
												handlePhoneInputChange(event.target.value)
											}
										/>
										{errorMessage ? (
											<AppFieldError>{errorMessage}</AppFieldError>
										) : null}
									</Field>
								);
							}}
						</form.Field>

						<form.AppField name="petName">
							{(field) => (
								<field.TextField
									label="ชื่อสัตว์เลี้ยง"
									required
									disabled={isPending}
									placeholder="เช่น ข้าวปั้น"
								/>
							)}
						</form.AppField>
					</div>

					<Field data-invalid={Boolean(speciesError)} className="gap-2">
						<AppFieldLabel>
							<span>ชนิดสัตว์เลี้ยง</span>
							<span className="font-bold text-destructive">*</span>
						</AppFieldLabel>
						<div className="flex flex-wrap gap-2">
							<Button
								type="button"
								size="sm"
								variant={speciesQuickPick === "DOG" ? "default" : "outline"}
								className={
									speciesQuickPick === "DOG" ? "" : BUTTON_TRANSLUCENT_HOVER
								}
								disabled={isPending || isLoadingSpecies || !dogSpeciesAvailable}
								onClick={() => selectSpeciesQuickPick("DOG")}
							>
								<Dog className="size-4" aria-hidden="true" />
								<span>สุนัข</span>
							</Button>
							<Button
								type="button"
								size="sm"
								variant={speciesQuickPick === "CAT" ? "default" : "outline"}
								className={
									speciesQuickPick === "CAT" ? "" : BUTTON_TRANSLUCENT_HOVER
								}
								disabled={isPending || isLoadingSpecies || !catSpeciesAvailable}
								onClick={() => selectSpeciesQuickPick("CAT")}
							>
								<Cat className="size-4" aria-hidden="true" />
								<span>แมว</span>
							</Button>
							<Button
								type="button"
								size="sm"
								variant={speciesQuickPick === "OTHER" ? "default" : "outline"}
								className={
									speciesQuickPick === "OTHER" ? "" : BUTTON_TRANSLUCENT_HOVER
								}
								disabled={isPending || isLoadingSpecies}
								onClick={() => selectSpeciesQuickPick("OTHER")}
							>
								<PawPrint className="size-4" aria-hidden="true" />
								<span>อื่นๆ</span>
							</Button>
						</div>
						{speciesError && speciesQuickPick !== "OTHER" ? (
							<AppFieldError>{speciesError}</AppFieldError>
						) : null}
					</Field>

					{speciesQuickPick === "OTHER" ? (
						<form.AppField name="petSpeciesId">
							{(field) => (
								<field.SelectField
									label="ระบุชนิดสัตว์ *"
									placeholder="เลือกชนิดสัตว์เลี้ยง..."
									disabled={isPending || isLoadingSpecies}
									options={otherSpeciesOptions}
								/>
							)}
						</form.AppField>
					) : null}

					<EmergencyQueueIntakeSection />

					<form.Field name="verbalPrivacyAccepted">
						{(field) => {
							const errorMessage = extractFormErrorMessage(
								field.state.meta.errors[0],
							);
							return (
								<Field data-invalid={Boolean(errorMessage)} className="gap-2">
									<AppFieldLabel
										htmlFor="emergency-pdpa-consent"
										className="cursor-pointer"
									>
										<Field
											orientation="horizontal"
											className="items-start gap-3"
										>
											<Checkbox
												id="emergency-pdpa-consent"
												checked={verbalPrivacyAccepted}
												disabled={isPending}
												onCheckedChange={(checked) =>
													handleVerbalPrivacyChange(checked === true)
												}
												className="mt-1"
											/>
											<FieldContent className="gap-1">
												<FieldTitle className="text-sm leading-relaxed font-medium">
													ผู้นำส่งสัตว์รับทราบการบันทึกข้อมูลเบื้องต้นทางวาจา
												</FieldTitle>
												<AppFieldDescription className="leading-relaxed">
													ใช้เพื่อการรักษาเร่งด่วนและเก็บข้อมูลครบถ้วนภายหลัง
												</AppFieldDescription>
											</FieldContent>
										</Field>
									</AppFieldLabel>
									{errorMessage ? (
										<AppFieldError>{errorMessage}</AppFieldError>
									) : null}
								</Field>
							);
						}}
					</form.Field>

					<DialogFooter>
						<Button
							type="button"
							variant="outline"
							className={BUTTON_TRANSLUCENT_HOVER}
							size="sm"
							disabled={isPending}
							onClick={closeModal}
						>
							ยกเลิก
						</Button>
						<form.Subscribe selector={(state) => state.isSubmitting}>
							{(isSubmitting) => (
								<Button
									type="submit"
									variant={isQueueMode ? "destructive" : "default"}
									size="sm"
									disabled={isPending || isSubmitting}
									className={
										isQueueMode
											? BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER
											: undefined
									}
								>
									<Siren className="size-4" aria-hidden="true" />
									<span>
										{isQueueMode
											? isPending || isSubmitting
												? "กำลังเปิดเคสฉุกเฉิน..."
												: "เปิดเคสฉุกเฉินทันที"
											: isPending || isSubmitting
												? "กำลังลงทะเบียนฉุกเฉิน..."
												: "ลงทะเบียนฉุกเฉิน"}
									</span>
								</Button>
							)}
						</form.Subscribe>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
