import { formatThaiShortDate } from "#/client/shared/helpers/formatters";
import type {
	ServiceCatalogItemDto,
	ServicePriceDto,
} from "#/shared/schemas/core/core-responses.schema";

export type PriceOverlapPreview =
	| { readonly kind: "none" }
	| { readonly kind: "auto-close"; readonly replacedPrice: ServicePriceDto }
	| { readonly kind: "conflict"; readonly conflictingPrice: ServicePriceDto };

function doIsoRangesOverlap(
	startA: number,
	endA: number | null,
	startB: number,
	endB: number | null,
): boolean {
	const effectiveEndA = endA ?? Number.POSITIVE_INFINITY;
	const effectiveEndB = endB ?? Number.POSITIVE_INFINITY;
	return startA < effectiveEndB && startB < effectiveEndA;
}

export function resolveEffectiveActivePrice(
	serviceCatalogId: number,
	prices: readonly ServicePriceDto[],
	nowMs = Date.now(),
): ServicePriceDto | null {
	const activePrices = prices.filter(
		(price) =>
			price.serviceCatalogId === serviceCatalogId && price.status === "ACTIVE",
	);
	if (activePrices.length === 0) return null;

	const currentMatch = activePrices.find((price) => {
		const start = Date.parse(price.effectiveFrom);
		const end = price.effectiveTo
			? Date.parse(price.effectiveTo)
			: Number.POSITIVE_INFINITY;
		return start <= nowMs && nowMs < end;
	});
	if (currentMatch) return currentMatch;

	const sorted = [...activePrices].sort(
		(a, b) => Date.parse(b.effectiveFrom) - Date.parse(a.effectiveFrom),
	);
	return sorted[0] ?? null;
}

export function sortServicePriceHistory(
	serviceCatalogId: number,
	prices: readonly ServicePriceDto[],
): readonly ServicePriceDto[] {
	const rank: Readonly<Record<ServicePriceDto["status"], number>> = {
		ACTIVE: 0,
		DRAFT: 1,
		EXPIRED: 2,
		CANCELLED: 3,
	};

	return prices
		.filter((price) => price.serviceCatalogId === serviceCatalogId)
		.sort((a, b) => {
			if (rank[a.status] !== rank[b.status]) {
				return rank[a.status] - rank[b.status];
			}
			const dateDiff =
				Date.parse(b.effectiveFrom) - Date.parse(a.effectiveFrom);
			if (dateDiff !== 0) return dateDiff;
			return b.servicePriceId - a.servicePriceId;
		});
}

export function detectActivePriceOverlapPreview(params: {
	serviceCatalogId: number;
	prices: readonly ServicePriceDto[];
	newEffectiveFromIso: string;
	newEffectiveToIso: string | null;
	newStatus: "DRAFT" | "ACTIVE";
	excludePriceId?: number;
}): PriceOverlapPreview {
	const {
		serviceCatalogId,
		prices,
		newEffectiveFromIso,
		newEffectiveToIso,
		newStatus,
		excludePriceId,
	} = params;

	if (newStatus !== "ACTIVE") {
		return { kind: "none" };
	}

	const newStartMs = Date.parse(newEffectiveFromIso);
	const newEndMs = newEffectiveToIso ? Date.parse(newEffectiveToIso) : null;
	if (Number.isNaN(newStartMs)) {
		return { kind: "none" };
	}

	let autoCloseCandidate: ServicePriceDto | null = null;

	for (const price of prices) {
		if (
			price.serviceCatalogId !== serviceCatalogId ||
			price.servicePriceId === excludePriceId ||
			price.status !== "ACTIVE"
		) {
			continue;
		}
		const existingStartMs = Date.parse(price.effectiveFrom);
		const existingEndMs = price.effectiveTo
			? Date.parse(price.effectiveTo)
			: null;

		if (
			!doIsoRangesOverlap(newStartMs, newEndMs, existingStartMs, existingEndMs)
		) {
			continue;
		}

		if (existingStartMs < newStartMs) {
			autoCloseCandidate = price;
		} else {
			return { kind: "conflict", conflictingPrice: price };
		}
	}

	if (autoCloseCandidate) {
		return { kind: "auto-close", replacedPrice: autoCloseCandidate };
	}

	return { kind: "none" };
}

export function formatPriceEffectiveRange(price: ServicePriceDto): string {
	const startLabel = formatThaiShortDate(price.effectiveFrom);
	if (!price.effectiveTo) {
		return `ตั้งแต่ ${startLabel} (ไม่มีกำหนดสิ้นสุด)`;
	}
	return `${startLabel} – ${formatThaiShortDate(price.effectiveTo)}`;
}

export function buildActivePriceByCatalogMap(
	catalogs: readonly ServiceCatalogItemDto[],
	prices: readonly ServicePriceDto[],
): ReadonlyMap<number, ServicePriceDto> {
	const map = new Map<number, ServicePriceDto>();
	for (const catalog of catalogs) {
		const active = resolveEffectiveActivePrice(
			catalog.serviceCatalogId,
			prices,
		);
		if (active) {
			map.set(catalog.serviceCatalogId, active);
		}
	}
	return map;
}
