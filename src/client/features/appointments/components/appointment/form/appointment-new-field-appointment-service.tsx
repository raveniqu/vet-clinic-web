import { Plus, RotateCcw, Sparkles, TextPen, X } from "lucide-react";
import { useAppointmentNewAppointmentService } from "#/client/features/appointments/hooks/appointment/use-appointment-new-appointment-service";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	AppFieldError,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { BUTTON_TRANSLUCENT_IDLE } from "#/client/shared/components/app-link";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from "#/client/shared/shadcn/components/ui/card";
import { AppointmentNewServiceCatalogPicker } from "./appointment-new-service-catalog-picker";
import { AppointmentNewServiceCategoryPicker } from "./appointment-new-service-category-picker";

export function AppointmentNewAppointmentService() {
	const {
		hasDraft,
		fastPathServices,
		selectedServiceItems,
		durationSummary,
		durationMinutes,
		durationManuallyEdited,
		serviceConsistency,
		servicesFieldError,
		handleToggleService,
		handleResetDurationToServices,
		handleSwitchAppointmentType,
	} = useAppointmentNewAppointmentService();

	if (!hasDraft) return null;

	return (
		<AppFieldSet className="gap-4">
			<AppFieldLegend>
				<TextPen />
				<span>รายการบริการ</span>
				<span className="text-destructive">*</span>
			</AppFieldLegend>

			{fastPathServices.length > 0 ? (
				<div className="hidden flex-col gap-2 md:flex">
					<span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
						<Sparkles className="size-3 text-primary" aria-hidden="true" />
						<span>ทางลัดแนะนำสำหรับประเภทนัดนี้</span>
					</span>
					<div className="flex flex-col gap-2 lg:flex-wrap">
						{fastPathServices.map((option) => (
							<Button
								key={option.service.serviceCatalogId}
								type="button"
								variant="ghost"
								size="sm"
								onClick={() =>
									handleToggleService(option.service.serviceCatalogId)
								}
								className={`w-fit max-w-full ${BUTTON_TRANSLUCENT_IDLE}`}
							>
								<Plus aria-hidden="true" />
								<span className="truncate">{option.service.serviceName}</span>
								<Badge variant="ghost" className="shrink-0 tabular-nums">
									{option.service.defaultDurationMinutes}น.
								</Badge>
							</Button>
						))}
					</div>
				</div>
			) : null}

			<div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
				<AppointmentNewServiceCategoryPicker />
				<AppointmentNewServiceCatalogPicker />
			</div>

			{selectedServiceItems.length > 0 ? (
				<Card size="sm" className="min-w-0 gap-3 rounded-2xl py-4 shadow-none">
					<CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 px-4">
						<CardTitle className="text-sm font-semibold">
							บริการที่เลือก ({selectedServiceItems.length})
						</CardTitle>
						<div className="flex items-center gap-2">
							<Badge variant="secondary" className="tabular-nums">
								รวม {durationSummary.totalDurationMinutes} นาที
							</Badge>
							{durationManuallyEdited &&
							durationMinutes !== durationSummary.totalDurationMinutes ? (
								<Button
									type="button"
									variant="ghost"
									size="xs"
									onClick={handleResetDurationToServices}
								>
									<RotateCcw aria-hidden="true" />
									<span>ใช้ {durationSummary.totalDurationMinutes} นาที</span>
								</Button>
							) : null}
						</div>
					</CardHeader>
					<CardContent className="flex flex-col gap-2 px-4">
						{selectedServiceItems.map((item) => (
							<div
								key={item.service.serviceCatalogId}
								className="flex min-w-0 items-center justify-between gap-2 rounded-xl bg-muted/50 px-3 py-2"
							>
								<div className="flex min-w-0 flex-1 flex-col">
									<span className="truncate text-sm font-medium text-foreground">
										{item.service.serviceName}
									</span>
									<span className="truncate text-xs text-muted-foreground">
										{item.categoryName} · {item.service.defaultDurationMinutes}{" "}
										นาที
									</span>
								</div>
								<Button
									type="button"
									variant="ghost"
									size="icon-xs"
									aria-label={`ลบบริการ ${item.service.serviceName}`}
									onClick={() =>
										handleToggleService(item.service.serviceCatalogId)
									}
								>
									<X aria-hidden="true" />
								</Button>
							</div>
						))}
					</CardContent>
				</Card>
			) : null}

			{serviceConsistency.typeMismatch ? (
				<AppAlert
					alertType="warning"
					title="ประเภทนัดหมายหลักต่างจากบริการที่เลือก"
					description={serviceConsistency.typeMismatch.reason}
					actions={
						<Button
							type="button"
							variant="outline"
							size="xs"
							onClick={() => {
								const target = serviceConsistency.typeMismatch?.suggestedType;
								if (target) handleSwitchAppointmentType(target);
							}}
						>
							เปลี่ยนเป็น {serviceConsistency.typeMismatch.suggestedTypeLabel}
						</Button>
					}
				/>
			) : null}

			{serviceConsistency.crossProcedureNotice ? (
				<AppAlert
					alertType="info"
					title="พบการเพิ่มหัตถการร่วม"
					description={serviceConsistency.crossProcedureNotice.message}
					actions={
						<Button
							type="button"
							variant="outline"
							size="xs"
							onClick={() => {
								const alt =
									serviceConsistency.crossProcedureNotice?.alternateType;
								if (alt) handleSwitchAppointmentType(alt);
							}}
						>
							สลับเป็น{" "}
							{serviceConsistency.crossProcedureNotice.alternateTypeLabel}
						</Button>
					}
				/>
			) : null}

			{serviceConsistency.speciesMismatches.length > 0 ? (
				<AppAlert
					alertType="warning"
					title="บริการบางรายการจำกัดกลุ่มสายพันธุ์"
					description={`กรุณาตรวจสอบบริการ: ${serviceConsistency.speciesMismatches
						.map((item) => item.serviceName)
						.join(", ")}`}
				/>
			) : null}

			{servicesFieldError ? (
				<AppFieldError>{servicesFieldError}</AppFieldError>
			) : null}
		</AppFieldSet>
	);
}
