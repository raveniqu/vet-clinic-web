import { useEffect, useMemo, useState } from "react";
import { useEncounterSharedOverlayContext } from "../contexts/encounter-shared-overlay.context";
import { formatEncounterStartedLabel } from "../helpers/encounter-time.helper";
import { ENCOUNTER_DOCUMENT_TYPE_LABEL_MAP } from "../models/encounters-table.model";
import { useEncounterDocuments } from "./use-encounters";

export function useEncounterPrintDocumentsSheet() {
	const { printDocsTarget, closePrintDocuments } =
		useEncounterSharedOverlayContext();

	const documentsQuery = useEncounterDocuments(
		printDocsTarget?.encounterId ?? null,
	);
	const documents = documentsQuery.data?.documents ?? [];

	const [selectedDocId, setSelectedDocId] = useState<number | null>(null);

	useEffect(() => {
		if (!printDocsTarget) {
			setSelectedDocId(null);
			return;
		}
		if (documents.length > 0 && documents[0]) {
			const stillValid = documents.some(
				(doc) => doc.documentId === selectedDocId,
			);
			if (!stillValid) {
				setSelectedDocId(documents[0].documentId);
			}
		} else {
			setSelectedDocId(null);
		}
	}, [documents, printDocsTarget, selectedDocId]);

	const formattedDocuments = useMemo(
		() =>
			documents.map((doc) => ({
				...doc,
				typeLabel: ENCOUNTER_DOCUMENT_TYPE_LABEL_MAP[doc.documentType],
				issuedAtLabel: formatEncounterStartedLabel(doc.issuedAt),
			})),
		[documents],
	);

	const selectedDocument = useMemo(
		() =>
			formattedDocuments.find((doc) => doc.documentId === selectedDocId) ??
			null,
		[formattedDocuments, selectedDocId],
	);

	const handlePrint = () => {
		if (typeof window !== "undefined") {
			window.print();
		}
	};

	return {
		open: printDocsTarget !== null,
		encounter: printDocsTarget,
		documents: formattedDocuments,
		selectedDocument,
		selectedDocId,
		setSelectedDocId,
		isLoading: documentsQuery.isPending,
		isError: documentsQuery.isError,
		refetch: () => void documentsQuery.refetch(),
		handlePrint,
		onOpenChange: (nextOpen: boolean) => {
			if (!nextOpen) {
				closePrintDocuments();
			}
		},
	};
}
