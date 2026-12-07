import { Undo2 } from "lucide-react";
import {
	AppDashboardContent,
	AppDashboardFooter,
	AppDashboardRoot,
} from "#/client/shared/components/app-dashboard";
import { AppButtonLink } from "#/client/shared/components/app-link";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";
import { PetDetailsNotFoundCard } from "../components/details/pet-details-not-found-card";
import { PetDetailsNotFoundHeader } from "../components/details/pet-details-not-found-header";

export function PetDetailsNotFoundScreen() {
	const isMobile = useIsMobile();

	return (
		<AppDashboardRoot className="mx-auto max-w-7xl pt-0!">
			<PetDetailsNotFoundHeader />
			<AppDashboardContent>
				<PetDetailsNotFoundCard />
			</AppDashboardContent>
			{isMobile ? (
				<AppDashboardFooter className="mt-auto">
					<AppButtonLink to="/pets" size="sm" variant="outline">
						<Undo2 aria-hidden="true" />
						<span>กลับไปหน้าทะเบียนสัตว์เลี้ยง</span>
					</AppButtonLink>
				</AppDashboardFooter>
			) : null}
		</AppDashboardRoot>
	);
}
