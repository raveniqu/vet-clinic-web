import { useEmergencyQueueIntake } from "#/client/features/emergency-registrations/hooks/use-emergency-queue-intake";

export function EmergencyQueueIntakeSection() {
	const { shouldRender, form, isPending, vetOptions } =
		useEmergencyQueueIntake();

	if (!shouldRender) {
		return null;
	}

	return (
		<div className="flex flex-col gap-4">
			<form.AppField name="visitReason">
				{(field) => (
					<field.TextareaField
						label="อาการฉุกเฉินเบื้องต้น *"
						rows={2}
						disabled={isPending}
						placeholder="เช่น หมดสติ หายใจหอบรุนแรง ถูกรถชน..."
					/>
				)}
			</form.AppField>

			<form.AppField name="veterinarianId">
				{(field) => (
					<field.SelectField
						label="มอบหมายสัตวแพทย์ (ถ้าทราบ)"
						disabled={isPending}
						options={vetOptions}
					/>
				)}
			</form.AppField>
		</div>
	);
}
