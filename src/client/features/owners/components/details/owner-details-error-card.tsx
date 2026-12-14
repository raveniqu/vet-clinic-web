import { useOwnerDetailsError } from "#/client/features/owners/hooks/use-owner-details-error";
import type { AppErrorBackDestination } from "#/client/shared/components/app-error-card";
import { AppErrorCard } from "#/client/shared/components/app-error-card";

const OWNER_DETAILS_BACK_DESTINATION: AppErrorBackDestination = {
	to: "/owners",
	label: "กลับไปหน้ารายชื่อเจ้าของ",
};

export function OwnerDetailsErrorCard() {
	const {
		ownerIdBadge,
		presentation,
		pathname,
		canGoBack,
		goBack,
		isDetailsOpen,
		setIsDetailsOpen,
		isRetrying,
		retryError,
		copyTechnicalDetails,
		isTechnicalCopied,
	} = useOwnerDetailsError();

	return (
		<AppErrorCard
			presentation={presentation}
			pathname={pathname}
			canGoBack={canGoBack}
			isDetailsOpen={isDetailsOpen}
			isRetrying={isRetrying}
			isTechnicalCopied={isTechnicalCopied}
			headerTitle="สถานะการโหลดข้อมูล"
			contextBadgeLabel={ownerIdBadge}
			backDestination={OWNER_DETAILS_BACK_DESTINATION}
			onDetailsOpenChange={setIsDetailsOpen}
			onRetry={retryError}
			onGoBack={goBack}
			onCopyTechnicalDetails={copyTechnicalDetails}
		/>
	);
}
