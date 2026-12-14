import { ArrowLeft, ArrowRight, Check, Siren } from "lucide-react";
import { useWalkInClientModal } from "#/client/features/appointments-old/hooks/use-walk-in-client-modal";
import {
	Alert,
	AlertAction,
	AlertDescription,
	AlertTitle,
} from "#/client/shared/shadcn/components/ui/alert";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "#/client/shared/shadcn/components/ui/dialog";
import { Switch } from "#/client/shared/shadcn/components/ui/switch";
import { WalkInClientStepper } from "./walk-in-client-stepper";
import { WalkInOwnerRegisterFields } from "./walk-in-owner-register-fields";
import { WalkInPetRegisterFields } from "./walk-in-pet-register-fields";

export function WalkInClientModal() {
	const {
		isOpen,
		showEmergencyToggle,
		showStepper,
		showOwnerSection,
		showPetSection,
		showPrevStepButton,
		modalTitle,
		modalDescription,
		primaryActionLabel,
		isEmergencyFastTrack,
		setEmergencyFastTrack,
		handleModalOpenChange,
		handleFormSubmit,
		handleCancelModal,
		handlePrevStep,
		regFormContainerRef,
	} = useWalkInClientModal();

	return (
		<Dialog open={isOpen} onOpenChange={handleModalOpenChange}>
			<DialogContent className="flex max-h-[90vh] w-[calc(100%-2rem)]! max-w-2xl! flex-col gap-0 overflow-hidden bg-secondary p-0">
				<form className="contents" noValidate onSubmit={handleFormSubmit}>
					<DialogHeader className="gap-2 px-6 pt-6 pb-4 text-left">
						<DialogTitle className="text-base sm:text-lg">
							{modalTitle}
						</DialogTitle>
						<DialogDescription className="text-sm leading-relaxed">
							{modalDescription}
						</DialogDescription>
					</DialogHeader>

					{showStepper ? (
						<div className="flex flex-col px-6 py-4">
							<WalkInClientStepper />
						</div>
					) : null}

					<div
						ref={regFormContainerRef}
						className="flex flex-1 flex-col gap-6 overflow-y-auto px-6 py-4"
					>
						{showEmergencyToggle ? (
							<Alert
								variant="destructive"
								className="gap-2 rounded-2xl bg-card has-[>svg]:gap-x-4"
							>
								<Siren className="size-4" aria-hidden="true" />
								<AlertTitle className="text-sm font-semibold">
									ทางลัดฉุกเฉินวิกฤต (กรอกเฉพาะ 4 ช่องสำคัญ)
								</AlertTitle>
								<AlertDescription className="text-sm leading-relaxed">
									ข้ามที่อยู่และความยินยอมชั่วคราว เพื่อนำส่งตรวจก่อน ระบบจะตั้งความเร่งด่วนเป็น
									&ldquo;ฉุกเฉิน&rdquo; และติดแท็กเตือนเก็บประวัติย้อนหลัง
								</AlertDescription>
								<AlertAction>
									<Switch
										id="walkin-emergency-fasttrack"
										checked={isEmergencyFastTrack}
										onCheckedChange={setEmergencyFastTrack}
										aria-label="เปิดโหมดทางลัดฉุกเฉินวิกฤต"
									/>
								</AlertAction>
							</Alert>
						) : null}

						{showOwnerSection ? <WalkInOwnerRegisterFields /> : null}
						{showPetSection ? <WalkInPetRegisterFields /> : null}
					</div>

					<DialogFooter className="flex flex-row items-center justify-between gap-2 bg-card/50 p-4">
						<div>
							{showPrevStepButton ? (
								<Button
									type="button"
									variant="outline"
									onClick={handlePrevStep}
								>
									<ArrowLeft data-icon="inline-start" aria-hidden="true" />
									<span>ย้อนกลับ</span>
								</Button>
							) : (
								<Button
									type="button"
									variant="ghost"
									onClick={handleCancelModal}
								>
									<span>ยกเลิก</span>
								</Button>
							)}
						</div>

						<Button type="submit">
							{showStepper && !showPrevStepButton ? (
								<>
									<span>{primaryActionLabel}</span>
									<ArrowRight data-icon="inline-end" aria-hidden="true" />
								</>
							) : (
								<>
									<Check data-icon="inline-start" aria-hidden="true" />
									<span>{primaryActionLabel}</span>
								</>
							)}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
