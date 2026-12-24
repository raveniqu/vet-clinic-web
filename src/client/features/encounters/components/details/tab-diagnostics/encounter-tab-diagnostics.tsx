import { DiagnosticAttachmentPreviewDialog } from "#/client/features/encounters/components/details/tab-diagnostics/diagnostic-attachment-preview-dialog";
import { DiagnosticCancelDialog } from "#/client/features/encounters/components/details/tab-diagnostics/diagnostic-cancel-dialog";
import { DiagnosticOrderSheet } from "#/client/features/encounters/components/details/tab-diagnostics/diagnostic-order-sheet";
import { DiagnosticResultSheet } from "#/client/features/encounters/components/details/tab-diagnostics/diagnostic-result-sheet";
import { DiagnosticReviewDialog } from "#/client/features/encounters/components/details/tab-diagnostics/diagnostic-review-dialog";
import { EncounterDiagnosticsOrdersList } from "#/client/features/encounters/components/details/tab-diagnostics/encounter-diagnostics-orders-list";
import { EncounterDiagnosticsStatusBanner } from "#/client/features/encounters/components/details/tab-diagnostics/encounter-diagnostics-status-banner";
import { EncounterDiagnosticsSummaryStrip } from "#/client/features/encounters/components/details/tab-diagnostics/encounter-diagnostics-summary-strip";
import { EncounterDiagnosticsToolbar } from "#/client/features/encounters/components/details/tab-diagnostics/encounter-diagnostics-toolbar";
import { EncounterTabDiagnosticsProvider } from "#/client/features/encounters/contexts/encounter-tab-diagnostics.context";
import { AppCard } from "#/client/shared/components/app-card";

export function EncounterTabDiagnostics() {
	return (
		<EncounterTabDiagnosticsProvider>
			<div className="flex flex-col gap-4">
				<EncounterDiagnosticsStatusBanner />
				<EncounterDiagnosticsSummaryStrip />

				<AppCard>
					<EncounterDiagnosticsToolbar />
					<EncounterDiagnosticsOrdersList />
				</AppCard>
			</div>

			<DiagnosticOrderSheet />
			<DiagnosticResultSheet />
			<DiagnosticReviewDialog />
			<DiagnosticCancelDialog />
			<DiagnosticAttachmentPreviewDialog />
		</EncounterTabDiagnosticsProvider>
	);
}
