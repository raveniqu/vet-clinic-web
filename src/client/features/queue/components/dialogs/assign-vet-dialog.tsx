import { useAssignVetDialog } from "#/client/features/queue/hooks/use-queue-dialogs";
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
	FieldDescription,
	FieldError,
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
						<DialogTitle>เลือกสัตวแพทย์ก่อนส่งเข้าห้องตรวจ</DialogTitle>
						<DialogDescription>
							รายการคิว {targetEntryLabel} ยังไม่ได้ระบุสัตวแพทย์ผู้รับผิดชอบ
							กรุณาเลือกหมอก่อนเริ่มตรวจใน Domain 03
						</DialogDescription>
					</DialogHeader>

					<FieldGroup className="gap-3">
						<Field data-invalid={Boolean(errorMessage)}>
							<RadioGroup
								value={selectedVetId}
								onValueChange={(value) => setSelectedVetId(String(value))}
							>
								{vets.map((vet) => {
									const inputId = `assign-vet-${vet.veterinarianId}`;
									return (
										<FieldLabel key={vet.veterinarianId} htmlFor={inputId}>
											<Field orientation="horizontal">
												<FieldContent>
													<FieldTitle>{vet.fullName}</FieldTitle>
													<FieldDescription className="text-xs">
														{vet.specialty}
													</FieldDescription>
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
							{errorMessage ? <FieldError>{errorMessage}</FieldError> : null}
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
