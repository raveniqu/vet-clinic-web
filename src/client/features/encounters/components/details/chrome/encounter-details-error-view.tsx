import { useEncounterDetailsError } from "#/client/features/encounters/hooks/use-encounter-details-error";
import { AppErrorCard } from "#/client/shared/components/app-error-card";

const ENCOUNTER_DETAILS_BACK_DESTINATION = {
	to: "/encounters",
	label: "กลับไปหน้ารายการห้องตรวจ OPD",
} as const;

export function EncounterDetailsErrorView() {
	const {
		encounterIdBadge,
		presentation,
		pathname,
		canGoBack,
		isDetailsOpen,
		isRetrying,
		isTechnicalCopied,
		setIsDetailsOpen,
		retryError,
		goBack,
		copyTechnicalDetails,
	} = useEncounterDetailsError();

	return (
		<AppErrorCard
			presentation={presentation}
			pathname={pathname}
			canGoBack={canGoBack}
			isDetailsOpen={isDetailsOpen}
			isRetrying={isRetrying}
			isTechnicalCopied={isTechnicalCopied}
			headerTitle="สถานะข้อมูลเคสตรวจรักษา"
			contextBadgeLabel={encounterIdBadge}
			backDestination={ENCOUNTER_DETAILS_BACK_DESTINATION}
			onDetailsOpenChange={setIsDetailsOpen}
			onRetry={retryError}
			onGoBack={goBack}
			onCopyTechnicalDetails={copyTechnicalDetails}
		/>
	);
}
