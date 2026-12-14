import { Check, ShieldCheck, X } from "lucide-react";
import { useOwnerDetails } from "#/client/features/owners/hooks/use-owner-details";
import {
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemGroup,
} from "#/client/shared/shadcn/components/ui/item";

export function OwnerPdpaCard() {
	const { pdpaSummary } = useOwnerDetails();

	return (
		<AppCard>
			<AppCardHeader>
				<AppCardTitle>
					<ShieldCheck className="size-4 text-primary" aria-hidden="true" />
					<span>สถานะความยินยอม PDPA</span>
				</AppCardTitle>
				<AppCardAction>
					{pdpaSummary.isFullConsent ? (
						<SuccessBadge>{pdpaSummary.badgeLabel}</SuccessBadge>
					) : (
						<WarningBadge>{pdpaSummary.badgeLabel}</WarningBadge>
					)}
				</AppCardAction>
			</AppCardHeader>
			<AppCardContent>
				<ItemGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					{pdpaSummary.items.map((item) => (
						<Item key={item.key} variant="outline" className="gap-4 px-4 py-2">
							<ItemContent className="flex flex-row items-center justify-between gap-2">
								<ItemDescription className="text-sm leading-relaxed text-foreground">
									{item.label}
								</ItemDescription>
								<span className="flex shrink-0 items-center gap-2 text-sm font-medium">
									{item.granted ? (
										<>
											<Check
												className="size-4 text-primary"
												aria-hidden="true"
											/>
											<span>ยินยอม</span>
										</>
									) : (
										<>
											<X
												className="size-4 text-muted-foreground"
												aria-hidden="true"
											/>
											<span className="text-muted-foreground">ไม่ยินยอม</span>
										</>
									)}
								</span>
							</ItemContent>
						</Item>
					))}
				</ItemGroup>
			</AppCardContent>
		</AppCard>
	);
}
