import { Calendar1, Clock10 } from "lucide-react";
import {
	AppTabsList,
	AppTabsTrigger,
} from "#/client/shared/components/app-tabs";
import { Tabs, TabsContent } from "#/client/shared/shadcn/components/ui/tabs";
import { BusinessClosures } from "../components/business/business-closures";
import { BusinessHours } from "../components/business/business-hours";

export function ClinicBusinessHoursScreen() {
	return (
		<Tabs className="w-full">
			<div className="flex w-full items-center justify-between py-2">
				<h1 className="text-lg font-semibold md:text-2xl">
					ตั้งค่าเวลาทำการและวันหยุด
				</h1>
				<AppTabsList className="ml-auto">
					<AppTabsTrigger value="business-hours">
						<Clock10 />
						<span>เวลาทำการ</span>
					</AppTabsTrigger>
					<AppTabsTrigger value="business-closures">
						<Calendar1 />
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
