import { ExternalLink, Search } from "lucide-react";
import { useEmergencyDuplicateOwnerAlert } from "#/client/features/emergency-registrations/hooks/use-emergency-duplicate-owner-alert";
import { AppAlert } from "#/client/shared/components/app-alert";
import { AppButtonLink } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";

export function EmergencyDuplicateOwnerAlert() {
	const {
		shouldRender,
		isQueueMode,
		conflictMessage,
		duplicateOwnerCandidate,
		formattedCandidatePhone,
		closeModal,
		handleJumpToWalkInSearch,
	} = useEmergencyDuplicateOwnerAlert();

	if (!shouldRender) {
		return null;
	}

	const title = duplicateOwnerCandidate
		? "พบเบอร์โทรศัพท์นี้ในระบบแล้ว"
		: "ไม่สามารถลงทะเบียนฉุกเฉินซ้ำได้";

	const description = duplicateOwnerCandidate ? (
		<span>
			เบอร์ {formattedCandidatePhone} ตรงกับลูกค้า{" "}
			<strong>{duplicateOwnerCandidate.displayName}</strong> (
			{duplicateOwnerCandidate.ownerCode}) สามารถเปิดประวัติเดิมได้ทันที
		</span>
	) : (
		(conflictMessage ?? "เบอร์โทรศัพท์นี้มีประวัติอยู่ในระบบแล้ว กรุณาค้นหาเจ้าของเดิม")
	);

	const actions = isQueueMode ? (
		<Button
			type="button"
			size="sm"
			variant="outline"
			onClick={handleJumpToWalkInSearch}
		>
			<Search className="size-4" aria-hidden="true" />
			<span>ไปค้นหาเจ้าของใน Walk-in</span>
		</Button>
	) : duplicateOwnerCandidate ? (
		<AppButtonLink
			to="/owners/$ownerId"
			params={{ ownerId: String(duplicateOwnerCandidate.ownerId) }}
			size="sm"
			variant="outline"
			onClick={closeModal}
		>
			<ExternalLink className="size-4" aria-hidden="true" />
			<span>ดูประวัติเจ้าของ</span>
		</AppButtonLink>
	) : undefined;

	return (
		<AppAlert
			alertType="warning"
			title={title}
			description={description}
			actions={actions}
		/>
	);
}
