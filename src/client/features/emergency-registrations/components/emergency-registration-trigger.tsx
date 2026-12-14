import { Siren } from "lucide-react";
import { useEmergencyRegistrationTrigger } from "#/client/features/emergency-registrations/hooks/use-emergency-registration-trigger";
import { BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";

export function EmergencyRegistrationTrigger() {
	const { isMobile, handleOpenEmergencyModal } =
		useEmergencyRegistrationTrigger();

	return (
		<Button
			type="button"
			variant="destructive"
			size={isMobile ? "icon-sm" : "default"}
			className={BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER}
			aria-label="ลงทะเบียนฉุกเฉิน"
			onClick={(event) => {
				event.currentTarget.blur();
				handleOpenEmergencyModal();
			}}
		>
			<Siren className="size-4 text-destructive" aria-hidden="true" />
			<span className="sr-only md:not-sr-only">ลงทะเบียนฉุกเฉิน</span>
		</Button>
	);
}
