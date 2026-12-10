import { useAssignVetDialog } from "#/client/features/appointments-old/hooks/use-queue-dialogs";
import {
	AppFieldDescription,
	AppFieldError,
} from "#/client/shared/components/app-field";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "#/client/shared/shadcn/components/ui/dialog";
import {
	Field,
	FieldContent,
	FieldGroup,
	FieldLabel,
	FieldTitle,
} from "#/client/shared/shadcn/components/ui/field";
import {
	RadioGroup,
	RadioGroupItem,
} from "#/client/shared/shadcn/components/ui/radio-group";

export function AssignVetDialog() {
	const {
		isOpen,
		targetEntryLabel,
		vets,
		selectedVetId,
		setSelectedVetId,
		errorMessage,
		handleOpenChange,
		handleClose,
		handleSubmit,
	} = useAssignVetDialog();

	return (
		<Dialog open={isOpen} onOpenChange={handleOpenChange}>
			<DialogContent>
				<form className="contents" noValidate onSubmit={handleSubmit}>
					<DialogHeader>
						<DialogTitle className="leading-snug">
							เลือกสัตวแพทย์ก่อนส่งเข้าห้องตรวจ
						</DialogTitle>
						<DialogDescription className="text-sm leading-relaxed">
							รายการคิว {targetEntryLabel} ยังไม่ได้ระบุสัตวแพทย์ผู้รับผิดชอบ
							กรุณาเลือกสัตวแพทย์ก่อนส่งเข้าห้องตรวจ
						</DialogDescription>
					</DialogHeader>

					<FieldGroup className="gap-4">
						<Field data-invalid={Boolean(errorMessage)} className="gap-2">
							<RadioGroup
								value={selectedVetId}
								onValueChange={(value) => setSelectedVetId(String(value))}
								className="gap-2"
							>
								{vets.map((vet) => {
									const inputId = `assign-vet-${vet.veterinarianId}`;
									return (
										<FieldLabel
											key={vet.veterinarianId}
											htmlFor={inputId}
											className="cursor-pointer"
										>
											<Field
												orientation="horizontal"
												className="items-center justify-between gap-4"
											>
												<FieldContent className="gap-2">
													<FieldTitle>{vet.fullName}</FieldTitle>
													<AppFieldDescription>
														{vet.specialty}
													</AppFieldDescription>
												</FieldContent>
												<RadioGroupItem
													value={String(vet.veterinarianId)}
													id={inputId}
												/>
											</Field>
										</FieldLabel>
									);
								})}
							</RadioGroup>
							{errorMessage ? (
								<AppFieldError>{errorMessage}</AppFieldError>
							) : null}
						</Field>
					</FieldGroup>

					<DialogFooter>
						<Button type="button" variant="outline" onClick={handleClose}>
							ยกเลิก
						</Button>
						<Button type="submit">มอบหมายหมอและส่งเข้าตรวจ</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
