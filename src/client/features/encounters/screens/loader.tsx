import { Stethoscope } from "lucide-react";
import {
	AppDashboardActions,
	AppDashboardContent,
	AppDashboardDescription,
	AppDashboardHeader,
	AppDashboardRoot,
	AppDashboardTitle,
} from "#/client/shared/components/app-dashboard";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Skeleton } from "#/client/shared/shadcn/components/ui/skeleton";

export function EncountersScreenLoader() {
	return (
		<AppDashboardRoot className="mx-auto max-w-7xl lg:p-0">
			<AppDashboardHeader>
				<AppDashboardTitle>ห้องตรวจ OPD</AppDashboardTitle>
				<AppDashboardDescription>
					ติดตามเคสตรวจรักษา เคสรอผลตรวจ เคสรอลงนามปิด และค้นประวัติย้อนหลัง
				</AppDashboardDescription>
				<AppDashboardActions>
					<Button type="button" size="default" disabled>
						<Stethoscope aria-hidden="true" />
						<span className="sr-only md:not-sr-only">รับเคสจากคิวรอตรวจ</span>
					</Button>
				</AppDashboardActions>
			</AppDashboardHeader>
			<AppDashboardContent>
				<div className="col-span-full grid grid-cols-2 gap-4 lg:grid-cols-4">
					<Skeleton className="h-24 w-full rounded-2xl" />
					<Skeleton className="h-24 w-full rounded-2xl" />
					<Skeleton className="h-24 w-full rounded-2xl" />
					<Skeleton className="h-24 w-full rounded-2xl" />
				</div>
				<div className="col-span-full flex flex-col gap-6">
					<Skeleton className="h-36 w-full rounded-2xl" />
					<Skeleton className="h-96 w-full rounded-2xl" />
				</div>
			</AppDashboardContent>
		</AppDashboardRoot>
	);
}
