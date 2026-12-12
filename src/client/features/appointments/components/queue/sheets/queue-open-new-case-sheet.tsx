import { ClipboardPlus } from "lucide-react";
import { WalkInCaseProvider } from "#/client/features/appointments/contexts/queue/walk-in-case.context";
import { WalkInRegistrationProvider } from "#/client/features/appointments/contexts/queue/walk-in-registration.context";
import { useWalkInSheet } from "#/client/features/appointments/hooks/queue/use-walk-in-sheet";
import { GhostBadge } from "#/client/shared/components/app-badge";
import {
	AppSheetContent,
	AppSheetDescription,
	AppSheetHeader,
	AppSheetTitle,
} from "#/client/shared/components/app-sheet";
import { Sheet } from "#/client/shared/shadcn/components/ui/sheet";
import { WalkInEmergencyModal } from "../dialogs/walk-in-emergency-modal";
import { WalkInFooter } from "./walk-in-footer";
import { WalkInIntakeForm } from "./walk-in-intake-form";
import { WalkInPetSection } from "./walk-in-pet-section";

export function QueueOpenNewCaseSheet() {
	const { open, onOpenChange, nextQueueNumber } = useWalkInSheet();

	return (
		<Sheet open={open} onOpenChange={onOpenChange}>
			<AppSheetContent className="flex flex-col gap-0 p-0">
				<WalkInCaseProvider>
					<WalkInRegistrationProvider>
						<AppSheetHeader className="gap-2 p-4 md:p-6">
							<div className="flex flex-wrap items-center gap-2 pr-8">
								<AppSheetTitle icon={ClipboardPlus}>
									เปิดเคส Walk-in ใหม่
								</AppSheetTitle>
								<GhostBadge className="font-mono">{nextQueueNumber}</GhostBadge>
							</div>
							<AppSheetDescription>
								เลือกสัตว์เลี้ยงจากทะเบียน ลงทะเบียนใหม่ หรือใช้ช่องทางฉุกเฉินเร่งด่วน 4
								ช่องเพื่อออกบัตรคิวทันที
							</AppSheetDescription>
						</AppSheetHeader>

						<div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 pb-6 md:px-6">
							<WalkInPetSection />
							<WalkInIntakeForm />
						</div>

						<WalkInFooter />
						<WalkInEmergencyModal />
					</WalkInRegistrationProvider>
				</WalkInCaseProvider>
			</AppSheetContent>
		</Sheet>
	);
}
