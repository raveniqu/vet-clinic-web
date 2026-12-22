import { Loader2, ShieldAlert } from "lucide-react";
import { useAllergyRecordSheet } from "#/client/features/encounters/hooks/use-allergy-record-sheet";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	AppFieldDescription,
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

export function AllergyRecordSheet() {
	const {
		formId,
		form,
		open,
		onOpenChange,
		petName,
		petCode,
		canChooseConfirmed,
		hasIntakePrefill,
		allergyTypeOptions,
		severityOptions,
		dataSourceOptions,
		verificationOptions,
		isSubmitting,
		submitError,
		clearSubmitError,
	} = useAllergyRecordSheet();

	return (
		<Sheet open={open} onOpenChange={onOpenChange}>
			<AppSheetContent
				showCloseButton={!isSubmitting}
				className="flex flex-col gap-0 p-0"
			>
				<AppSheetHeader className="gap-2 p-4 md:p-6">
					<AppSheetTitle icon={ShieldAlert}>
						บันทึกประวัติการแพ้ยา อาหาร หรือวัคซีน
					</AppSheetTitle>
					<AppSheetDescription>
						บันทึกข้อมูลเข้าประวัติความปลอดภัยกลางของ {petName} ({petCode})
					</AppSheetDescription>
				</AppSheetHeader>

				<div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-6 md:px-6">
					{hasIntakePrefill ? (
						<AppAlert
							alertType="info"
							title="ดึงคำบอกเล่าแรกรับเข้าสู่แบบฟอร์มแล้ว"
							description="สามารถตรวจทานชื่อสารที่แพ้และรายละเอียดอาการก่อนบันทึกได้ โดยข้อความตั้งต้นจากฝ่ายต้อนรับจะยังคงถูกเก็บรักษาไว้"
						/>
					) : null}

					{!canChooseConfirmed ? (
						<AppAlert
							alertType="warning"
							title="บันทึกในสถานะรอยืนยันโดยสัตวแพทย์"
							description="บทบาทผู้ช่วยสัตวแพทย์สามารถบันทึกคำบอกเล่าเจ้าของหรือเอกสารจากคลินิกอื่นในสถานะสงสัย / รอยืนยัน เพื่อให้สัตวแพทย์ตรวจสอบอีกครั้ง"
						/>
					) : null}

					{submitError ? (
						<AppAlert
							alertType="negative"
							title="ไม่สามารถบันทึกประวัติการแพ้ได้"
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
							<AppFieldLegend>รายละเอียดสารที่แพ้และอาการ</AppFieldLegend>

							<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
								<form.AppField name="allergyType">
									{(field) => (
										<field.SelectField
											label="ประเภทการแพ้"
											options={allergyTypeOptions}
											disabled={isSubmitting}
										/>
									)}
								</form.AppField>

								<form.AppField name="severity">
									{(field) => (
										<field.SelectField
											label="ระดับความรุนแรง"
											options={severityOptions}
											disabled={isSubmitting}
										/>
									)}
								</form.AppField>
							</div>

							<form.AppField name="allergenName">
								{(field) => (
									<field.TextField
										label="ชื่อสารก่อภูมิแพ้ / ชื่อสามัญทางยา / อาหาร"
										required
										disabled={isSubmitting}
										placeholder="เช่น Amoxicillin, โปรตีนจากเนื้อไก่, วัคซีนพิษสุนัขบ้า"
									/>
								)}
							</form.AppField>

							<form.AppField name="relatedProductName">
								{(field) => (
									<field.TextField
										label="ชื่อผลิตภัณฑ์หรือกลุ่มยาที่เกี่ยวข้อง (ถ้ามี)"
										disabled={isSubmitting}
										placeholder="เช่น ยากลุ่ม Penicillin หรือสูตรอาหารที่ระบุ"
									/>
								)}
							</form.AppField>

							<form.AppField name="reactionDescription">
								{(field) => (
									<field.TextareaField
										label="อาการแพ้ที่พบหรือคำบอกเล่า"
										required
										rows={3}
										disabled={isSubmitting}
										placeholder="เช่น ผื่นลมพิษ หน้าบวม อาเจียนเฉียบพลัน หรือซึมหลังได้รับสาร..."
									/>
								)}
							</form.AppField>
						</AppFieldSet>

						<AppFieldSet>
							<AppFieldLegend>การประเมินและแหล่งที่มาของข้อมูล</AppFieldLegend>

							<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
								<form.AppField name="dataSource">
									{(field) => (
										<field.SelectField
											label="แหล่งที่มาของข้อมูล"
											options={dataSourceOptions}
											disabled={isSubmitting}
										/>
									)}
								</form.AppField>

								<form.AppField name="identifiedDate">
									{(field) => (
										<field.DateField
											label="วันที่พบอาการหรือได้รับแจ้ง"
											disableFuture
											disabled={isSubmitting}
										/>
									)}
								</form.AppField>
							</div>

							{canChooseConfirmed ? (
								<form.Field name="verificationStatus">
									{(field) => (
										<div className="flex flex-col gap-2">
											<AppFieldLabel>สถานะการยืนยันทางคลินิก</AppFieldLabel>
											<ToggleGroup
												value={[field.state.value]}
												onValueChange={(nextValues) => {
													const matched = verificationOptions.find(
														(option) => option.value === nextValues[0],
													);
													if (matched) {
														field.handleChange(matched.value);
													}
												}}
												variant="outline"
												className="flex-wrap justify-start"
											>
												{verificationOptions.map((option) => (
													<AppToggleGroupItem
														key={option.value}
														value={option.value}
													>
														{option.label}
													</AppToggleGroupItem>
												))}
											</ToggleGroup>
											<AppFieldDescription>
												เลือก &ldquo;ยืนยันแล้ว&rdquo;
												เมื่อสัตวแพทย์ประเมินและมีหลักฐานชัดเจน
											</AppFieldDescription>
										</div>
									)}
								</form.Field>
							) : null}

							<form.AppField name="notes">
								{(field) => (
									<field.TextareaField
										label="คำแนะนำการหลีกเลี่ยงเพิ่มเติม (ถ้ามี)"
										rows={2}
										disabled={isSubmitting}
										placeholder="เช่น หลีกเลี่ยงยากลุ่มเดียวกันทุกชนิด หรือให้เฝ้าระวัง 30 นาที..."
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
								<span>กำลังบันทึกประวัติแพ้...</span>
							</>
						) : (
							<span>บันทึกประวัติการแพ้</span>
						)}
					</Button>
				</AppSheetFooter>
			</AppSheetContent>
		</Sheet>
	);
}
