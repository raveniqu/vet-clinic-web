import { Home, Receipt } from "lucide-react";
import { useOwnerDetails } from "#/client/features/owners/hooks/use-owner-details";
import { InfoBadge } from "#/client/shared/components/app-badge";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";

export function OwnerAddressesCards() {
	const {
		residentialFullAddress,
		billingFullAddress,
		isResidentialDefault,
		isBillingDefault,
	} = useOwnerDetails();

	return (
		<div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
			<AppCard>
				<AppCardHeader>
					<AppCardTitle>
						<Home className="size-4 text-primary" aria-hidden="true" />
						<span>ที่อยู่ปัจจุบัน</span>
					</AppCardTitle>
					{isResidentialDefault ? (
						<AppCardAction>
							<InfoBadge>ที่อยู่หลัก</InfoBadge>
						</AppCardAction>
					) : null}
				</AppCardHeader>
				<AppCardContent>
					<p className="text-sm leading-relaxed text-foreground">
						{residentialFullAddress}
					</p>
				</AppCardContent>
			</AppCard>

			<AppCard>
				<AppCardHeader>
					<AppCardTitle>
						<Receipt className="size-4 text-primary" aria-hidden="true" />
						<span>ที่อยู่สำหรับออกใบเสร็จ</span>
					</AppCardTitle>
					{isBillingDefault ? (
						<AppCardAction>
							<InfoBadge>ที่อยู่หลัก</InfoBadge>
						</AppCardAction>
					) : null}
				</AppCardHeader>
				<AppCardContent>
					<p
						className={
							billingFullAddress
								? "text-sm leading-relaxed text-foreground"
								: "text-sm leading-relaxed text-muted-foreground"
						}
					>
						{billingFullAddress ?? "ไม่ได้ระบุแยก (ใช้ที่อยู่ปัจจุบัน)"}
					</p>
				</AppCardContent>
			</AppCard>
		</div>
	);
}
