import {
	Calendar,
	Check,
	ChevronLeft,
	ChevronRight,
	CircleQuestionMark,
	ClipboardList,
	Search,
} from "lucide-react";
import { useState } from "react";
import { NewAppointmentSheetProvider } from "#/client/features/appointments-new/contexts/new-appointment-sheet.context";
import { AppDashboardHeader } from "#/client/shared/components/app-dashboard";
import {
	AppButtonLink,
	BUTTON_TRANSLUCENT_CLASSNAME,
} from "#/client/shared/components/app-link";
import {
	AppSelectContent,
	AppSelectTrigger,
} from "#/client/shared/components/app-select";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { ButtonGroup } from "#/client/shared/shadcn/components/ui/button-group";
import {
	Item,
	ItemContent,
	ItemGroup,
} from "#/client/shared/shadcn/components/ui/item";
import {
	Select,
	SelectItem,
	SelectSeparator,
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";
import { NewAppointmentSheet } from "../appointment/sheets/new-appointment-sheet";
import { NewQueueSheet } from "../queue/new-queue-sheet";

export function DashboardHeader() {
	const rangeSelectItems = [
		{
			label: "รายวัน",
			value: "day",
		},
		{
			label: "สัปดาห์",
			value: "week",
		},
		{
			label: "เดือน",
			value: "month",
		},
	];

	const [selectedMode, setSelectedMode] = useState<"queue" | "appointment">(
		"queue",
	);

	return (
		<AppDashboardHeader className="flex-row items-center justify-between">
			<div className="flex items-center gap-4">
				<AppButtonLink
					to="/appointments"
					search={(prev) => ({
						...prev,
						range: "today",
					})}
					className={`${BUTTON_TRANSLUCENT_CLASSNAME} min-w-16`}
					variant="ghost"
					inactiveProps={{
						className:
							"bg-primary/10 shadow-primary inset-shadow-primary shadow-md/20 inset-shadow-sm/10",
					}}
				>
					วันนี้
				</AppButtonLink>
				<div className="flex items-center gap-2">
					<Button variant="ghost" size="icon">
						<ChevronLeft className="size-5" />
					</Button>
					<Button variant="ghost" size="icon">
						<ChevronRight className="size-5" />
					</Button>
				</div>
				<p className="text-xl">12 ธันวาคม</p>
			</div>
			<div className="flex items-center gap-2">
				<Button variant="ghost" size="icon">
					<Search />
				</Button>
				<Button variant="ghost" size="icon">
					<CircleQuestionMark />
				</Button>
				<Select
					items={rangeSelectItems}
					defaultValue={rangeSelectItems[1].value}
				>
					<AppSelectTrigger className="min-w-24! font-semibold">
						<SelectValue />
					</AppSelectTrigger>
					<AppSelectContent>
						{rangeSelectItems.map((item) => (
							<SelectItem
								className="rounded-full!"
								key={item.value}
								value={item.value}
							>
								{item.label}
							</SelectItem>
						))}
						<SelectSeparator />
						<ItemGroup className="gap-0!">
							<Item size="xs" className="border-0 p-0">
								<ItemContent>
									<Button
										className="h-9.5 w-full justify-start font-light"
										size="sm"
										variant="ghost"
									>
										<Check className="size-4" />
										<span>แสดงวันหยุดประจำสัปดาห์</span>
									</Button>
								</ItemContent>
							</Item>
							<Item size="xs" className="border-0 p-0">
								<ItemContent>
									<Button
										className="h-9.5 w-full justify-start font-light"
										size="sm"
										variant="ghost"
									>
										<Check className="size-4" />
										<span>แสดงนัดที่ถูกปฏิเสธ</span>
									</Button>
								</ItemContent>
							</Item>
							<Item size="xs" className="border-0 p-0">
								<ItemContent>
									<Button
										className="h-9.5 w-full justify-start font-light"
										size="sm"
										variant="ghost"
									>
										<Check className="size-4" />
										<span>แสดงนัดที่สำเร็จแล้ว</span>
									</Button>
								</ItemContent>
							</Item>
						</ItemGroup>
					</AppSelectContent>
				</Select>
				<ButtonGroup className={`${BUTTON_TRANSLUCENT_CLASSNAME} rounded-full`}>
					<AppButtonLink
						to="/appointments"
						search={(prev) => ({
							...prev,
							mode: "queue",
						})}
						variant="ghost"
						activeProps={{
							className:
								"border-0 bg-primary/10 shadow-md/20 inset-shadow-sm/10 shadow-primary inset-shadow-primary",
						}}
						onClick={() => setSelectedMode("queue")}
					>
						<ClipboardList />
						<span className="sr-only">คิวตรวจ</span>
					</AppButtonLink>
					<AppButtonLink
						to="/appointments"
						search={(prev) => ({
							...prev,
							mode: "calendar",
						})}
						variant="ghost"
						activeProps={{
							className:
								"border-0 bg-primary/10 shadow-md/20 inset-shadow-sm/10 shadow-primary inset-shadow-primary",
						}}
						onClick={() => setSelectedMode("appointment")}
					>
						<Calendar />
						<span className="sr-only">นัดหมาย</span>
					</AppButtonLink>
				</ButtonGroup>
				{selectedMode === "queue" ? <NewQueueSheet /> : null}
				{selectedMode === "appointment" ? (
					<NewAppointmentSheetProvider>
						<NewAppointmentSheet />
					</NewAppointmentSheetProvider>
				) : null}
			</div>
		</AppDashboardHeader>
	);
}
