import { BusinessClosuresCancelDialog } from "./business-closures-cancel-dialog";
import { BusinessClosuresForm } from "./business-closures-form";
import { BusinessClosuresList } from "./business-closures-list";

export function BusinessClosures() {
	return (
		<>
			<div className="flex w-full flex-col gap-6">
				<BusinessClosuresForm />
				<BusinessClosuresList />
			</div>
			<BusinessClosuresCancelDialog />
		</>
	);
}
