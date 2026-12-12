import { ChevronDown, ChevronUp, UserRoundCheck } from "lucide-react";
import { useQueueDetailCompleteProfile } from "#/client/features/appointments/hooks/queue/use-queue-detail-complete-profile";
import { WarningBadge } from "#/client/shared/components/app-badge";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardDescription,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import {
	AppFieldDescription,
	AppFieldLabel,
} from "#/client/shared/components/app-field";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { AppThaiAddressFields } from "#/client/shared/components/app-thai-address-fields";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Checkbox } from "#/client/shared/shadcn/components/ui/checkbox";
import {
	Field,
	FieldContent,
	FieldTitle,
} from "#/client/shared/shadcn/components/ui/field";

export function QueueDetailCompleteProfile() {
	const {
		shouldRender,
		petName,
		ownerName,
		ownerPhoneLabel,
		isJuristicOwner,
		isExpanded,
		toggleExpanded,
		form,
		isPending,
		genderOptions,
		addressController,
	} = useQueueDetailCompleteProfile();

	if (!shouldRender) {
		return null;
	}

	return (
		<AppCard>
			<AppCardHeader>
				<WarningBadge>โปรไฟล์ฉุกเฉินยังไม่ครบ</WarningBadge>
				<AppCardTitle>
					<UserRoundCheck
						className="size-4 shrink-0 stroke-primary"
						aria-hidden="true"
					/>
					<span>เติมข้อมูลโปรไฟล์เจ้าของให้ครบ</span>
				</AppCardTitle>
				<AppCardDescription>
					ผู้ติดต่อ {ownerName} ({ownerPhoneLabel}) ของ {petName} — อัปเดตเลขประจำตัว
					13 หลัก ที่อยู่ปัจจุบัน และความยินยอมข้อมูลส่วนตัว หลังพ้นภาวะวิกฤต
				</AppCardDescription>
				<AppCardAction>
					<Button
						type="button"
						variant={isExpanded ? "outline" : "ghost"}
						className={
							!isExpanded
								? BUTTON_TRANSLUCENT_HOVER
								: "border-primary/50 text-primary ring-primary"
						}
						size="xs"
						onClick={toggleExpanded}
					>
						<span>{isExpanded ? "ซ่อนแบบฟอร์ม" : "กรอกข้อมูลให้ครบ"}</span>
						{isExpanded ? (
							<ChevronUp aria-hidden="true" />
						) : (
							<ChevronDown aria-hidden="true" />
						)}
					</Button>
				</AppCardAction>
			</AppCardHeader>

			{isExpanded ? (
				<AppCardContent>
					<form
						className="flex flex-col gap-4"
						onSubmit={(event) => {
							event.preventDefault();
							event.stopPropagation();
							void form.handleSubmit();
						}}
					>
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							{!isJuristicOwner ? (
								<form.AppField name="lastName">
									{(field) => (
										<field.TextField
											label="นามสกุลเจ้าของสัตว์"
											required
											disabled={isPending}
											placeholder="เช่น รักสัตว์"
										/>
									)}
								</form.AppField>
							) : null}

							<form.AppField name="taxId">
								{(field) => (
									<field.TextField
										label={
											isJuristicOwner
												? "เลขประจำตัวผู้เสียภาษี (13 หลัก)"
												: "เลขประจำตัวประชาชน (13 หลัก)"
										}
										required
										inputMode="numeric"
										maxLength={13}
										disabled={isPending}
										placeholder="1234567890123"
									/>
								)}
							</form.AppField>

							{!isJuristicOwner ? (
								<>
									<form.AppField name="dateOfBirth">
										{(field) => (
											<field.TextField
												label="วันเกิด (YYYY-MM-DD)"
												disabled={isPending}
												placeholder="1992-05-14"
											/>
										)}
									</form.AppField>

									<form.AppField name="gender">
										{(field) => (
											<field.SelectField
												label="เพศ"
												disabled={isPending}
												options={genderOptions}
											/>
										)}
									</form.AppField>
								</>
							) : null}
						</div>

						<AppThaiAddressFields
							idPrefix="queue-complete-profile"
							controller={addressController}
						/>

						<form.Field name="appointmentConsent">
							{(field) => (
								<Field className="gap-2">
									<AppFieldLabel
										htmlFor="complete-profile-consent"
										className="cursor-pointer rounded-xl p-4"
									>
										<div className="flex items-start gap-3">
											<Checkbox
												id="complete-profile-consent"
												checked={field.state.value}
												disabled={isPending}
												onCheckedChange={(checked) =>
													field.handleChange(checked === true)
												}
											/>
											<FieldContent className="gap-1">
												<FieldTitle className="text-sm font-medium">
													ยินยอมรับการแจ้งเตือนนัดหมายและติดตามอาการทางโทรศัพท์ / LINE
												</FieldTitle>
												<AppFieldDescription>
													สามารถแก้ไขความยินยอมนี้ได้ภายหลังในหน้าข้อมูลเจ้าของ
												</AppFieldDescription>
											</FieldContent>
										</div>
									</AppFieldLabel>
								</Field>
							)}
						</form.Field>

						<div className="flex flex-wrap justify-end gap-2">
							<Button
								type="button"
								variant="ghost"
								size="sm"
								className={BUTTON_TRANSLUCENT_HOVER}
								disabled={isPending}
								onClick={toggleExpanded}
							>
								ยกเลิก
							</Button>
							<form.AppForm>
								<form.SubmitButton size="sm" loadingLabel="กำลังบันทึกข้อมูล...">
									บันทึกและอัปเดตโปรไฟล์ครบถ้วน
								</form.SubmitButton>
							</form.AppForm>
						</div>
					</form>
				</AppCardContent>
			) : null}
		</AppCard>
	);
}
