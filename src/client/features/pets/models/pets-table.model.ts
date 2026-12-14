import type { ColumnVisibilityState } from "@tanstack/react-table";
import type { TableColumnDefinition } from "#/client/shared/hooks/use-persisted-columns";
import type {
	PetReproductiveStatusDto,
	PetStatusDto,
} from "#/shared/schemas/pets/pet-enums.schema";
import type { PetListItem } from "#/shared/schemas/pets/pet-responses.schema";

export type PetColumnKey =
	| "pet"
	| "speciesBreed"
	| "age"
	| "weight"
	| "reproductiveStatus"
	| "vaccineDue"
	| "status"
	| "owner"
	| "ownerPhone"
	| "createdAt";

export const PET_TABLE_COLUMNS: readonly TableColumnDefinition<PetColumnKey>[] =
	[
		{
			key: "pet",
			label: "ชื่อ/รหัส",
			locked: true,
			defaultVisible: true,
		},
		{ key: "speciesBreed", label: "ชนิด/สายพันธุ์", defaultVisible: true },
		{ key: "age", label: "อายุ", defaultVisible: true },
		{ key: "weight", label: "น้ำหนักล่าสุด", defaultVisible: true },
		{
			key: "reproductiveStatus",
			label: "สถานะทำหมัน",
			defaultVisible: true,
		},
		{ key: "vaccineDue", label: "ครบกำหนดวัคซีน", defaultVisible: true },
		{ key: "status", label: "สถานะสัตว์เลี้ยง", defaultVisible: true },
		{ key: "owner", label: "เจ้าของ", defaultVisible: true },
		{ key: "ownerPhone", label: "เบอร์ติดต่อ", defaultVisible: true },
		{ key: "createdAt", label: "วันที่ลงทะเบียน", defaultVisible: false },
	] as const;

export const PET_COLUMN_LABEL_MAP: Record<PetColumnKey, string> =
	Object.fromEntries(
		PET_TABLE_COLUMNS.map((col) => [col.key, col.label]),
	) as Record<PetColumnKey, string>;

export const DEFAULT_VISIBLE_PET_COLUMNS: readonly PetColumnKey[] =
	PET_TABLE_COLUMNS.filter((col) => col.defaultVisible).map((col) => col.key);

export const LOCKED_PET_COLUMNS: ReadonlySet<PetColumnKey> = new Set(
	PET_TABLE_COLUMNS.filter((col) => col.locked).map((col) => col.key),
);

export const PET_COLUMNS_STORAGE_KEY = "vet-care.pets.list-visible-columns.v1";

export function getPetColumnVisibilityState(
	visibleColumns: readonly PetColumnKey[],
): ColumnVisibilityState {
	const visibleSet = new Set<PetColumnKey>(visibleColumns);
	const visibility: ColumnVisibilityState = {};

	for (const column of PET_TABLE_COLUMNS) {
		visibility[column.key] = column.locked ? true : visibleSet.has(column.key);
	}

	return visibility;
}

export function formatPetReproductiveBadgeLabel(
	status: PetReproductiveStatusDto,
): string {
	switch (status) {
		case "NEUTERED":
			return "ทำแล้ว";
		case "INTACT":
			return "ยังไม่ทำ";
		case "UNKNOWN":
			return "ยังไม่ทราบ";
	}
}

export function formatPetWeightLabel(weightKg: number | null): string {
	if (weightKg === null) return "—";
	return `${weightKg} กก.`;
}

export type PetBadgeVariant = "success" | "negative" | "warning" | "ghost";

export function getPetStatusBadgeVariant(
	status: PetStatusDto,
): PetBadgeVariant {
	switch (status) {
		case "ACTIVE":
			return "success";
		case "LOST":
		case "DECEASED":
			return "negative";
		case "TRANSFERRED":
			return "warning";
		case "INACTIVE":
			return "ghost";
	}
}

export function getPetReproductiveBadgeVariant(
	status: PetReproductiveStatusDto,
): PetBadgeVariant {
	switch (status) {
		case "NEUTERED":
			return "success";
		case "INTACT":
			return "negative";
		case "UNKNOWN":
			return "ghost";
	}
}

export function getPetSearchKeywordsLabel(pet: PetListItem): string {
	return `${pet.petName} (${pet.petCode})`;
}
