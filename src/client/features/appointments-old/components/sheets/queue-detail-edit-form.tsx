import { AlertTriangle, Footprints, Pencil, Siren } from "lucide-react";
import { useQueueDetailEditForm } from "#/client/features/appointments-old/hooks/use-queue-detail-edit-form";
import {
	AppFieldDescription,
	AppFieldError,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import {
	AppSelectContent,
	AppSelectTrigger,
} from "#/client/shared/components/app-select";
import { AppToggleGroupItem } from "#/client/shared/components/app-toggle-group";
import {
	Alert,
	AlertDescription,
	AlertTitle,
} from "#/client/shared/shadcn/components/ui/alert";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Field,
	FieldGroup,
	FieldLegend,
	FieldSet,
} from "#/client/shared/shadcn/components/ui/field";
import {
	Select,
	SelectGroup,
	SelectItem,
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";
import { Textarea } from "#/client/shared/shadcn/components/ui/textarea";
import { ToggleGroup } from "#/client/shared/shadcn/components/ui/toggle-group";

export function QueueDetailEditForm() {
	const {
		hasEntry,
		linkedEncounterNumber,
		priorityLevel,
		handlePriorityChange,
		veterinarianId,
		setVeterinarianId,
		vetSelectItems,
		isInService,
		showActiveVetChangeWarning,
		visitReason,
		setVisitReason,
		reasonPresets,
		applyReasonPreset,
		reasonError,
		reasonTextareaRef,
		notes,
		setNotes,
		handleSaveDetails,
	} = useQueueDetailEditForm();

	if (!hasEntry) {
		return null;
	}

	return (
		<form id="queue-detail-edit-form" noValidate onSubmit={handleSaveDetails}>
			<AppFieldSet>
				<AppFieldLegend>
					<Pencil aria-hidden="true" />
					<span>แก้ไขข้อมูลคิว</span>
				</AppFieldLegend>

				<FieldGroup className="gap-6 px-2">
					<FieldSet className="gap-2">
						<FieldLegend
							variant="label"
							id="detail-priority-legend"
							className="mb-0 text-sm text-muted-foreground"
						>
							ระดับความเร่งด่วน
						</FieldLegend>
						<ToggleGroup
							aria-labelledby="detail-priority-legend"
							value={[priorityLevel]}
							onValueChange={handlePriorityChange}
							spacing={2}
							className="flex-wrap"
							size="sm"
						>
							<AppToggleGroupItem value="NORMAL">
								<Footprints aria-hidden="true" />
								<span>ปกติ</span>
							</AppToggleGroupItem>
							<AppToggleGroupItem
								value="URGENT"
								className="aria-pressed:bg-warning/15 aria-pressed:text-yellow-700 dark:aria-pressed:text-yellow-400"
							>
								<AlertTriangle aria-hidden="true" />
								<span>เร่งด่วน</span>
							</AppToggleGroupItem>
							<AppToggleGroupItem
								value="EMERGENCY"
								className="aria-pressed:bg-destructive/15 aria-pressed:text-destructive dark:aria-pressed:text-destructive"
							>
								<Siren aria-hidden="true" />
								<span>ฉุกเฉิน</span>
							</AppToggleGroupItem>
						</ToggleGroup>
					</FieldSet>

					<Field className="gap-2">
						<AppFieldLabel htmlFor="detail-vet-select" className="text-sm">
							สัตวแพทย์ผู้รับเคส
						</AppFieldLabel>
						<Select
							items={vetSelectItems}
							value={veterinarianId}
							onValueChange={setVeterinarianId}
						>
							<AppSelectTrigger id="detail-vet-select" className="w-full">
								<SelectValue />
							</AppSelectTrigger>
							<AppSelectContent align="start">
								<SelectGroup>
									{vetSelectItems.map((vet) => (
										<SelectItem
											key={vet.value}
											value={vet.value}
											disabled={vet.disabled}
										>
											{vet.label}
										</SelectItem>
									))}
								</SelectGroup>
							</AppSelectContent>
						</Select>
						{isInService ? (
							<AppFieldDescription>
								คิวนี้กำลังเปิดเวชระเบียน OPD อยู่ จึงต้องระบุสัตวแพทย์รับผิดชอบเสมอ
							</AppFieldDescription>
						) : null}

						{showActiveVetChangeWarning ? (
							<Alert className="mt-2 gap-2 rounded-2xl has-[>svg]:gap-x-4">
								<AlertTriangle className="text-warning" aria-hidden="true" />
								<AlertTitle className="text-sm font-semibold">
									เปลี่ยนสัตวแพทย์ระหว่างกำลังตรวจ
								</AlertTitle>
								<AlertDescription className="text-sm leading-relaxed">
									เวชระเบียน {linkedEncounterNumber ?? "OPD"} กำลังเปิดอยู่
									การบันทึกจะโอนผู้รับผิดชอบเคสนี้ไปยังสัตวแพทย์ท่านใหม่
								</AlertDescription>
							</Alert>
						) : null}
					</Field>

					<Field data-invalid={Boolean(reasonError)} className="gap-2">
						<AppFieldLabel htmlFor="detail-visit-reason" className="text-sm">
							<span>อาการเบื้องต้น / เหตุผลที่มาคลินิก</span>
							<span className="font-bold text-destructive">*</span>
						</AppFieldLabel>
						<div className="flex flex-wrap gap-2">
							{reasonPresets.map((preset) => (
								<Button
									key={preset}
									type="button"
									size="sm"
									variant="outline"
									className="rounded-full"
									onClick={() => applyReasonPreset(preset)}
								>
									{preset}
								</Button>
							))}
						</div>
						<Textarea
							id="detail-visit-reason"
							ref={reasonTextareaRef}
							value={visitReason}
							aria-invalid={Boolean(reasonError)}
							aria-describedby={
								reasonError ? "detail-visit-reason-error" : undefined
							}
							placeholder="ระบุอาการเบื้องต้นหรือบริการที่ต้องการ..."
							onChange={(event) => setVisitReason(event.target.value)}
						/>
						{reasonError ? (
							<AppFieldError id="detail-visit-reason-error">
								{reasonError}
							</AppFieldError>
						) : null}
					</Field>

					<Field className="gap-2">
						<AppFieldLabel htmlFor="detail-notes" className="text-sm">
							หมายเหตุภายในคลินิก
						</AppFieldLabel>
						<Textarea
							id="detail-notes"
							value={notes}
							placeholder="บันทึกข้อมูลเพิ่มเติมสำหรับเจ้าหน้าที่และสัตวแพทย์..."
							onChange={(event) => setNotes(event.target.value)}
						/>
					</Field>
				</FieldGroup>
			</AppFieldSet>
		</form>
	);
}
