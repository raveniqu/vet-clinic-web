import { BusinessClosuresForm } from "./business-closures-form";
import { BusinessClosuresList } from "./business-closures-list";

export function BusinessClosures() {
	return (
		<div className="flex flex-col gap-4">
			<BusinessClosuresForm />
			<BusinessClosuresList />
		</div>
	);
}
