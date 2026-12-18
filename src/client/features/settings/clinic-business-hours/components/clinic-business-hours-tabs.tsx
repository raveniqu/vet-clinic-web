import { Calendar1, Clock10 } from "lucide-react";
import {
	AppTabsList,
	AppTabsTrigger,
} from "#/client/shared/components/app-tabs";
import { Tabs, TabsContent } from "#/client/shared/shadcn/components/ui/tabs";
import { useClinicBusinessHoursTabs } from "../hooks/use-clinic-business-hours-tabs";
import { BusinessClosures } from "./business-closures";
import { BusinessHours } from "./business-hours";

export function ClinicBusinessHoursTabs() {
	const { activeTab, handleTabChange } = useClinicBusinessHoursTabs();

	return (
		<Tabs
			value={activeTab}
			onValueChange={handleTabChange}
			className="flex w-full flex-col gap-4"
		>
			<div className="flex w-full flex-col gap-3 py-2 sm:flex-row sm:items-center sm:justify-between">
				<h1 className="text-lg leading-tight font-semibold md:text-2xl">
					ตั้งค่าเวลาทำการและวันหยุด
				</h1>
				<AppTabsList className="sm:ml-auto">
					<AppTabsTrigger value="business-hours">
						<Clock10 className="size-4" />
						<span>เวลาทำการ</span>
					</AppTabsTrigger>
					<AppTabsTrigger value="business-closures">
						<Calendar1 className="size-4" />
						<span>วันหยุด</span>
					</AppTabsTrigger>
				</AppTabsList>
			</div>

			<TabsContent value="business-hours">
				<BusinessHours />
			</TabsContent>
			<TabsContent value="business-closures">
				<BusinessClosures />
			</TabsContent>
		</Tabs>
	);
}
