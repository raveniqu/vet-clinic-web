import {
	ChevronDown,
	ChevronUp,
	ExternalLink,
	Plus,
	Scale,
} from "lucide-react";
import { useEncounterWeightCard } from "#/client/features/encounters/hooks/use-encounter-weight-card";
import {
	GhostBadge,
	InfoBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardDescription,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import {
	AppFieldError,
	AppFieldLabel,
} from "#/client/shared/components/app-field";
import { extractFormErrorMessage } from "#/client/shared/components/app-form";
import {
	AppInputGroup,
	AppInputGroupInput,
} from "#/client/shared/components/app-input-group";
import {
	AppButtonLink,
	BUTTON_TRANSLUCENT_HOVER,
} from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "#/client/shared/shadcn/components/ui/collapsible";
import { Field } from "#/client/shared/shadcn/components/ui/field";
import {
	InputGroupAddon,
	InputGroupText,
} from "#/client/shared/shadcn/components/ui/input-group";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "#/client/shared/shadcn/components/ui/table";

export function EncounterWeightCard() {
	const {
		form,
		petId,
		canRecordWeight,
		canNavigatePetProfile,
		hasLatestWeight,
		latestWeightText,
		weightDelta,
		latestMeasuredLabel,
		isWeighedToday,
		totalWeightCount,
		recentWeightRows,
		historyExpanded,
		toggleHistoryExpanded,
	} = useEncounterWeightCard();

	return (
		<AppCard>
			<AppCardHeader>
				<AppCardTitle>
					<Scale className="size-4 text-primary" aria-hidden="true" />
					<span>น้ำหนักตัวสัตว์เลี้ยง</span>
				</AppCardTitle>
				<AppCardDescription className="leading-relaxed">
					บันทึกตรงเข้าประวัติน้ำหนักประจำตัวสัตว์เลี้ยงเพื่ออ้างอิงขนาดยาและติดตามแนวโน้ม
				</AppCardDescription>
				<AppCardAction>
					{isWeighedToday ? (
						<SuccessBadge>ชั่งวันนี้แล้ว</SuccessBadge>
					) : (
						<WarningBadge>ยังไม่ได้ชั่งวันนี้</WarningBadge>
					)}
				</AppCardAction>
			</AppCardHeader>

			<AppCardContent className="flex flex-col gap-4">
				<div className="flex flex-wrap items-baseline justify-between gap-2">
					<div className="flex flex-wrap items-center gap-2">
						<span className="text-xl font-semibold tracking-tight text-foreground tabular-nums">
							{latestWeightText}
						</span>
						{weightDelta ? (
							weightDelta.tone === "warning" ? (
								<WarningBadge className="tabular-nums">
									{weightDelta.text}
								</WarningBadge>
							) : weightDelta.tone === "info" ? (
								<InfoBadge className="tabular-nums">
									{weightDelta.text}
								</InfoBadge>
							) : (
								<GhostBadge className="tabular-nums">
									{weightDelta.text}
								</GhostBadge>
							)
						) : null}
					</div>

					{hasLatestWeight && latestMeasuredLabel ? (
						<span className="text-xs text-muted-foreground tabular-nums">
							ชั่งล่าสุด {latestMeasuredLabel}
						</span>
					) : null}
				</div>

				{canRecordWeight ? (
					<form
						onSubmit={(event) => {
							event.preventDefault();
							event.stopPropagation();
							void form.handleSubmit();
						}}
						noValidate
						className="flex flex-col gap-2"
					>
						<form.Field name="weightKgInput">
							{(field) => {
								const firstError = extractFormErrorMessage(
									field.state.meta.errors[0],
								);
								const isInvalid = Boolean(firstError);
								return (
									<Field data-invalid={isInvalid} className="gap-2">
										<AppFieldLabel htmlFor="encounter-weight-input">
											ชั่งน้ำหนักใหม่
										</AppFieldLabel>
										<div className="flex items-start gap-2">
											<div className="min-w-0 flex-1">
												<AppInputGroup>
													<AppInputGroupInput
														id="encounter-weight-input"
														name={field.name}
														inputMode="decimal"
														placeholder="เช่น 4.95"
														value={field.state.value}
														aria-invalid={isInvalid}
														className="tabular-nums"
														onBlur={field.handleBlur}
														onChange={(event) =>
															field.handleChange(event.target.value)
														}
													/>
													<InputGroupAddon align="inline-end">
														<InputGroupText>กก.</InputGroupText>
													</InputGroupAddon>
												</AppInputGroup>
											</div>

											<form.AppForm>
												<form.SubmitButton
													size="default"
													loadingLabel="กำลังบันทึก..."
												>
													<Plus data-icon="inline-start" aria-hidden="true" />
													<span>บันทึกน้ำหนัก</span>
												</form.SubmitButton>
											</form.AppForm>
										</div>
										{firstError ? (
											<AppFieldError>{firstError}</AppFieldError>
										) : null}
									</Field>
								);
							}}
						</form.Field>
					</form>
				) : null}

				<Separator />

				<Collapsible
					open={historyExpanded}
					onOpenChange={toggleHistoryExpanded}
					className="flex flex-col gap-3"
				>
					<div className="flex flex-wrap items-center justify-between gap-2">
						<CollapsibleTrigger
							render={
								<Button
									type="button"
									variant="ghost"
									size="xs"
									className={BUTTON_TRANSLUCENT_HOVER}
								/>
							}
						>
							<span className="tabular-nums">
								ประวัติน้ำหนักย้อนหลัง ({totalWeightCount} ครั้ง)
							</span>
							{historyExpanded ? (
								<ChevronUp data-icon="inline-end" aria-hidden="true" />
							) : (
								<ChevronDown data-icon="inline-end" aria-hidden="true" />
							)}
						</CollapsibleTrigger>

						{canNavigatePetProfile ? (
							<AppButtonLink
								to="/pets/$petId"
								params={{ petId: String(petId) }}
								variant="ghost"
								size="xs"
								className={BUTTON_TRANSLUCENT_HOVER}
							>
								<span>ดูกราฟในโปรไฟล์</span>
								<ExternalLink data-icon="inline-end" aria-hidden="true" />
							</AppButtonLink>
						) : null}
					</div>

					<CollapsibleContent>
						{recentWeightRows.length === 0 ? (
							<p className="text-sm leading-relaxed text-muted-foreground">
								ยังไม่มีประวัติการบันทึกน้ำหนัก
							</p>
						) : (
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>วันที่ชั่ง</TableHead>
										<TableHead className="text-right">น้ำหนักตัว</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{recentWeightRows.map((row) => (
										<TableRow key={row.weightId}>
											<TableCell className="tabular-nums">
												{row.measuredShortDateLabel}
											</TableCell>
											<TableCell className="text-right font-medium tabular-nums">
												{row.weightKgLabel}
											</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						)}
					</CollapsibleContent>
				</Collapsible>
			</AppCardContent>
		</AppCard>
	);
}
