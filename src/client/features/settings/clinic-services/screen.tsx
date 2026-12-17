import {
	AppTabsList,
	AppTabsTrigger,
} from "#/client/shared/components/app-tabs";
import { Tabs } from "#/client/shared/shadcn/components/ui/tabs";

export function ClinicServicesScreen() {
	return (
		<Tabs className="w-full">
			<AppTabsList>
				<AppTabsTrigger value="category-settings">หมวดหมู่</AppTabsTrigger>
			</AppTabsList>
		</Tabs>
	);
}
