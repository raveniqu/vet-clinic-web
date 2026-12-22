import { CheckCircle2, FileText, Lock, Sparkles } from "lucide-react";
import { useEncounterClinicalNoteCard } from "#/client/features/encounters/hooks/use-encounter-clinical-note-card";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	GhostBadge,
	InfoBadge,
	SuccessBadge,
} from "#/client/shared/components/app-badge";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardDescription,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import { Button } from "#/client/shared/shadcn/components/ui/button";

export function EncounterClinicalNoteCard() {
	const {
		form,
		encounterTypeLabel,
		isSigned,
		signedByName,
		signedAtLabel,
		updatedAtLabel,
		canEditIntakeFields,
		canEditVetAssessmentFields,
		submitButtonLabel,
		presets,
		appliedPresetLabel,
		applyPreset,
	} = useEncounterClinicalNoteCard();

	return (
		<AppCard>
			<AppCardHeader>
				<AppCardTitle>
					<FileText className="size-4 text-primary" aria-hidden="true" />
					<span>บันทึกการตรวจรักษา</span>
				</AppCardTitle>
				<AppCardDescription className="leading-relaxed">
					{isSigned && signedByName
						? `ลงนามรับรองเวชระเบียนโดย ${signedByName}${signedAtLabel ? ` · ${signedAtLabel}` : ""}`
						: updatedAtLabel
							? `บันทึกร่างล่าสุด · ${updatedAtLabel}`
							: "ยังไม่มีบันทึกเวชระเบียนในเคสนี้ สามารถกรอกข้อมูลและบันทึกร่างได้ทันที"}
				</AppCardDescription>
				<AppCardAction>
					{isSigned ? (
						<SuccessBadge>
							<CheckCircle2 aria-hidden="true" />
							<span>ลงนามรับรองแล้ว</span>
						</SuccessBadge>
					) : (
						<InfoBadge>ฉบับร่างระหว่างตรวจ</InfoBadge>
					)}
				</AppCardAction>
			</AppCardHeader>

			<AppCardContent className="flex flex-col gap-4">
				{!canEditVetAssessmentFields && canEditIntakeFields ? (
					<AppAlert
						alertType="ghost"
						title="สิทธิ์การบันทึกสำหรับผู้ช่วยสัตวแพทย์"
						description="สามารถช่วยบันทึกอาการสำคัญและอาการจากคำบอกเล่าเจ้าของได้ ส่วนผลตรวจร่างกาย การประเมินทางคลินิก แผนการรักษา และคำแนะนำกลับบ้านสงวนสิทธิ์เฉพาะสัตวแพทย์"
					/>
				) : null}

				{canEditVetAssessmentFields && presets.length > 0 ? (
					<div className="flex flex-col gap-2">
						<div className="flex flex-wrap items-center justify-between gap-2">
							<span className="flex items-center gap-2 text-sm font-medium text-foreground">
								<Sparkles className="size-4 text-primary" aria-hidden="true" />
								<span>ข้อความช่วยบันทึก ({encounterTypeLabel})</span>
							</span>
							<span className="text-xs text-muted-foreground">
								กดเพื่อแทรกข้อความลงในร่าง (ยังไม่บันทึกจนกว่าจะกดบันทึก)
							</span>
						</div>

						<div className="flex flex-wrap items-center gap-2">
							{presets.map((preset) => (
								<Button
									key={preset.id}
									type="button"
									variant="outline"
									size="xs"
									onClick={() => applyPreset(preset)}
								>
									<span>{preset.label}</span>
								</Button>
							))}
							{appliedPresetLabel ? (
								<GhostBadge>
									แทรกร่าง "{appliedPresetLabel}" แล้ว — ตรวจสอบก่อนบันทึก
								</GhostBadge>
							) : null}
						</div>
					</div>
				) : null}

				<form
					onSubmit={(event) => {
						event.preventDefault();
						event.stopPropagation();
						void form.handleSubmit();
					}}
					className="flex flex-col gap-4"
				>
					<form.AppField name="chiefComplaint">
						{(field) => (
							<field.TextareaField
								label="อาการสำคัญที่พามาตรวจ"
								rows={2}
								disabled={!canEditIntakeFields}
								placeholder="สรุปเหตุผลหลักที่พาสัตว์เลี้ยงมาพบสัตวแพทย์ในวันนี้..."
								className="leading-relaxed"
							/>
						)}
					</form.AppField>

					<form.AppField name="subjective">
						{(field) => (
							<field.TextareaField
								label="อาการจากคำบอกเล่าเจ้าของ"
								rows={3}
								disabled={!canEditIntakeFields}
								placeholder="รายละเอียดอาการ พฤติกรรมการกิน-ขับถ่าย ระยะเวลาที่เริ่มเป็น และประวัติการดูแลก่อนมาคลินิก..."
								className="leading-relaxed"
							/>
						)}
					</form.AppField>

					<form.AppField name="objective">
						{(field) => (
							<field.TextareaField
								label="ผลตรวจร่างกาย"
								rows={3}
								disabled={!canEditVetAssessmentFields}
								placeholder="ผลการตรวจร่างกายตามระบบ ฟังเสียงหัวใจ/ปอด คลำช่องท้อง ตรวจผิวหนัง ช่องปาก และต่อมน้ำเหลือง..."
								description={
									!canEditVetAssessmentFields && !isSigned
										? "เฉพาะสัตวแพทย์"
										: undefined
								}
								className="leading-relaxed"
							/>
						)}
					</form.AppField>

					<form.AppField name="assessment">
						{(field) => (
							<field.TextareaField
								label="การประเมินทางคลินิก"
								rows={3}
								disabled={!canEditVetAssessmentFields}
								placeholder="สรุปการประเมินอาการ ความรุนแรง การวินิจฉัยแยกโรค และความเชื่อมโยงกับผลตรวจ..."
								description={
									!canEditVetAssessmentFields && !isSigned
										? "เฉพาะสัตวแพทย์"
										: undefined
								}
								className="leading-relaxed"
							/>
						)}
					</form.AppField>

					<form.AppField name="plan">
						{(field) => (
							<field.TextareaField
								label="แผนการรักษา"
								rows={3}
								disabled={!canEditVetAssessmentFields}
								placeholder="แนวทางการรักษา การตรวจทางห้องปฏิบัติการเพิ่มเติม หัตถการ และแผนการใช้ยา..."
								description={
									!canEditVetAssessmentFields && !isSigned
										? "เฉพาะสัตวแพทย์"
										: undefined
								}
								className="leading-relaxed"
							/>
						)}
					</form.AppField>

					<form.AppField name="dischargeInstructions">
						{(field) => (
							<field.TextareaField
								label="คำแนะนำการดูแลเมื่อกลับบ้าน"
								rows={3}
								disabled={!canEditVetAssessmentFields}
								placeholder="คำแนะนำเรื่องอาหาร ยา การจำกัดกิจกรรม อาการที่ต้องเฝ้าระวัง และกำหนดนัดติดตามอาการ..."
								description={
									!canEditVetAssessmentFields && !isSigned
										? "เฉพาะสัตวแพทย์"
										: "ข้อมูลนี้จะถูกเชื่อมต่อไปยังสรุปก่อนปิดเคสและเอกสารส่งมอบให้เจ้าของ"
								}
								className="leading-relaxed"
							/>
						)}
					</form.AppField>

					{canEditIntakeFields ? (
						<div className="flex flex-wrap items-center justify-between gap-2">
							<span className="text-xs leading-relaxed text-muted-foreground">
								ระบบจะลงนามรับรองเวชระเบียนให้อัตโนมัติเมื่อสัตวแพทย์กดปิดเคส
							</span>
							<form.AppForm>
								<form.SubmitButton
									size="sm"
									loadingLabel="กำลังบันทึกเวชระเบียน..."
								>
									<span>{submitButtonLabel}</span>
								</form.SubmitButton>
							</form.AppForm>
						</div>
					) : (
						<div className="flex items-center justify-end gap-2 text-xs text-muted-foreground">
							<Lock className="size-4" aria-hidden="true" />
							<span>
								{isSigned
									? "เวชระเบียนถูกลงนามแล้ว ไม่สามารถแก้ไขร่างเดิมได้"
									: "อยู่ในโหมดอ่านอย่างเดียว"}
							</span>
						</div>
					)}
				</form>
			</AppCardContent>
		</AppCard>
	);
}
