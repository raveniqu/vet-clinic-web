import { AppFieldLabel } from "#/client/shared/components/app-field";
import {
	AppSelectContent,
	AppSelectTrigger,
} from "#/client/shared/components/app-select";
import {
	Field,
	FieldContent,
} from "#/client/shared/shadcn/components/ui/field";
import {
	Select,
	SelectGroup,
	SelectItem,
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";
import { useBusinessClosuresForm } from "../hooks/use-business-closures-form";

export function BusinessClosuresFieldTypes() {
	const { values, typeOptions, isPending, handleClosureTypeChange } =
		useBusinessClosuresForm();

	return (
		<Field className="flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:gap-4">
			<AppFieldLabel htmlFor="closure-type" className="sm:w-32 sm:shrink-0">
				ประเภท
			</AppFieldLabel>
			<FieldContent className="min-w-0 flex-1">
				<Select
					items={typeOptions}
					value={values.closureType}
					onValueChange={handleClosureTypeChange}
					disabled={isPending}
				>
					<AppSelectTrigger id="closure-type" className="w-full sm:max-w-sm">
						<SelectValue />
					</AppSelectTrigger>
					<AppSelectContent align="start">
						<SelectGroup>
							{typeOptions.map((item) => (
								<SelectItem key={item.value} value={item.value}>
									{item.label}
								</SelectItem>
							))}
						</SelectGroup>
					</AppSelectContent>
				</Select>
			</FieldContent>
		</Field>
	);
}
