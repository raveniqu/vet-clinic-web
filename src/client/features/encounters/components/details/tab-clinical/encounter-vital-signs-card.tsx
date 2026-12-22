import { Clock, HeartPulse, Lock, Plus } from "lucide-react";
import { useEncounterVitalSignsCard } from "#/client/features/encounters/hooks/use-encounter-vital-signs-card";
import { GhostBadge, InfoBadge } from "#/client/shared/components/app-badge";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardDescription,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/client/shared/shadcn/components/ui/empty";
import { Item, ItemContent } from "#/client/shared/shadcn/components/ui/item";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "#/client/shared/shadcn/components/ui/table";

export function EncounterVitalSignsCard() {
	const {
		isTerminal,
		canRecordVitalSign,
		latestVitalSign,
		hasExtraChecksOnLatest,
		timelineItems,
		openRecordVitalSign,
	} = useEncounterVitalSignsCard();

	return (
		<AppCard>
			<AppCardHeader>
				<AppCardTitle>
					<HeartPulse className="size-4 text-primary" aria-hidden="true" />
					<span>สัญญาณชีพ</span>
				</AppCardTitle>
				<AppCardDescription className="leading-relaxed">
					ติดตามค่าตรวจวัดแรกรับและแนวโน้มระหว่างตรวจรักษาต่อเนื่องในเคสนี้
				</AppCardDescription>
				{isTerminal || (canRecordVitalSign && latestVitalSign !== null) ? (
					<AppCardAction>
						{isTerminal ? (
							<GhostBadge>
								<Lock aria-hidden="true" />
								<span>ล็อกตามสถานะเคส</span>
							</GhostBadge>
						) : (
							<Button
								type="button"
								variant="ghost"
								size="xs"
								className={BUTTON_TRANSLUCENT_HOVER}
								onClick={openRecordVitalSign}
							>
								<Plus data-icon="inline-start" aria-hidden="true" />
								<span>วัดซ้ำ</span>
							</Button>
						)}
					</AppCardAction>
				) : null}
			</AppCardHeader>

			<AppCardContent className="flex flex-col gap-4">
				{latestVitalSign === null ? (
					<Empty className="p-6">
						<EmptyHeader>
							<EmptyMedia variant="icon">
								<HeartPulse aria-hidden="true" />
							</EmptyMedia>
							<EmptyTitle className="text-sm font-semibold">
								ยังไม่มีบันทึกสัญญาณชีพในเคสนี้
							</EmptyTitle>
							<EmptyDescription className="text-sm leading-relaxed">
								บันทึกอุณหภูมิ ชีพจร การหายใจ และการประเมินอาการเพื่อติดตามผลระหว่างตรวจ
							</EmptyDescription>
						</EmptyHeader>
						{canRecordVitalSign ? (
							<EmptyContent>
								<Button type="button" size="sm" onClick={openRecordVitalSign}>
									<Plus data-icon="inline-start" aria-hidden="true" />
									<span>บันทึกสัญญาณชีพแรกรับ</span>
								</Button>
							</EmptyContent>
						) : null}
					</Empty>
				) : (
					<>
						<div className="flex flex-col gap-3">
							<div className="flex flex-wrap items-center justify-between gap-2">
								<div className="flex items-center gap-2 text-xs text-muted-foreground tabular-nums">
									<Clock className="size-4" aria-hidden="true" />
									<span>
										ล่าสุด {latestVitalSign.measuredClockLabel} · โดย{" "}
										{latestVitalSign.recordedByName}
									</span>
								</div>
								<InfoBadge className="tabular-nums">
									บันทึกแล้ว {timelineItems.length} ครั้ง
								</InfoBadge>
							</div>

							<div className="grid grid-cols-3 gap-2">
								<Item
									variant="muted"
									size="xs"
									className="flex-col items-start gap-1 p-3"
								>
									<ItemContent className="gap-1">
										<span className="text-xs text-muted-foreground">อุณหภูมิ</span>
										<div className="flex flex-wrap items-baseline gap-1">
											<span className="text-base font-semibold text-foreground tabular-nums">
												{latestVitalSign.temperatureValueText}
											</span>
											<span className="text-xs text-muted-foreground">°C</span>
										</div>
									</ItemContent>
								</Item>

								<Item
									variant="muted"
									size="xs"
									className="flex-col items-start gap-1 p-3"
								>
									<ItemContent className="gap-1">
										<span className="text-xs text-muted-foreground">ชีพจร</span>
										<div className="flex flex-wrap items-baseline gap-1">
											<span className="text-base font-semibold text-foreground tabular-nums">
												{latestVitalSign.heartRateValueText}
											</span>
											<span className="text-xs text-muted-foreground">
												ครั้ง/น.
											</span>
										</div>
									</ItemContent>
								</Item>

								<Item
									variant="muted"
									size="xs"
									className="flex-col items-start gap-1 p-3"
								>
									<ItemContent className="gap-1">
										<span className="text-xs text-muted-foreground">
											การหายใจ
										</span>
										<div className="flex flex-wrap items-baseline gap-1">
											<span className="text-base font-semibold text-foreground tabular-nums">
												{latestVitalSign.respiratoryRateValueText}
											</span>
											<span className="text-xs text-muted-foreground">
												ครั้ง/น.
											</span>
										</div>
									</ItemContent>
								</Item>
							</div>

							{hasExtraChecksOnLatest ? (
								<Item
									variant="outline"
									size="xs"
									className="flex-col items-stretch gap-2 p-3"
								>
									<dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
										{latestVitalSign.mucousMembraneLabel ? (
											<div className="flex flex-col gap-1">
												<dt className="text-xs text-muted-foreground">
													สีเยื่อเมือก
												</dt>
												<dd className="font-medium text-foreground">
													{latestVitalSign.mucousMembraneLabel}
												</dd>
											</div>
										) : null}

										{latestVitalSign.crtLabel ? (
											<div className="flex flex-col gap-1">
												<dt className="text-xs text-muted-foreground">
													ระยะเวลาเลือดไหลกลับ (CRT)
												</dt>
												<dd className="font-medium text-foreground tabular-nums">
													{latestVitalSign.crtLabel}
												</dd>
											</div>
										) : null}

										{latestVitalSign.dehydrationLabel ? (
											<div className="flex flex-col gap-1">
												<dt className="text-xs text-muted-foreground">
													ภาวะขาดน้ำ
												</dt>
												<dd className="font-medium text-foreground tabular-nums">
													{latestVitalSign.dehydrationLabel}
												</dd>
											</div>
										) : null}

										{latestVitalSign.bcsLabel ? (
											<div className="flex flex-col gap-1">
												<dt className="text-xs text-muted-foreground">
													ความสมบูรณ์ร่างกาย (BCS)
												</dt>
												<dd className="font-medium text-foreground tabular-nums">
													{latestVitalSign.bcsLabel}
												</dd>
											</div>
										) : null}

										{latestVitalSign.painScoreLabel ? (
											<div className="flex flex-col gap-1">
												<dt className="text-xs text-muted-foreground">
													คะแนนความเจ็บปวด
												</dt>
												<dd className="font-medium text-foreground tabular-nums">
													{latestVitalSign.painScoreLabel}
												</dd>
											</div>
										) : null}
									</dl>

									{latestVitalSign.notes ? (
										<>
											<Separator />
											<p className="text-sm leading-relaxed text-muted-foreground">
												{latestVitalSign.notes}
											</p>
										</>
									) : null}
								</Item>
							) : null}
						</div>

						<Separator />

						<div className="flex flex-col gap-2">
							<p className="text-sm font-medium text-foreground">
								ตารางประวัติการวัดในเคสนี้
							</p>
							<div className="max-h-56 overflow-y-auto">
								<Table>
									<TableHeader>
										<TableRow>
											<TableHead>เวลา</TableHead>
											<TableHead className="text-right">°C</TableHead>
											<TableHead className="text-right">ชีพจร</TableHead>
											<TableHead className="text-right">หายใจ</TableHead>
										</TableRow>
									</TableHeader>
									<TableBody>
										{timelineItems.map((entry) => (
											<TableRow key={entry.vitalSignId}>
												<TableCell className="font-medium tabular-nums">
													{entry.measuredClockLabel}
												</TableCell>
												<TableCell className="text-right tabular-nums">
													{entry.temperatureValueText}
												</TableCell>
												<TableCell className="text-right tabular-nums">
													{entry.heartRateValueText}
												</TableCell>
												<TableCell className="text-right tabular-nums">
													{entry.respiratoryRateValueText}
												</TableCell>
											</TableRow>
										))}
									</TableBody>
								</Table>
							</div>
						</div>
					</>
				)}
			</AppCardContent>
		</AppCard>
	);
}
