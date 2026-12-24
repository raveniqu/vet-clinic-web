import { CalendarClock, FileText } from "lucide-react";
import { EncounterAmendmentsSection } from "#/client/features/encounters/components/details/tab-documents/encounter-amendments-section";
import { EncounterFollowUpsSection } from "#/client/features/encounters/components/details/tab-documents/encounter-follow-ups-section";
import { EncounterMedicalDocumentsSection } from "#/client/features/encounters/components/details/tab-documents/encounter-medical-documents-section";
import { useEncounterDocumentsSectionSwitcher } from "#/client/features/encounters/hooks/use-encounter-documents-section-switcher";
import {
	GhostBadge,
	InfoBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import {
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from "#/client/shared/shadcn/components/ui/tabs";

export function EncounterDocumentsSectionSwitcher() {
	const {
		activeDocumentsSection,
		setDocumentsSection,
		heading,
		pendingCount,
		activeFollowUpCount,
		docsAndAmendmentsTotal,
	} = useEncounterDocumentsSectionSwitcher();

	return (
		<Tabs
			value={activeDocumentsSection}
			onValueChange={(nextValue) => {
				if (nextValue === "follow-ups" || nextValue === "documents") {
					setDocumentsSection(nextValue);
				}
			}}
			className="flex flex-col gap-4"
		>
			<div className="flex flex-wrap items-center justify-between gap-4">
				<div className="flex flex-col gap-1">
					<h3 className="text-base font-semibold tracking-tight md:text-lg">
						{heading.title}
					</h3>
					<p className="text-sm leading-relaxed text-muted-foreground">
						{heading.description}
					</p>
				</div>

				<TabsList className="h-auto min-h-11 w-full flex-wrap justify-start gap-1 p-1 sm:ml-auto sm:w-fit">
					<TabsTrigger value="follow-ups" className="gap-2 rounded-3xl">
						<CalendarClock aria-hidden="true" />
						<span>ติดตามผลหลังรักษา</span>
						{pendingCount > 0 ? (
							<WarningBadge className="tabular-nums">
								รอ {pendingCount}
							</WarningBadge>
						) : activeFollowUpCount > 0 ? (
							<InfoBadge className="tabular-nums">
								{activeFollowUpCount}
							</InfoBadge>
						) : (
							<GhostBadge className="tabular-nums">0</GhostBadge>
						)}
					</TabsTrigger>

					<TabsTrigger value="documents" className="gap-2 rounded-3xl">
						<FileText aria-hidden="true" />
						<span>เอกสารและแก้ไขย้อนหลัง</span>
						<GhostBadge className="tabular-nums">
							{docsAndAmendmentsTotal}
						</GhostBadge>
					</TabsTrigger>
				</TabsList>
			</div>

			<TabsContent value="follow-ups" className="flex flex-col gap-6 pt-2">
				<EncounterFollowUpsSection />
			</TabsContent>

			<TabsContent value="documents" className="flex flex-col gap-6 pt-2">
				<EncounterMedicalDocumentsSection />
				<EncounterAmendmentsSection />
			</TabsContent>
		</Tabs>
	);
}
