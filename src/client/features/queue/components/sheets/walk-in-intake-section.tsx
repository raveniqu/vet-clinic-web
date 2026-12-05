import { cn } from "cn";
import {
	AlertTriangle,
	Check,
	ClipboardList,
	Footprints,
	Lock,
	Siren,
} from "lucide-react";
import { useWalkInIntakeSection } from "#/client/features/queue/hooks/use-walk-in-intake-section";
import { GhostBadge, InfoBadge } from "#/client/shared/components/app-badge";
import {
	AppFieldDescription,
	AppFieldError,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
	AppFieldTitle,
} from "#/client/shared/components/app-field";
import {
	AppSelectContent,
	AppSelectTrigger,
} from "#/client/shared/components/app-select";
import {
	Alert,
	AlertAction,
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
	RadioGroup,
	RadioGroupItem,
} from "#/client/shared/shadcn/components/ui/radio-group";
import {
	Select,
	SelectGroup,
	SelectItem,
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";
import { Switch } from "#/client/shared/shadcn/components/ui/switch";
import { Textarea } from "#/client/shared/shadcn/components/ui/textarea";

export function WalkInIntakeSection() {
	const {
		isCard2Unlocked,
		lockBannerMessage,
		nextQueueNumber,
		priorityLevel,
		isEmergencySelected,
		callImmediately,
		priorityImpactDescription,
		visitReason,
		visitReasonError,
		visitReasonRef,
		visitReasonPresets,
		activePresetSet,
		veterinarianId,
		vetOptions,
		notes,
		handlePriorityChange,
		handleCallImmediatelyChange,
		toggleVisitReasonPreset,
		handleVisitReasonChange,
		handleVetChange,
		handleNotesChange,
	} = useWalkInIntakeSection();

	return (
		<AppFieldSet className="gap-4">
			<AppFieldLegend className="flex w-full items-center justify-between gap-2">
				<span className="inline-flex items-center gap-2">
					<ClipboardList aria-hidden="true" />
					<span>อาการและความเร่งด่วน</span>
				</span>
				{isCard2Unlocked ? (
					<InfoBadge>คิวถัดไป {nextQueueNumber}</InfoBadge>
				) : (
					<GhostBadge>รอระบุสัตว์เลี้ยง</GhostBadge>
				)}
			</AppFieldLegend>

			{!isCard2Unlocked && lockBannerMessage ? (
				<Alert className="gap-2 rounded-2xl bg-muted/60 has-[>svg]:gap-x-4">
					<Lock className="size-4 text-muted-foreground" aria-hidden="true" />
					<AlertDescription className="text-sm leading-relaxed">
						{lockBannerMessage}
					</AlertDescription>
				</Alert>
			) : null}

			<FieldSet
				disabled={!isCard2Unlocked}
				className={cn(
					"gap-6 transition-opacity duration-150",
					!isCard2Unlocked && "pointer-events-none opacity-45 select-none",
				)}
			>
				<FieldGroup className="gap-6 px-2">
					<FieldSet className="gap-2">
						<FieldLegend
							variant="label"
							id="walkin-priority-legend"
							className="mb-0 text-sm text-muted-foreground"
						>
							ระดับความเร่งด่วน
						</FieldLegend>
						<RadioGroup
							aria-labelledby="walkin-priority-legend"
							value={priorityLevel}
							onValueChange={handlePriorityChange}
							disabled={!isCard2Unlocked}
							className="grid grid-cols-1 gap-2 sm:grid-cols-3"
						>
							{(
								[
									{
										id: "walkin-priority-normal",
										value: "NORMAL",
										label: "ปกติ",
										icon: Footprints,
										activeIconClass: "bg-primary text-primary-foreground",
									},
									{
										id: "walkin-priority-urgent",
										value: "URGENT",
										label: "เร่งด่วน",
										icon: AlertTriangle,
										activeIconClass: "bg-warning text-warning-foreground",
									},
									{
										id: "walkin-priority-emergency",
										value: "EMERGENCY",
										label: "ฉุกเฉิน",
										icon: Siren,
										activeIconClass:
											"bg-destructive text-destructive-foreground",
									},
								] as const
							).map((option) => {
								const isSelected = priorityLevel === option.value;
								const IconComponent = option.icon;

								return (
									<AppFieldLabel
										key={option.value}
										htmlFor={option.id}
										className={cn(
											"min-h-16 justify-center",
											isCard2Unlocked ? "cursor-pointer" : "cursor-not-allowed",
										)}
									>
										<Field
											orientation="horizontal"
											className="min-h-11 w-full items-center justify-between gap-2 px-4! py-2!"
										>
											<div className="flex min-w-0 items-center gap-2">
												<div
													className={cn(
														"flex size-8 shrink-0 items-center justify-center rounded-full transition-colors",
														isSelected
															? option.activeIconClass
															: "bg-muted text-muted-foreground",
													)}
												>
													<IconComponent
														className="size-4"
														aria-hidden="true"
													/>
												</div>
												<AppFieldTitle className="text-sm leading-relaxed font-medium text-foreground">
													{option.label}
												</AppFieldTitle>
											</div>
											<RadioGroupItem
												value={option.value}
												id={option.id}
												disabled={!isCard2Unlocked}
											/>
										</Field>
									</AppFieldLabel>
								);
							})}
						</RadioGroup>
						<AppFieldDescription className="text-xs leading-relaxed">
							{priorityImpactDescription}
						</AppFieldDescription>
					</FieldSet>

					{isEmergencySelected ? (
						<Alert
							variant="destructive"
							className="gap-2 rounded-2xl has-[>svg]:gap-x-4"
						>
							<Siren aria-hidden="true" />
							<AlertTitle className="text-sm font-semibold">
								เรียกคิวเข้าห้องตรวจทันทีหลังออกบัตร (CALLED)
							</AlertTitle>
							<AlertDescription className="text-sm leading-relaxed">
								เปิดใช้เมื่อพร้อมรับตัวสัตว์ป่วยเข้าห้องตรวจทันทีโดยไม่ต้องพักรอในคอลัมน์รอเรียก
							</AlertDescription>
							<AlertAction>
								<Switch
									id="walkin-call-immediately"
									checked={callImmediately}
									disabled={!isCard2Unlocked}
									onCheckedChange={handleCallImmediatelyChange}
									aria-label="เรียกคิวเข้าห้องตรวจทันทีหลังออกบัตร"
								/>
							</AlertAction>
						</Alert>
					) : null}

					<Field data-invalid={Boolean(visitReasonError)} className="gap-2">
						<AppFieldLabel htmlFor="walkin-visit-reason" className="text-sm">
							<span>อาการเบื้องต้น / บริการที่ต้องการ</span>
							<span className="font-bold text-destructive">*</span>
						</AppFieldLabel>
						<div className="flex flex-wrap gap-2">
							{visitReasonPresets.map((preset) => {
								const isSelected = activePresetSet.has(preset);
								return (
									<Button
										key={preset}
										type="button"
										size="sm"
										variant={isSelected ? "default" : "outline"}
										aria-pressed={isSelected}
										disabled={!isCard2Unlocked}
										className="rounded-full"
										onClick={() => toggleVisitReasonPreset(preset)}
									>
										{isSelected ? (
											<Check data-icon="inline-start" aria-hidden="true" />
										) : null}
										<span>{preset}</span>
									</Button>
								);
							})}
						</div>
						<Textarea
							id="walkin-visit-reason"
							ref={visitReasonRef}
							value={visitReason}
							disabled={!isCard2Unlocked}
							aria-invalid={Boolean(visitReasonError)}
							aria-describedby={
								visitReasonError ? "walkin-visit-reason-error" : undefined
							}
							placeholder="ระบุอาการที่พบ เช่น ซึมไม่กินอาหาร มีไข้ หรือเลือกจากหัวข้อด้านบน..."
							onChange={handleVisitReasonChange}
						/>
						{visitReasonError ? (
							<AppFieldError id="walkin-visit-reason-error">
								{visitReasonError}
							</AppFieldError>
						) : null}
					</Field>

					<Field className="gap-2">
						<AppFieldLabel htmlFor="walkin-vet-select" className="text-sm">
							สัตวแพทย์ที่รับเคส
						</AppFieldLabel>
						<Select
							items={vetOptions}
							value={veterinarianId}
							disabled={!isCard2Unlocked}
							onValueChange={handleVetChange}
						>
							<AppSelectTrigger id="walkin-vet-select" className="w-full">
								<SelectValue />
							</AppSelectTrigger>
							<AppSelectContent align="start">
								<SelectGroup>
									{vetOptions.map((vet) => (
										<SelectItem key={vet.value} value={vet.value}>
											{vet.label}
										</SelectItem>
									))}
								</SelectGroup>
							</AppSelectContent>
						</Select>
					</Field>

					<Field className="gap-2">
						<AppFieldLabel htmlFor="walkin-notes" className="text-sm">
							หมายเหตุหน้าเคาน์เตอร์ (ไม่บังคับ)
						</AppFieldLabel>
						<Textarea
							id="walkin-notes"
							value={notes}
							disabled={!isCard2Unlocked}
							placeholder="บันทึกเพิ่มเติมสำหรับสัตวแพทย์หรือผู้ช่วย..."
							onChange={handleNotesChange}
						/>
					</Field>
				</FieldGroup>
			</FieldSet>
		</AppFieldSet>
	);
}
