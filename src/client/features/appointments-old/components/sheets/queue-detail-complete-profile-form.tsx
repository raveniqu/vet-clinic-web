import { cn } from "cn";
import {
	CalendarIcon,
	ChevronDown,
	ChevronUp,
	Home,
	ShieldCheck,
	UserRoundCheck,
} from "lucide-react";
import { useQueueDetailCompleteProfile } from "#/client/features/appointments-old/hooks/use-queue-detail-complete-profile";
import { WarningBadge } from "#/client/shared/components/app-badge";
import { AppCalendar } from "#/client/shared/components/app-calendar";
import {
	AppFieldDescription,
	AppFieldError,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
	AppFieldTitle,
} from "#/client/shared/components/app-field";
import { AppInput } from "#/client/shared/components/app-input-group";
import {
	AppPopoverContent,
	AppPopoverTrigger,
} from "#/client/shared/components/app-popover";
import {
	AppSelectContent,
	AppSelectTrigger,
} from "#/client/shared/components/app-select";
import { AppThaiAddressFields } from "#/client/shared/components/app-thai-address-fields";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Card,
	CardAction,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/client/shared/shadcn/components/ui/card";
import { Checkbox } from "#/client/shared/shadcn/components/ui/checkbox";
import {
	Field,
	FieldContent,
} from "#/client/shared/shadcn/components/ui/field";
import { Popover } from "#/client/shared/shadcn/components/ui/popover";
import {
	Select,
	SelectItem,
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";

export function QueueDetailCompleteProfileForm() {
	const {
		shouldRender,
		isExpanded,
		isSubmitting,
		ownerName,
		ownerPhoneLabel,
		petName,
		isJuristicOwner,
		values,
		errors,
		formattedTaxIdValue,
		genderOptions,
		addressController,
		formContainerRef,
		isDobCalendarOpen,
		setIsDobCalendarOpen,
		selectedDob,
		formattedDobLabel,
		ownerCalendarStart,
		defaultDobMonth,
		calendarEndMonth,
		calendarDisabledMatcher,
		toggleExpanded,
		handleCancelForm,
		handleLastNameChange,
		handleTaxIdChange,
		handleDobSelect,
		handleGenderChange,
		handleAppointmentConsentChange,
		handleSubmit,
	} = useQueueDetailCompleteProfile();

	if (!shouldRender) {
		return null;
	}

	return (
		<Card className="gap-0 rounded-2xl py-0 shadow-sm">
			<CardHeader className="gap-2 p-4">
				<div className="flex flex-wrap items-center gap-2">
					<WarningBadge className="text-xs">โปรไฟล์ฉุกเฉินยังไม่ครบ</WarningBadge>
				</div>
				<CardTitle className="flex items-center gap-2 text-base leading-snug font-semibold">
					<UserRoundCheck
						className="size-4 shrink-0 text-warning"
						aria-hidden="true"
					/>
					<span>เติมข้อมูลโปรไฟล์เจ้าของให้ครบ (J-10)</span>
				</CardTitle>
				<CardDescription className="text-sm leading-relaxed">
					ผู้ติดต่อ {ownerName} ({ownerPhoneLabel}) ของ {petName} — อัปเดตเลขประจำตัว
					13 หลัก ที่อยู่ปัจจุบัน และความยินยอม PDPA หลังพ้นภาวะวิกฤต
				</CardDescription>
				<CardAction>
					<Button
						type="button"
						variant={isExpanded ? "ghost" : "outline"}
						size="sm"
						onClick={toggleExpanded}
					>
						{isExpanded ? (
							<>
								<ChevronUp data-icon="inline-start" aria-hidden="true" />
								<span>ซ่อนฟอร์ม</span>
							</>
						) : (
							<>
								<ChevronDown data-icon="inline-start" aria-hidden="true" />
								<span>เติมข้อมูลโปรไฟล์ให้ครบ</span>
							</>
						)}
					</Button>
				</CardAction>
			</CardHeader>

			{isExpanded ? (
				<>
					<Separator />
					<CardContent className="p-4">
						<form
							ref={formContainerRef}
							onSubmit={handleSubmit}
							noValidate
							className="flex flex-col gap-6"
						>
							<AppFieldSet className="gap-4">
								<AppFieldLegend className="text-sm font-semibold">
									<UserRoundCheck aria-hidden="true" />
									<span>ข้อมูลยืนยันตัวตนเจ้าของ</span>
								</AppFieldLegend>

								{!isJuristicOwner ? (
									<Field
										data-invalid={Boolean(errors.lastName)}
										className="gap-2"
									>
										<AppFieldLabel
											htmlFor="emergency-complete-lastname"
											className="text-sm"
										>
											<span>นามสกุลเจ้าของสัตว์</span>
											<span className="font-bold text-destructive">*</span>
										</AppFieldLabel>
										<AppInput
											id="emergency-complete-lastname"
											value={values.lastName}
											onChange={handleLastNameChange}
											placeholder="เช่น ใจดี"
											aria-invalid={Boolean(errors.lastName)}
											aria-describedby={
												errors.lastName
													? "emergency-complete-lastname-error"
													: undefined
											}
										/>
										{errors.lastName ? (
											<AppFieldError id="emergency-complete-lastname-error">
												{errors.lastName}
											</AppFieldError>
										) : null}
									</Field>
								) : null}

								<Field data-invalid={Boolean(errors.taxId)} className="gap-2">
									<AppFieldLabel
										htmlFor="emergency-complete-taxid"
										className="text-sm"
									>
										<span>
											{isJuristicOwner
												? "เลขประจำตัวผู้เสียภาษีนิติบุคคล (13 หลัก)"
												: "เลขบัตรประชาชน / เลขผู้เสียภาษี (13 หลัก)"}
										</span>
										<span className="font-bold text-destructive">*</span>
									</AppFieldLabel>
									<AppInput
										id="emergency-complete-taxid"
										inputMode="numeric"
										maxLength={17}
										value={formattedTaxIdValue}
										onChange={handleTaxIdChange}
										placeholder="X-XXXX-XXXXX-XX-X"
										aria-invalid={Boolean(errors.taxId)}
										aria-describedby={
											errors.taxId
												? "emergency-complete-taxid-error"
												: undefined
										}
									/>
									{errors.taxId ? (
										<AppFieldError id="emergency-complete-taxid-error">
											{errors.taxId}
										</AppFieldError>
									) : null}
								</Field>

								{!isJuristicOwner ? (
									<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
										<Field
											data-invalid={Boolean(errors.dateOfBirth)}
											className="gap-2"
										>
											<AppFieldLabel
												htmlFor="emergency-complete-dob"
												className="text-sm"
											>
												วันเกิดเจ้าของสัตว์
											</AppFieldLabel>
											<Popover
												open={isDobCalendarOpen}
												onOpenChange={setIsDobCalendarOpen}
											>
												<AppPopoverTrigger
													id="emergency-complete-dob"
													render={
														<Button
															type="button"
															variant="outline"
															aria-invalid={Boolean(errors.dateOfBirth)}
															className={cn(
																"w-full justify-start font-normal",
																!values.dateOfBirth && "text-muted-foreground",
															)}
														/>
													}
												>
													<CalendarIcon
														className="mr-2 size-4 text-muted-foreground"
														aria-hidden="true"
													/>
													{formattedDobLabel || "เลือกวันเกิด (ถ้าทราบ)"}
												</AppPopoverTrigger>
												<AppPopoverContent className="w-auto p-0" align="start">
													<AppCalendar
														mode="single"
														captionLayout="dropdown"
														selected={selectedDob}
														onSelect={handleDobSelect}
														startMonth={ownerCalendarStart}
														endMonth={calendarEndMonth}
														disabled={calendarDisabledMatcher}
														defaultMonth={defaultDobMonth}
													/>
												</AppPopoverContent>
											</Popover>
											{errors.dateOfBirth ? (
												<AppFieldError>{errors.dateOfBirth}</AppFieldError>
											) : null}
										</Field>

										<Field className="gap-2">
											<AppFieldLabel
												htmlFor="emergency-complete-gender"
												className="text-sm"
											>
												เพศ
											</AppFieldLabel>
											<Select
												value={values.gender}
												items={genderOptions}
												onValueChange={handleGenderChange}
											>
												<AppSelectTrigger
													id="emergency-complete-gender"
													className="w-full"
												>
													<SelectValue />
												</AppSelectTrigger>
												<AppSelectContent>
													{genderOptions.map((item) => (
														<SelectItem key={item.value} value={item.value}>
															{item.label}
														</SelectItem>
													))}
												</AppSelectContent>
											</Select>
										</Field>
									</div>
								) : null}
							</AppFieldSet>

							<Separator />

							<AppFieldSet className="gap-4">
								<AppFieldLegend className="text-sm font-semibold">
									<Home aria-hidden="true" />
									<span>ที่อยู่ปัจจุบัน</span>
								</AppFieldLegend>
								<AppThaiAddressFields
									idPrefix="emergency-complete-address"
									controller={addressController}
								/>
							</AppFieldSet>

							<Separator />

							<AppFieldSet className="gap-4">
								<AppFieldLegend className="text-sm font-semibold">
									<ShieldCheck aria-hidden="true" />
									<span>ความยินยอม PDPA</span>
								</AppFieldLegend>
								<Field orientation="horizontal" className="items-start gap-2">
									<Checkbox
										id="emergency-complete-appointment-consent"
										checked={values.appointmentConsent}
										onCheckedChange={(checked) =>
											handleAppointmentConsentChange(Boolean(checked))
										}
										className="mt-1"
									/>
									<AppFieldLabel
										htmlFor="emergency-complete-appointment-consent"
										className="cursor-pointer"
									>
										<FieldContent className="gap-1">
											<AppFieldTitle>
												ยินยอมให้แจ้งเตือนนัดหมาย วัคซีน และผลตรวจทางห้องปฏิบัติการ
											</AppFieldTitle>
											<AppFieldDescription className="text-xs leading-relaxed">
												ช่วยให้คลินิกส่งข้อความแจ้งเตือนผ่าน LINE OA / SMS / Email
												ได้ตามข้อกำหนด PDPA
											</AppFieldDescription>
										</FieldContent>
									</AppFieldLabel>
								</Field>
							</AppFieldSet>

							<div className="flex flex-wrap items-center justify-end gap-2 pt-2">
								<Button
									type="button"
									variant="ghost"
									size="sm"
									onClick={handleCancelForm}
									disabled={isSubmitting}
								>
									ยกเลิก
								</Button>
								<Button type="submit" size="sm" disabled={isSubmitting}>
									{isSubmitting ? "กำลังบันทึก..." : "บันทึกข้อมูลโปรไฟล์ให้ครบ"}
								</Button>
							</div>
						</form>
					</CardContent>
				</>
			) : null}
		</Card>
	);
}
