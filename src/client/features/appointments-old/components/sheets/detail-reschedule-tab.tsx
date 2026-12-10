import { AlertTriangle, CalendarClock, Info } from "lucide-react";
import { useDetailRescheduleTab } from "#/client/features/appointments-old/hooks/use-detail-reschedule-tab";
import { AppFieldLabel } from "#/client/shared/components/app-field";
import {
	AppSelectContent,
	AppSelectTrigger,
} from "#/client/shared/components/app-select";
import {
	Alert,
	AlertDescription,
	AlertTitle,
} from "#/client/shared/shadcn/components/ui/alert";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Field } from "#/client/shared/shadcn/components/ui/field";
import { Input } from "#/client/shared/shadcn/components/ui/input";
import {
	Select,
	SelectGroup,
	SelectItem,
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";

export function DetailRescheduleTab() {
	const {
		hasAppointment,
		rescheduleDate,
		setRescheduleDate,
		rescheduleStartMin,
		setRescheduleStartMin,
		rescheduleVetId,
		setRescheduleVetId,
		rescheduleTimeOptions,
		rescheduleVetOptions,
		rescheduleEvaluation,
		handleSubmitReschedulePreview,
	} = useDetailRescheduleTab();

	if (!hasAppointment) return null;

	return (
		<div className="flex flex-col gap-4">
			<Alert className="gap-2 has-[>svg]:gap-x-4">
				<Info className="size-4 text-primary" aria-hidden="true" />
				<AlertTitle className="text-sm font-semibold">
					เลื่อนนัดแบบเก็บประวัติต่อเนื่อง
				</AlertTitle>
				<AlertDescription className="text-sm leading-relaxed">
					ระบบจะสร้างใบนัดหมายใหม่ในวัน-เวลาที่เลือกและเชื่อมโยงประวัติกับใบนัดเดิม
					(หากต้องการแก้ไขรายการบริการหรือหมายเหตุในใบนัดเดิม ให้กดปุ่ม “แก้ไขรายละเอียด”
					ด้านล่าง)
				</AlertDescription>
			</Alert>

			<div className="flex flex-col gap-4 rounded-xl bg-muted/40 p-4">
				<div className="flex items-center gap-2 text-sm font-semibold text-foreground">
					<CalendarClock className="size-4 text-primary" aria-hidden="true" />
					<span>เลือกวัน-เวลา และสัตวแพทย์ใหม่</span>
				</div>

				<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
					<Field className="gap-2">
						<AppFieldLabel htmlFor="detail-reschedule-date">
							วันที่ใหม่
						</AppFieldLabel>
						<Input
							id="detail-reschedule-date"
							type="date"
							value={rescheduleDate}
							onChange={(e) => setRescheduleDate(e.target.value)}
						/>
					</Field>

					<Field className="gap-2">
						<AppFieldLabel htmlFor="detail-reschedule-time">
							เวลาเริ่มต้น
						</AppFieldLabel>
						<Select
							items={rescheduleTimeOptions}
							value={String(rescheduleStartMin)}
							onValueChange={(val) => {
								if (val) setRescheduleStartMin(Number(val));
							}}
						>
							<AppSelectTrigger id="detail-reschedule-time" className="w-full">
								<SelectValue />
							</AppSelectTrigger>
							<AppSelectContent>
								<SelectGroup>
									{rescheduleTimeOptions.map((opt) => (
										<SelectItem
											key={opt.value}
											value={opt.value}
											disabled={opt.disabled}
										>
											{opt.label}
										</SelectItem>
									))}
								</SelectGroup>
							</AppSelectContent>
						</Select>
					</Field>

					<Field className="gap-2">
						<AppFieldLabel htmlFor="detail-reschedule-vet">
							สัตวแพทย์
						</AppFieldLabel>
						<Select
							items={rescheduleVetOptions}
							value={
								rescheduleVetId === null
									? "UNASSIGNED"
									: String(rescheduleVetId)
							}
							onValueChange={(val) => {
								if (val) {
									setRescheduleVetId(val === "UNASSIGNED" ? null : Number(val));
								}
							}}
						>
							<AppSelectTrigger id="detail-reschedule-vet" className="w-full">
								<SelectValue />
							</AppSelectTrigger>
							<AppSelectContent>
								<SelectGroup>
									{rescheduleVetOptions.map((opt) => (
										<SelectItem key={opt.value} value={opt.value}>
											{opt.label}
										</SelectItem>
									))}
								</SelectGroup>
							</AppSelectContent>
						</Select>
					</Field>
				</div>

				{rescheduleEvaluation && !rescheduleEvaluation.isAvailable ? (
					<Alert variant="destructive" className="gap-2 has-[>svg]:gap-x-4">
						<AlertTriangle className="size-4" aria-hidden="true" />
						<AlertTitle className="text-sm font-semibold">
							ช่วงเวลาใหม่ไม่พร้อมรับนัด
						</AlertTitle>
						<AlertDescription className="text-sm leading-relaxed">
							{rescheduleEvaluation.hardConflicts[0]?.message}
						</AlertDescription>
					</Alert>
				) : null}

				<div className="flex justify-end">
					<Button
						type="button"
						size="sm"
						disabled={!rescheduleEvaluation?.isAvailable}
						onClick={handleSubmitReschedulePreview}
					>
						ดำเนินการยืนยันเลื่อนนัด
					</Button>
				</div>
			</div>
		</div>
	);
}
