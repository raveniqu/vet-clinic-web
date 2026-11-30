import { PawPrint, Plus } from "lucide-react";
import { usePetFormShell } from "#/client/features/pets/hooks/use-pet-form-shell";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/client/shared/shadcn/components/ui/empty";

export function PetsNotFound() {
	const { openCreate } = usePetFormShell();

	return (
		<Empty>
			<EmptyHeader>
				<EmptyMedia variant="icon">
					<PawPrint />
				</EmptyMedia>
				<EmptyTitle>ไม่พบสัตว์เลี้ยง</EmptyTitle>
				<EmptyDescription>
					คำค้นหา "{`searchTerm`}" ไม่มีอยู่ในระบบ โปรดลองคำค้นหาอื่น
				</EmptyDescription>
			</EmptyHeader>
			<EmptyContent>
				<Button
					onClick={(event) => {
						event.currentTarget.blur();
						openCreate();
					}}
				>
					<Plus className="size-4" aria-hidden="true" />
					<span>สร้างสัตว์เลี้ยงใหม่</span>
				</Button>
			</EmptyContent>
		</Empty>
	);
}
