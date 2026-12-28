import { Plus, Sparkles, TextPen } from "lucide-react";
import { AppointmentSelectedServicesProvider } from "#/client/features/appointments/contexts/appointment/appointment-selected-services.context";
import { useAppointmentNewAppointmentService } from "#/client/features/appointments/hooks/appointment/use-appointment-new-appointment-service";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	AppFieldError,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { AppointmentNewServiceCatalogPicker } from "./appointment-new-service-catalog-picker";
import { AppointmentNewServiceCategoryPicker } from "./appointment-new-service-category-picker";
import { AppointmentSelectedServicesList } from "./appointment-selected-services-list";

export function AppointmentNewAppointmentService() {
	const {
		hasDraft,
		fastPathServices,
		selectedServicesContextValue,
		serviceConsistency,
		servicesFieldError,
		handleToggleService,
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
								variant="outline"
								size="sm"
								onClick={() =>
									handleToggleService(option.service.serviceCatalogId)
								}
								className={`w-fit max-w-full ${BUTTON_TRANSLUCENT_HOVER}`}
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

			<AppointmentSelectedServicesProvider value={selectedServicesContextValue}>
				<AppointmentSelectedServicesList />
			</AppointmentSelectedServicesProvider>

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
