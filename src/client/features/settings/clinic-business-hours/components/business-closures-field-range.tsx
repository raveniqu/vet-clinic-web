import { AppFieldLabel } from "#/client/shared/components/app-field";
import {
	AppPopoverContent,
	AppPopoverTrigger,
} from "#/client/shared/components/app-popover";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Calendar } from "#/client/shared/shadcn/components/ui/calendar";
import { Field, FieldGroup } from "#/client/shared/shadcn/components/ui/field";
import { Popover } from "#/client/shared/shadcn/components/ui/popover";

export function BusinessClosuresFieldRange() {
	return (
		<FieldGroup className="flex-row items-center gap-4">
			<p className="min-w-24 font-medium">วันที่</p>
			<Field className="flex-row">
				<AppFieldLabel>เริ่ม</AppFieldLabel>
				<Popover>
					<AppPopoverTrigger
						render={<Button variant="ghost" className="max-w-64" />}
					>
						<span>เลือกวันที่</span>
					</AppPopoverTrigger>
					<AppPopoverContent>
						<Calendar className="w-full" />
					</AppPopoverContent>
				</Popover>
			</Field>
			<Field className="flex-row">
				<AppFieldLabel>ถึง</AppFieldLabel>
				<Popover>
					<AppPopoverTrigger
						render={<Button variant="ghost" className="max-w-64" />}
					>
						<span>เลือกวันที่</span>
					</AppPopoverTrigger>
					<AppPopoverContent>
						<Calendar className="w-full" />
					</AppPopoverContent>
				</Popover>
			</Field>
		</FieldGroup>
	);
}
