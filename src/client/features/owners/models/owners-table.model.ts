import type { ColumnVisibilityState } from "@tanstack/react-table";
import type { TableColumnDefinition } from "#/client/shared/hooks/use-persisted-columns";
import type {
	OwnerConsentsDto,
	OwnerListItem,
} from "#/shared/schemas/owners/owner-responses.schema";

export type OwnerColumnKey =
	| "owner"
	| "contact"
	| "pets"
	| "pdpaConsent"
	| "taxId"
	| "additionalContacts"
	| "address"
	| "acquisitionChannel"
	| "createdAt";

export const OWNER_TABLE_COLUMNS: readonly TableColumnDefinition<OwnerColumnKey>[] =
	[
		{
			key: "owner",
			label: "เจ้าของสัตว์เลี้ยง",
			locked: true,
			defaultVisible: true,
		},
		{ key: "contact", label: "เบอร์โทรศัพท์", defaultVisible: true },
		{ key: "pets", label: "สัตว์เลี้ยง", defaultVisible: true },
		{ key: "createdAt", label: "วันที่ลงทะเบียน", defaultVisible: true },
		{ key: "taxId", label: "เลขผู้เสียภาษี", defaultVisible: false },
		{
			key: "additionalContacts",
			label: "ช่องทางติดต่อเพิ่มเติม",
			defaultVisible: false,
		},
		{ key: "address", label: "ที่อยู่", defaultVisible: false },
		{
			key: "acquisitionChannel",
			label: "ช่องทางที่รู้จักคลินิก",
			defaultVisible: false,
		},
		{ key: "pdpaConsent", label: "สถานะความยินยอม", defaultVisible: false },
	] as const;

export const OWNER_COLUMN_LABEL_MAP: Record<OwnerColumnKey, string> =
	Object.fromEntries(
		OWNER_TABLE_COLUMNS.map((col) => [col.key, col.label]),
	) as Record<OwnerColumnKey, string>;

export const DEFAULT_VISIBLE_OWNER_COLUMNS: readonly OwnerColumnKey[] =
	OWNER_TABLE_COLUMNS.filter((col) => col.defaultVisible).map((col) => col.key);

export const LOCKED_OWNER_COLUMNS: ReadonlySet<OwnerColumnKey> = new Set(
	OWNER_TABLE_COLUMNS.filter((col) => col.locked).map((col) => col.key),
);

export const OWNER_COLUMNS_STORAGE_KEY =
	"vet-care.owners.list-visible-columns.v1";

export interface PdpaConsentItem {
	key: keyof OwnerConsentsDto;
	label: string;
	granted: boolean;
}

export interface PdpaConsentSummary {
	grantedCount: number;
	totalCount: number;
	isFullConsent: boolean;
	badgeLabel: string;
	items: readonly PdpaConsentItem[];
}

export function getPdpaConsentSummary(
	consents: OwnerConsentsDto,
): PdpaConsentSummary {
	const items: readonly PdpaConsentItem[] = [
		{
			key: "privacyPolicy",
			label: "นโยบายความเป็นส่วนตัว",
			granted: consents.privacyPolicy,
		},
		{
			key: "appointment",
			label: "แจ้งเตือนนัดหมายและวัคซีน",
			granted: consents.appointment,
		},
	];

	const grantedCount = items.filter((item) => item.granted).length;
	const totalCount = items.length;
	const isFullConsent = grantedCount === totalCount;

	return {
		grantedCount,
		totalCount,
		isFullConsent,
		badgeLabel: isFullConsent
			? "ยินยอมครบทุกข้อ"
			: `ยินยอมบางส่วน (${grantedCount}/${totalCount})`,
		items,
	};
}

export function getOwnerColumnVisibilityState(
	visibleColumns: readonly OwnerColumnKey[],
): ColumnVisibilityState {
	const visibleSet = new Set<OwnerColumnKey>(visibleColumns);
	const visibility: ColumnVisibilityState = {};

	for (const col of OWNER_TABLE_COLUMNS) {
		visibility[col.key] = col.locked ? true : visibleSet.has(col.key);
	}
	visibility.actions = true;

	return visibility;
}

export function getOwnerTaxIdCopyHint(owner: OwnerListItem): boolean {
	return owner.taxId !== null && !owner.taxId.includes("X");
}

/**
 * Selects up to `limit` newest owners sorted descending by `createdAt` (then `ownerId`).
 * Guards preview UI when upstream/mock endpoints ignore `limit` or `sort` query params.
 */
export function selectLatestOwners(
	items: readonly OwnerListItem[],
	limit: number,
): readonly OwnerListItem[] {
	if (limit <= 0 || items.length === 0) {
		return [];
	}

	return [...items]
		.sort((a, b) => {
			const timeDiff = Date.parse(b.createdAt) - Date.parse(a.createdAt);
			if (Number.isFinite(timeDiff) && timeDiff !== 0) {
				return timeDiff;
			}
			return b.ownerId - a.ownerId;
		})
		.slice(0, limit);
}
