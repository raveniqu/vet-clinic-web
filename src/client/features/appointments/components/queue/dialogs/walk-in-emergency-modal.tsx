import { Siren } from "lucide-react";
import { useWalkInEmergencyModal } from "#/client/features/appointments/hooks/queue/use-walk-in-emergency-modal";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	AppFieldDescription,
	AppFieldError,
	AppFieldLabel,
} from "#/client/shared/components/app-field";
import { extractFormErrorMessage } from "#/client/shared/components/app-form";
import {
	BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER,
	BUTTON_TRANSLUCENT_HOVER,
} from "#/client/shared/components/app-link";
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

export function WalkInEmergencyModal() {
	const {
		open,
		handleOpenChange,
		closeModal,
		form,
		isPending,
		speciesOptions,
		vetOptions,
	} = useWalkInEmergencyModal();

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogContent
				showCloseButton={!isPending}
				className="flex max-h-[90vh] flex-col gap-4 overflow-y-auto sm:max-w-xl"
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
							<Siren className="size-5 text-destructive" aria-hidden="true" />
							<span>เปิดคิวฉุกเฉินด่วน (Emergency Fast-Track)</span>
						</DialogTitle>
						<DialogDescription className="text-sm leading-relaxed">
							กรอกข้อมูลจำเป็น 4 ช่องเพื่อลัดคิวเข้าอันดับสูงสุดทันที
							และสามารถเติมข้อมูลเจ้าของสัตว์ให้ครบภายหลังได้
						</DialogDescription>
					</DialogHeader>

					<AppAlert
						alertType="warning"
						title="ประวัติชั่วคราวสำหรับภาวะวิกฤต"
						description="คิวฉุกเฉินจะติดแท็ก รอเติมประวัติ เพื่อให้เจ้าหน้าที่ลงทะเบียน PDPA และเลขบัตรประชาชนให้ครบหลังพ้นภาวะเร่งด่วน"
					/>

					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<form.AppField name="ownerName">
							{(field) => (
								<field.TextField
									label="ชื่อเจ้าของ / ผู้นำส่งสัตว์"
									required
									disabled={isPending}
									placeholder="เช่น คุณพลอยไพลิน"
								/>
							)}
						</form.AppField>

						<form.AppField name="phoneNumber">
							{(field) => (
								<field.TextField
									label="เบอร์โทรติดต่อ"
									required
									type="tel"
									inputMode="tel"
									maxLength={10}
									disabled={isPending}
									placeholder="เช่น 0812345678"
								/>
							)}
						</form.AppField>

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

						<form.AppField name="speciesGroup">
							{(field) => (
								<field.SelectField
									label="ชนิดสัตว์"
									disabled={isPending}
									options={[...speciesOptions]}
								/>
							)}
						</form.AppField>
					</div>

					<form.AppField name="visitReason">
						{(field) => (
							<field.TextareaField
								label="อาการฉุกเฉินเบื้องต้น *"
								rows={2}
								disabled={isPending}
								placeholder="เช่น หมดสติ หายใจหอบรุนแรง ถูกรถชน..."
							/>
						)}
					</form.AppField>

					<form.AppField name="veterinarianId">
						{(field) => (
							<field.SelectField
								label="มอบหมายสัตวแพทย์ (ถ้าทราบ)"
								disabled={isPending}
								options={vetOptions}
							/>
						)}
					</form.AppField>

					<form.Field name="verbalPrivacyAccepted">
						{(field) => {
							const errorMessage = extractFormErrorMessage(
								field.state.meta.errors[0],
							);
							return (
								<Field data-invalid={Boolean(errorMessage)} className="gap-2">
									<AppFieldLabel
										htmlFor="emergency-pdpa-consent"
										className="cursor-pointer rounded-xl p-2"
									>
										<div className="flex items-start gap-3">
											<Checkbox
												id="emergency-pdpa-consent"
												checked={field.state.value}
												disabled={isPending}
												onCheckedChange={(checked) =>
													field.handleChange(checked === true)
												}
											/>
											<FieldContent className="gap-1">
												<FieldTitle className="text-sm font-medium">
													ผู้นำส่งสัตว์รับทราบการบันทึกข้อมูลเบื้องต้นทางวาจา
												</FieldTitle>
												<AppFieldDescription>
													ใช้เพื่อการรักษาเร่งด่วนและยืนยันข้อมูลเต็มภายหลัง
												</AppFieldDescription>
											</FieldContent>
										</div>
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
							variant="ghost"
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
									variant="destructive"
									size="sm"
									disabled={isPending || isSubmitting}
									className={BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER}
								>
									<Siren className="size-4" aria-hidden="true" />
									<span>
										{isPending || isSubmitting
											? "กำลังเปิดคิวฉุกเฉิน..."
											: "เปิดคิวฉุกเฉินทันที"}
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
