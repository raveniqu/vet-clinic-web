import { HeartPulse, Loader2 } from "lucide-react";
import { useChronicConditionSheet } from "#/client/features/encounters/hooks/use-chronic-condition-sheet";
import { AppAlert } from "#/client/shared/components/app-alert";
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
import { Sheet } from "#/client/shared/shadcn/components/ui/sheet";

export function ChronicConditionSheet() {
	const {
		formId,
		form,
		open,
		onOpenChange,
		petName,
		petCode,
		canChooseConfirmedStatus,
		hasIntakePrefill,
		severityOptions,
		statusOptions,
		dataSourceOptions,
		isSubmitting,
		submitError,
		clearSubmitError,
	} = useChronicConditionSheet();

	return (
		<Sheet open={open} onOpenChange={onOpenChange}>
			<AppSheetContent
				showCloseButton={!isSubmitting}
				className="flex flex-col gap-0 p-0"
			>
				<AppSheetHeader className="gap-2 p-4 md:p-6">
					<AppSheetTitle icon={HeartPulse}>
						บันทึกโรคประจำตัวและโรคเรื้อรัง
					</AppSheetTitle>
					<AppSheetDescription>
						บันทึกภาวะโรคเรื้อรังหรือประวัติการรักษาต่อเนื่องของ {petName} ({petCode})
					</AppSheetDescription>
				</AppSheetHeader>

				<div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-6 md:px-6">
					{hasIntakePrefill ? (
						<AppAlert
							alertType="info"
							title="ดึงคำบอกเล่าแรกรับเข้าสู่แบบฟอร์มแล้ว"
							description="ตรวจทานชื่อโรคและแนวทางดูแลให้ชัดเจนก่อนบันทึก โดยข้อความตั้งต้นจากฝ่ายต้อนรับจะยังคงเก็บไว้เช่นเดิม"
						/>
					) : null}

					{!canChooseConfirmedStatus ? (
						<AppAlert
							alertType="warning"
							title="บันทึกในสถานะสงสัย / รอยืนยัน"
							description="บทบาทผู้ช่วยสัตวแพทย์สามารถบันทึกคำบอกเล่าเจ้าของหรือเอกสารจากคลินิกอื่นในสถานะรอยืนยันเพื่อให้สัตวแพทย์ตรวจสอบ"
						/>
					) : null}

					{submitError ? (
						<AppAlert
							alertType="negative"
							title="ไม่สามารถบันทึกโรคประจำตัวได้"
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
							<AppFieldLegend>ข้อมูลโรคประจำตัวและการวินิจฉัย</AppFieldLegend>

							<form.AppField name="conditionName">
								{(field) => (
									<field.TextField
										label="ชื่อโรคประจำตัวหรือภาวะเรื้อรัง"
										required
										disabled={isSubmitting}
										placeholder="เช่น โรคไตเรื้อรัง, โรคลิ้นหัวใจเสื่อม, เบาหวาน"
									/>
								)}
							</form.AppField>

							<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
								<form.AppField name="severity">
									{(field) => (
										<field.SelectField
											label="ระดับความรุนแรง"
											options={severityOptions}
											disabled={isSubmitting}
										/>
									)}
								</form.AppField>

								{canChooseConfirmedStatus ? (
									<form.AppField name="conditionStatus">
										{(field) => (
											<field.SelectField
												label="สถานะโรคในปัจจุบัน"
												options={statusOptions}
												disabled={isSubmitting}
											/>
										)}
									</form.AppField>
								) : null}
							</div>

							<form.AppField name="managementNotes">
								{(field) => (
									<field.TextareaField
										label="แนวทางการดูแลและข้อจำกัดทางการรักษา"
										required
										rows={3}
										disabled={isSubmitting}
										placeholder="เช่น กินอาหารเฉพาะโรค หลีกเลี่ยงยาที่มีผลต่อไต หรือตรวจค่าเลือดทุก 3 เดือน..."
									/>
								)}
							</form.AppField>
						</AppFieldSet>

						<AppFieldSet>
							<AppFieldLegend>แหล่งที่มาและข้อมูลอ้างอิงเพิ่มเติม</AppFieldLegend>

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

								<form.AppField name="diagnosedDate">
									{(field) => (
										<field.DateField
											label="วันที่เริ่มวินิจฉัยหรือทราบประวัติ"
											disableFuture
											disabled={isSubmitting}
										/>
									)}
								</form.AppField>
							</div>

							<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
								<form.AppField name="diagnosedByName">
									{(field) => (
										<field.TextField
											label="สัตวแพทย์ผู้วินิจฉัย (ถ้ามี)"
											disabled={isSubmitting}
											placeholder="ระบุชื่อสัตวแพทย์"
										/>
									)}
								</form.AppField>

								<form.AppField name="externalClinicName">
									{(field) => (
										<field.TextField
											label="คลินิกหรือโรงพยาบาลสัตว์เดิม (ถ้ามี)"
											disabled={isSubmitting}
											placeholder="กรณีมีประวัติรักษาต่อเนื่องจากที่อื่น"
										/>
									)}
								</form.AppField>
							</div>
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
								<span>กำลังบันทึกโรคประจำตัว...</span>
							</>
						) : (
							<span>บันทึกโรคประจำตัว</span>
						)}
					</Button>
				</AppSheetFooter>
			</AppSheetContent>
		</Sheet>
	);
}
