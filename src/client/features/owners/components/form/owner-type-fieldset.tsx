import { Building2, UserRound, UsersRoundCollaboration } from "lucide-react";
import { useOwnerIdentityContactForm } from "#/client/features/owners/hooks/use-owner-identity-contact-form";
import {
	AppFieldDescription,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import {
	AppRadioCard,
	AppRadioGroup,
} from "#/client/shared/components/app-radio-group";

export function OwnerTypeFieldset() {
	const { values, isEdit, handleOwnerTypeChange } =
		useOwnerIdentityContactForm();

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<UsersRoundCollaboration aria-hidden="true" />
				<span>ประเภทลูกค้า</span>
			</AppFieldLegend>
			<AppRadioGroup
				columns={1}
				value={values.ownerType}
				onValueChange={handleOwnerTypeChange}
				disabled={isEdit}
				className="gap-4 md:grid-cols-2"
			>
				<AppRadioCard
					value="INDIVIDUAL"
					title="บุคคลธรรมดา"
					description="ลูกค้าทั่วไป"
					icon={UserRound}
					disabled={isEdit}
				/>
				<AppRadioCard
					value="JURISTIC"
					title="นิติบุคคล / องค์กร"
					description="บริษัท / ห้างหุ้นส่วน / มูลนิธิ"
					icon={Building2}
					disabled={isEdit}
				/>
			</AppRadioGroup>
			{isEdit ? (
				<AppFieldDescription>
					ประเภทลูกค้าไม่สามารถเปลี่ยนแปลงได้หลังจากลงทะเบียนแล้ว
				</AppFieldDescription>
			) : null}
		</AppFieldSet>
	);
}
