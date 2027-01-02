import { AlertTriangle } from "lucide-react";
import { useOwnerIdentityContactForm } from "#/client/features/owners/hooks/use-owner-identity-contact-form";
import {
	Alert,
	AlertDescription,
	AlertTitle,
} from "#/client/shared/shadcn/components/ui/alert";
import { OwnerContactFieldset } from "./owner-contact-fieldset";
import { OwnerIdentityFieldset } from "./owner-identity-fieldset";
import { OwnerPdpaFieldset } from "./owner-pdpa-fieldset";
import { OwnerTypeFieldset } from "./owner-type-fieldset";

export function OwnerStepIdentityContact() {
	const { conflictBanner } = useOwnerIdentityContactForm();

	return (
		<div className="flex flex-col gap-8">
			{conflictBanner ? (
				<Alert variant="destructive" className="gap-2 has-[>svg]:gap-x-4">
					<AlertTriangle className="size-4" aria-hidden="true" />
					<AlertTitle className="text-sm font-semibold">
						พบข้อมูลซ้ำกับรายการที่มีอยู่แล้วในระบบ
					</AlertTitle>
					<AlertDescription className="text-sm leading-relaxed">
						{conflictBanner}
					</AlertDescription>
				</Alert>
			) : null}

			<OwnerTypeFieldset />
			<OwnerIdentityFieldset />
			<OwnerContactFieldset />
			<OwnerPdpaFieldset />
		</div>
	);
}
