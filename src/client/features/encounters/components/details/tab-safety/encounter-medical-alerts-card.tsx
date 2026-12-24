import { Plus, ShieldAlert, ShieldOff, TriangleAlert } from "lucide-react";
import { useEncounterMedicalAlertsCard } from "#/client/features/encounters/hooks/use-encounter-medical-alerts-card";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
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
import { AppCollapsibleArchivedFooter } from "#/client/shared/components/app-collapsible-archived-footer";
import {
	BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER,
	BUTTON_TRANSLUCENT_HOVER,
} from "#/client/shared/components/app-link";
import {
	formatAlertCategoryLabel,
	formatAlertSeverityLabel,
	formatAllergySeverityLabel,
	formatSafetyShortDate,
} from "#/client/shared/helpers/clinical-safety-display.helper";
import { Button } from "#/client/shared/shadcn/components/ui/button";

export function EncounterMedicalAlertsCard() {
	const {
		activeAlerts,
		vaccineSafetyAlerts,
		totalActiveAlertsCount,
		deactivatedFooterItems,
		canManageMedicalAlerts,
		openMedicalAlertSheet,
		openDeactivateAlertDialog,
	} = useEncounterMedicalAlertsCard();

	return (
		<AppCard>
			<AppCardHeader>
				<AppCardTitle className="flex items-center gap-2">
					<ShieldAlert className="size-4 text-primary" aria-hidden="true" />
					<span>ข้อควรระวังทางการแพทย์สำคัญ</span>
					{totalActiveAlertsCount > 0 ? (
						<NegativeBadge className="tabular-nums">
							{totalActiveAlertsCount} รายการที่ใช้งาน
						</NegativeBadge>
					) : (
						<GhostBadge>ไม่มีคำเตือนที่ใช้งานอยู่</GhostBadge>
					)}
				</AppCardTitle>
				<AppCardDescription className="text-sm leading-relaxed">
					เรียงตามระดับความเสี่ยงจากวิกฤตไปหาข้อมูลทั่วไป
					และซิงค์คำเตือนสำคัญขึ้นแถบความปลอดภัยทุกเคส
				</AppCardDescription>
				{canManageMedicalAlerts ? (
					<AppCardAction>
						<Button
							type="button"
							size="sm"
							variant="ghost"
							className={BUTTON_TRANSLUCENT_HOVER}
							onClick={openMedicalAlertSheet}
						>
							<Plus data-icon="inline-start" aria-hidden="true" />
							<span>เพิ่มข้อควรระวัง</span>
						</Button>
					</AppCardAction>
				) : null}
			</AppCardHeader>

			<AppCardContent className="flex flex-col gap-3">
				{totalActiveAlertsCount === 0 ? (
					<div className="flex items-center gap-3 rounded-xl bg-muted p-3 text-sm leading-relaxed text-muted-foreground">
						<span>
							ยังไม่มีข้อควรระวังทางการแพทย์หรือคำเตือนปฏิกิริยาหลังฉีดวัคซีนที่เปิดใช้งานอยู่
						</span>
					</div>
				) : (
					<div className="flex flex-col items-start gap-4">
						{activeAlerts.map((alert) => {
							const alertType =
								alert.severity === "CRITICAL" || alert.severity === "HIGH"
									? "negative"
									: alert.severity === "WARNING"
										? "warning"
										: "info";

							return (
								<AppAlert
									key={alert.alertId}
									alertType={alertType}
									title={
										<span className="flex flex-wrap items-center gap-2">
											<span>{alert.title}</span>
											{alert.severity === "CRITICAL" ||
											alert.severity === "HIGH" ? (
												<NegativeBadge>
													{formatAlertSeverityLabel(alert.severity)}
												</NegativeBadge>
											) : alert.severity === "WARNING" ? (
												<WarningBadge>
													{formatAlertSeverityLabel(alert.severity)}
												</WarningBadge>
											) : (
												<InfoBadge>
													{formatAlertSeverityLabel(alert.severity)}
												</InfoBadge>
											)}
											<GhostBadge>
												{formatAlertCategoryLabel(alert.category)}
											</GhostBadge>
										</span>
									}
									description={
										<div className="flex flex-col gap-2">
											<p className="mb-0! text-sm leading-relaxed">
												{alert.description}
											</p>
											<p className="text-xs text-muted-foreground">
												มีผล {formatSafetyShortDate(alert.effectiveFrom)}
												{alert.encounterCode ? ` · ${alert.encounterCode}` : ""}
											</p>
										</div>
									}
									actions={
										canManageMedicalAlerts ? (
											<Button
												type="button"
												size="xs"
												variant={
													alert.severity === "CRITICAL" ||
													alert.severity === "HIGH"
														? "destructive"
														: "outline"
												}
												className={
													alert.severity === "CRITICAL" ||
													alert.severity === "HIGH"
														? BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER
														: BUTTON_TRANSLUCENT_HOVER
												}
												onClick={() => openDeactivateAlertDialog(alert)}
											>
												<ShieldOff
													data-icon="inline-start"
													aria-hidden="true"
												/>
												<span>ปิดใช้งาน</span>
											</Button>
										) : null
									}
								/>
							);
						})}

						{vaccineSafetyAlerts.map((item) => (
							<AppAlert
								key={`vaccine-alert-${item.alertId}`}
								alertType={item.severity === "SEVERE" ? "negative" : "warning"}
								title={
									<span className="flex flex-wrap items-center gap-2">
										<TriangleAlert className="size-4" aria-hidden="true" />
										<span>เฝ้าระวังหลังฉีด: {item.vaccineName}</span>
										{item.severity === "SEVERE" ? (
											<NegativeBadge>
												{formatAllergySeverityLabel(item.severity)}
											</NegativeBadge>
										) : (
											<WarningBadge>
												{formatAllergySeverityLabel(item.severity)}
											</WarningBadge>
										)}
									</span>
								}
								description={
									<div className="flex flex-col gap-1">
										<p className="mb-0! text-sm leading-relaxed">
											{item.reactionSummary}
										</p>
										<p className="mb-0! text-xs text-muted-foreground tabular-nums">
											บันทึกเมื่อ {formatSafetyShortDate(item.recordedDate)}
										</p>
									</div>
								}
							/>
						))}
					</div>
				)}
			</AppCardContent>

			<AppCollapsibleArchivedFooter
				triggerPrefix="แสดงข้อควรระวังที่ปิดใช้งานแล้ว"
				items={deactivatedFooterItems}
			/>
		</AppCard>
	);
}
