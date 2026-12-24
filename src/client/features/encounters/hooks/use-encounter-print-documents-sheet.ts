import { useEffect, useMemo, useRef, useState } from "react";
import { useEncounterSharedOverlayContext } from "../contexts/encounter-shared-overlay.context";
import { formatEncounterStartedLabel } from "../helpers/encounter-time.helper";
import { ENCOUNTER_DOCUMENT_TYPE_LABEL_MAP } from "../models/encounters-table.model";
import { useEncounterDocuments } from "./use-encounters";

export function useEncounterPrintDocumentsSheet() {
	const { printDocsTarget, initialDocumentId, closePrintDocuments } =
		useEncounterSharedOverlayContext();

	const documentsQuery = useEncounterDocuments(
		printDocsTarget?.encounterId ?? null,
	);
	const documents = documentsQuery.data?.documents ?? [];

	const [selectedDocId, setSelectedDocId] = useState<number | null>(null);
	const appliedInitKeyRef = useRef<string | null>(null);

	useEffect(() => {
		if (!printDocsTarget) {
			appliedInitKeyRef.current = null;
			setSelectedDocId(null);
			return;
		}
		if (documents.length === 0) {
			setSelectedDocId(null);
			return;
		}

		const nextInitKey = `${printDocsTarget.encounterId}:${initialDocumentId ?? "first"}`;
		if (appliedInitKeyRef.current !== nextInitKey) {
			const matchedDoc =
				initialDocumentId !== null
					? documents.find((doc) => doc.documentId === initialDocumentId)
					: undefined;
			if (matchedDoc) {
				appliedInitKeyRef.current = nextInitKey;
				setSelectedDocId(matchedDoc.documentId);
				return;
			}
			if (documents[0]) {
				appliedInitKeyRef.current = nextInitKey;
				setSelectedDocId(documents[0].documentId);
				return;
			}
		}

		const stillValid = documents.some(
			(doc) => doc.documentId === selectedDocId,
		);
		if (!stillValid && documents[0]) {
			setSelectedDocId(documents[0].documentId);
		}
	}, [documents, initialDocumentId, printDocsTarget, selectedDocId]);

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
