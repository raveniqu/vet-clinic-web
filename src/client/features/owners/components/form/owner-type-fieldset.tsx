import { cn } from "cn";
import { Building2, UserRound, UsersRoundCollaboration } from "lucide-react";
import { useOwnerIdentityContactForm } from "#/client/features/owners/hooks/use-owner-identity-contact-form";
import {
	AppFieldDescription,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
	AppFieldTitle,
} from "#/client/shared/components/app-field";
import {
	Field,
	FieldContent,
} from "#/client/shared/shadcn/components/ui/field";
import {
	RadioGroup,
	RadioGroupItem,
} from "#/client/shared/shadcn/components/ui/radio-group";

export function OwnerTypeFieldset() {
	const { values, isEdit, isJuristic, handleOwnerTypeChange } =
		useOwnerIdentityContactForm();

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<UsersRoundCollaboration aria-hidden="true" />
				<span>ประเภทลูกค้า</span>
			</AppFieldLegend>
			<RadioGroup
				value={values.ownerType}
				onValueChange={handleOwnerTypeChange}
				disabled={isEdit}
				className="grid grid-cols-1 gap-4 md:grid-cols-2"
			>
				<AppFieldLabel
					htmlFor="owner-type-individual"
					className="cursor-pointer"
				>
					<Field
						orientation="horizontal"
						className="w-full items-center justify-between gap-4"
					>
						<div className="flex items-center gap-4">
							<div
								className={cn(
									"flex size-9 items-center justify-center rounded-full transition-colors",
									!isJuristic
										? "bg-primary text-primary-foreground"
										: "bg-muted text-muted-foreground",
								)}
							>
								<UserRound className="size-4" aria-hidden="true" />
							</div>
							<FieldContent className="gap-1">
								<AppFieldTitle>บุคคลธรรมดา</AppFieldTitle>
								<AppFieldDescription>ลูกค้าทั่วไป</AppFieldDescription>
							</FieldContent>
						</div>
						<RadioGroupItem value="INDIVIDUAL" id="owner-type-individual" />
					</Field>
				</AppFieldLabel>

				<AppFieldLabel htmlFor="owner-type-juristic" className="cursor-pointer">
					<Field
						orientation="horizontal"
						className="w-full items-center justify-between gap-4"
					>
						<div className="flex items-center gap-4">
							<div
								className={cn(
									"flex size-9 items-center justify-center rounded-full transition-colors",
									isJuristic
										? "bg-primary text-primary-foreground"
										: "bg-muted text-muted-foreground",
								)}
							>
								<Building2 className="size-4" aria-hidden="true" />
							</div>
							<FieldContent className="gap-1">
								<AppFieldTitle>นิติบุคคล / องค์กร</AppFieldTitle>
								<AppFieldDescription>
									บริษัท / ห้างหุ้นส่วน / มูลนิธิ
								</AppFieldDescription>
							</FieldContent>
						</div>
						<RadioGroupItem value="JURISTIC" id="owner-type-juristic" />
					</Field>
				</AppFieldLabel>
			</RadioGroup>
			{isEdit ? (
				<AppFieldDescription>
					ประเภทลูกค้าไม่สามารถเปลี่ยนแปลงได้หลังจากลงทะเบียนแล้ว
				</AppFieldDescription>
			) : null}
		</AppFieldSet>
	);
}
