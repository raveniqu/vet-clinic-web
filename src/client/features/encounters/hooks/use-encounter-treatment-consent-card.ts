import { useEncounterTabSurgeryContext } from "#/client/features/encounters/contexts/encounter-tab-surgery.context";
import { useEncounterTreatmentConsentItemContext } from "#/client/features/encounters/contexts/encounter-treatment-consent-item.context";
import { CONSENT_RELATIONSHIP_LABELS } from "#/client/features/encounters/helpers/encounter-tab-surgery.helper";
import { formatEncounterStartedLabel } from "#/client/features/encounters/helpers/encounter-time.helper";

export function useEncounterTreatmentConsentCard() {
	const { capabilities, openEditConsentSheet, openEvidencePreview } =
		useEncounterTabSurgeryContext();
	const { consent } = useEncounterTreatmentConsentItemContext();

	const hasEvidenceFile = Boolean(consent.signatureFileUrl);
	const relationshipLabel =
		CONSENT_RELATIONSHIP_LABELS[consent.relationshipToPet];
	const signedAtLabel = formatEncounterStartedLabel(consent.signedAt);

	const openPreview = () => {
		if (!consent.signatureFileUrl || !consent.signatureMimeType) return;
		openEvidencePreview({
			consentNumber: consent.consentNumber,
			fileName:
				consent.signatureFileName ?? `${consent.consentNumber}-evidence`,
			mimeType: consent.signatureMimeType,
			fileUrl: consent.signatureFileUrl,
			signedByName: consent.signedByName,
			signedAt: consent.signedAt,
		});
	};

	const canEditOrAttach =
		capabilities.canManageConsents || capabilities.canAttachConsentEvidence;

	return {
		consent,
		hasEvidenceFile,
		relationshipLabel,
		signedAtLabel,
		canEditOrAttach,
		editButtonLabel: capabilities.canManageConsents
			? "แก้ไขบันทึก / แนบไฟล์"
			: "แนบหลักฐานลายเซ็น",
		openPreview,
		openEdit: () => openEditConsentSheet(consent),
	};
}
