import { Loader2, ShieldAlert } from "lucide-react";
import { useMedicalAlertSheet } from "#/client/features/encounters/hooks/use-medical-alert-sheet";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	AppFieldLabel,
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
import { AppToggleGroupItem } from "#/client/shared/components/app-toggle-group";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Sheet } from "#/client/shared/shadcn/components/ui/sheet";
import { ToggleGroup } from "#/client/shared/shadcn/components/ui/toggle-group";

export function MedicalAlertSheet() {
	const {
		formId,
		form,
		open,
		onOpenChange,
		petName,
		petCode,
		categoryOptions,
		severityOptions,
		isSubmitting,
		submitError,
		clearSubmitError,
	} = useMedicalAlertSheet();

	return (
		<Sheet open={open} onOpenChange={onOpenChange}>
			<AppSheetContent
				showCloseButton={!isSubmitting}
				className="flex flex-col gap-0 p-0"
			>
				<AppSheetHeader className="gap-2 p-4 md:p-6">
					<AppSheetTitle icon={ShieldAlert}>
						เพิ่มข้อควรระวังทางการแพทย์
					</AppSheetTitle>
					<AppSheetDescription>
						คำเตือนที่สร้างจะแสดงบนแถบความปลอดภัยของ {petName} ({petCode})
						ในทุกเวชระเบียนถัดไปจนกว่าจะปิดใช้งาน
					</AppSheetDescription>
				</AppSheetHeader>

				<div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-6 md:px-6">
					{submitError ? (
						<AppAlert
							alertType="negative"
							title="ไม่สามารถเพิ่มข้อควรระวังได้"
							description={submitError}
						/>
					) : null}

					<form
						id={formId}
						className="flex flex-col gap-4"
						onChange={() => clearSubmitError()}
						onSubmit={(event) => {
							event.preventDefault();
							event.stopPropagation();
							void form.handleSubmit();
						}}
					>
						<AppFieldSet>
							<AppFieldLegend>ข้อมูลข้อควรระวังและความสำคัญ</AppFieldLegend>

							<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
								<form.AppField name="category">
									{(field) => (
										<field.SelectField
											label="หมวดหมู่ข้อควรระวัง"
											options={categoryOptions}
											disabled={isSubmitting}
										/>
									)}
								</form.AppField>

								<form.AppField name="effectiveFrom">
									{(field) => (
										<field.DateField
											label="วันที่เริ่มมีผล"
											required
											disabled={isSubmitting}
										/>
									)}
								</form.AppField>
							</div>

							<form.Field name="severity">
								{(field) => (
									<div className="flex flex-col gap-2">
										<AppFieldLabel>ระดับความเร่งด่วนในการแจ้งเตือน</AppFieldLabel>
										<ToggleGroup
											value={[field.state.value]}
											onValueChange={(nextValues) => {
												const matched = severityOptions.find(
													(option) => option.value === nextValues[0],
												);
												if (matched) {
													field.handleChange(matched.value);
												}
											}}
											variant="outline"
											className="flex-wrap justify-start"
										>
											{severityOptions.map((option) => (
												<AppToggleGroupItem
													key={option.value}
													value={option.value}
												>
													{option.label}
												</AppToggleGroupItem>
											))}
										</ToggleGroup>
									</div>
								)}
							</form.Field>

							<form.AppField name="title">
								{(field) => (
									<field.TextField
										label="หัวข้อข้อควรระวัง"
										required
										disabled={isSubmitting}
										placeholder="เช่น งดใช้ยากลุ่มต้านอักเสบ, ความเสี่ยงสูงในการวางยาสลบ"
									/>
								)}
							</form.AppField>

							<form.AppField name="description">
								{(field) => (
									<field.TextareaField
										label="รายละเอียดคำแนะนำสำหรับทีมสัตวแพทย์"
										required
										rows={4}
										disabled={isSubmitting}
										placeholder="ระบุสาเหตุและแนวทางปฏิบัติที่ต้องระวังเมื่อสั่งยาหรือทำหัตถการ..."
									/>
								)}
							</form.AppField>
						</AppFieldSet>
					</form>
				</div>

				<AppSheetFooter className="flex flex-col-reverse gap-2 bg-card p-4 shadow-sm sm:flex-row sm:justify-between md:p-6">
					<Button
						type="button"
						variant="ghost"
						className={BUTTON_TRANSLUCENT_HOVER}
						disabled={isSubmitting}
						onClick={() => onOpenChange(false)}
					>
						ยกเลิก
					</Button>
					<Button type="submit" form={formId} size="sm" disabled={isSubmitting}>
						{isSubmitting ? (
							<>
								<Loader2
									className="animate-spin"
									data-icon="inline-start"
									aria-hidden="true"
								/>
								<span>กำลังบันทึกคำเตือน...</span>
							</>
						) : (
							<span>เพิ่มข้อควรระวัง</span>
						)}
					</Button>
				</AppSheetFooter>
			</AppSheetContent>
		</Sheet>
	);
}
