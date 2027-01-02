import { useClinicServicesServiceEditFormContext } from "#/client/features/settings/clinic-services/contexts/clinic-services-service-edit-form.context";
import { AppAlert } from "#/client/shared/components/app-alert";
import { ClinicServicesServiceEditTabDuration } from "./clinic-services-service-edit-tab-duration";
import { ClinicServicesServiceEditTabInfo } from "./clinic-services-service-edit-tab-info";

export function ClinicServicesServiceEditTab() {
	const { formId, service, submitErrorMessage, handleSubmit } =
		useClinicServicesServiceEditFormContext();

	if (!service) return null;

	return (
		<form id={formId} onSubmit={handleSubmit} className="flex flex-col gap-6">
			<ClinicServicesServiceEditTabInfo />
			<ClinicServicesServiceEditTabDuration />
			{submitErrorMessage && (
				<AppAlert
					alertType="negative"
					title="ไม่สามารถบันทึกการแก้ไขบริการได้"
					description={submitErrorMessage}
				/>
			)}
		</form>
	);
}
