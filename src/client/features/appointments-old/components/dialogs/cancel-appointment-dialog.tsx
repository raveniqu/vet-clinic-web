import { Ban, ShieldAlert } from "lucide-react";
import { useCancelAppointmentDialog } from "#/client/features/appointments-old/hooks/use-cancel-appointment-dialog";
import {
	AppFieldError,
	AppFieldLabel,
} from "#/client/shared/components/app-field";
import {
	AppSelectContent,
	AppSelectTrigger,
} from "#/client/shared/components/app-select";
import {
	Alert,
	AlertDescription,
	AlertTitle,
} from "#/client/shared/shadcn/components/ui/alert";
import {
	AlertDialog,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "#/client/shared/shadcn/components/ui/alert-dialog";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Checkbox } from "#/client/shared/shadcn/components/ui/checkbox";
import { Field, FieldGroup } from "#/client/shared/shadcn/components/ui/field";
import {
	Select,
	SelectGroup,
	SelectItem,
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";
import { Textarea } from "#/client/shared/shadcn/components/ui/textarea";

export function CancelAppointmentDialog() {
	const {
		isOpen,
		appointment,
		closeDialog,
		hasPdpaConsent,
		cancellationType,
		setCancellationType,
		cancellationTypeOptions,
		cancellationReason,
		setCancellationReason,
		reasonError,
		sendCancellationNotice,
		setSendCancellationNotice,
		noticeChannel,
		setNoticeChannel,
		noticeChannelOptions,
		handleSubmit,
	} = useCancelAppointmentDialog();

	return (
		<AlertDialog
			open={isOpen}
			onOpenChange={(nextOpen) => {
				if (!nextOpen) closeDialog();
			}}
		>
			<AlertDialogContent className="sm:max-w-lg">
				<AlertDialogHeader>
					<AlertDialogTitle className="flex items-center gap-2 text-destructive">
						<Ban className="size-4" aria-hidden="true" />
						<span>ยืนยันยกเลิกนัดหมาย</span>
					</AlertDialogTitle>
					<AlertDialogDescription className="text-sm leading-relaxed">
						นัดหมาย{" "}
						<span className="font-mono font-medium text-foreground">
							{appointment?.appointmentNumber}
						</span>{" "}
						({appointment?.petName} · {appointment?.ownerName})
					</AlertDialogDescription>
				</AlertDialogHeader>

				{appointment ? (
					<FieldGroup className="gap-4">
						{!hasPdpaConsent ? (
							<Alert className="gap-2 has-[>svg]:gap-x-4">
								<ShieldAlert className="size-4" aria-hidden="true" />
								<AlertTitle className="text-sm font-semibold">
									จำกัดช่องทางแจ้งเตือนตาม PDPA
								</AlertTitle>
								<AlertDescription className="text-sm leading-relaxed">
									เจ้าของสัตว์ไม่ยินยอมรับแจ้งเตือนอัตโนมัติ (LINE / SMS / อีเมล)
								</AlertDescription>
							</Alert>
						) : null}

						<Field className="gap-2">
							<AppFieldLabel htmlFor="cancel-type">
								ประเภทสาเหตุการยกเลิก
							</AppFieldLabel>
							<Select
								items={cancellationTypeOptions}
								value={cancellationType}
								onValueChange={setCancellationType}
							>
								<AppSelectTrigger id="cancel-type" className="w-full">
									<SelectValue />
								</AppSelectTrigger>
								<AppSelectContent>
									<SelectGroup>
										{cancellationTypeOptions.map((option) => (
											<SelectItem key={option.value} value={option.value}>
												{option.label}
											</SelectItem>
										))}
									</SelectGroup>
								</AppSelectContent>
							</Select>
						</Field>

						<Field className="gap-2" data-invalid={Boolean(reasonError)}>
							<AppFieldLabel htmlFor="cancel-reason">
								เหตุผลการยกเลิก <span className="text-destructive">*</span>
							</AppFieldLabel>
							<Textarea
								id="cancel-reason"
								rows={3}
								value={cancellationReason}
								onChange={(e) => setCancellationReason(e.target.value)}
								aria-invalid={Boolean(reasonError)}
								placeholder="เช่น เจ้าของติดธุระด่วนขอยกเลิก หรือสัตวแพทย์ลาฉุกเฉิน"
							/>
							{reasonError ? (
								<AppFieldError>{reasonError}</AppFieldError>
							) : null}
						</Field>

						<Field orientation="horizontal" className="gap-2">
							<Checkbox
								id="cancel-send-notice"
								checked={sendCancellationNotice}
								onCheckedChange={(checked) =>
									setSendCancellationNotice(checked === true)
								}
							/>
							<AppFieldLabel
								htmlFor="cancel-send-notice"
								className="text-sm font-normal"
							>
								บันทึกการแจ้งยกเลิกนัดให้เจ้าของสัตว์เลี้ยง
							</AppFieldLabel>
						</Field>

						{sendCancellationNotice ? (
							<Field className="gap-2">
								<AppFieldLabel htmlFor="cancel-notice-channel">
									ช่องทางแจ้งเตือน
								</AppFieldLabel>
								<Select
									items={noticeChannelOptions}
									value={noticeChannel}
									onValueChange={setNoticeChannel}
								>
									<AppSelectTrigger
										id="cancel-notice-channel"
										className="w-full"
									>
										<SelectValue />
									</AppSelectTrigger>
									<AppSelectContent>
										<SelectGroup>
											{noticeChannelOptions.map((option) => (
												<SelectItem
													key={option.value}
													value={option.value}
													disabled={option.disabled}
												>
													{option.label}
												</SelectItem>
											))}
										</SelectGroup>
									</AppSelectContent>
								</Select>
							</Field>
						) : null}
					</FieldGroup>
				) : null}

				<AlertDialogFooter>
					<AlertDialogCancel>ปิด</AlertDialogCancel>
					<Button type="button" variant="destructive" onClick={handleSubmit}>
						ยืนยันยกเลิกนัดหมาย
					</Button>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
