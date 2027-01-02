import { formatThaiShortDate } from "#/client/shared/helpers/formatters";
import type {
	ServiceCatalogItemDto,
	ServicePriceDto,
} from "#/shared/schemas/core/core-responses.schema";

export type PriceOverlapPreview =
	| { readonly kind: "none" }
	| { readonly kind: "auto-close"; readonly replacedPrice: ServicePriceDto }
	| { readonly kind: "conflict"; readonly conflictingPrice: ServicePriceDto };

const PRICE_STATUS_SORT_RANK: Readonly<
	Record<ServicePriceDto["status"], number>
> = {
	ACTIVE: 0,
	DRAFT: 1,
	ENDED: 2,
	CANCELLED: 3,
};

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

export function buildPricesByIdMap(
	prices: readonly ServicePriceDto[],
): ReadonlyMap<number, ServicePriceDto> {
	const map = new Map<number, ServicePriceDto>();
	for (const price of prices) {
		map.set(price.servicePriceId, price);
	}
	return map;
}

export function buildPricesByCatalogMap(
	prices: readonly ServicePriceDto[],
): ReadonlyMap<number, readonly ServicePriceDto[]> {
	const map = new Map<number, ServicePriceDto[]>();
	for (const price of prices) {
		const bucket = map.get(price.serviceCatalogId);
		if (bucket) {
			bucket.push(price);
		} else {
			map.set(price.serviceCatalogId, [price]);
		}
	}
	return map;
}

export function resolveEffectiveActivePriceFromList(
	catalogPrices: readonly ServicePriceDto[],
	nowMs = Date.now(),
): ServicePriceDto | null {
	let bestFallback: ServicePriceDto | null = null;
	let bestFallbackStartMs = Number.NEGATIVE_INFINITY;

	for (const price of catalogPrices) {
		if (price.status !== "ACTIVE") continue;
		const start = Date.parse(price.effectiveFrom);
		const end = price.effectiveTo
			? Date.parse(price.effectiveTo)
			: Number.POSITIVE_INFINITY;

		if (start <= nowMs && nowMs < end) {
			return price;
		}
		if (start > bestFallbackStartMs) {
			bestFallback = price;
			bestFallbackStartMs = start;
		}
	}

	return bestFallback;
}

export function resolveEffectiveActivePrice(
	serviceCatalogId: number,
	prices: readonly ServicePriceDto[],
	nowMs = Date.now(),
): ServicePriceDto | null {
	let bestFallback: ServicePriceDto | null = null;
	let bestFallbackStartMs = Number.NEGATIVE_INFINITY;

	for (const price of prices) {
		if (
			price.serviceCatalogId !== serviceCatalogId ||
			price.status !== "ACTIVE"
		) {
			continue;
		}
		const start = Date.parse(price.effectiveFrom);
		const end = price.effectiveTo
			? Date.parse(price.effectiveTo)
			: Number.POSITIVE_INFINITY;

		if (start <= nowMs && nowMs < end) {
			return price;
		}
		if (start > bestFallbackStartMs) {
			bestFallback = price;
			bestFallbackStartMs = start;
		}
	}

	return bestFallback;
}

export function sortServicePriceHistoryFromList(
	catalogPrices: readonly ServicePriceDto[],
): readonly ServicePriceDto[] {
	if (catalogPrices.length <= 1) {
		return catalogPrices;
	}

	return catalogPrices
		.map((price) => ({
			price,
			statusRank: PRICE_STATUS_SORT_RANK[price.status],
			effectiveFromMs: Date.parse(price.effectiveFrom),
		}))
		.sort((a, b) => {
			if (a.statusRank !== b.statusRank) {
				return a.statusRank - b.statusRank;
			}
			if (a.effectiveFromMs !== b.effectiveFromMs) {
				return b.effectiveFromMs - a.effectiveFromMs;
			}
			return b.price.servicePriceId - a.price.servicePriceId;
		})
		.map((entry) => entry.price);
}

export function sortServicePriceHistory(
	serviceCatalogId: number,
	prices: readonly ServicePriceDto[],
): readonly ServicePriceDto[] {
	const matching = prices.filter(
		(price) => price.serviceCatalogId === serviceCatalogId,
	);
	return sortServicePriceHistoryFromList(matching);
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

export function buildActivePriceByCatalogMapFromIndex(
	pricesByCatalogId: ReadonlyMap<number, readonly ServicePriceDto[]>,
	nowMs = Date.now(),
): ReadonlyMap<number, ServicePriceDto> {
	const map = new Map<number, ServicePriceDto>();
	for (const [serviceCatalogId, catalogPrices] of pricesByCatalogId) {
		const active = resolveEffectiveActivePriceFromList(catalogPrices, nowMs);
		if (active) {
			map.set(serviceCatalogId, active);
		}
	}
	return map;
}

export function buildActivePriceByCatalogMap(
	catalogs: readonly ServiceCatalogItemDto[],
	prices: readonly ServicePriceDto[],
	nowMs = Date.now(),
): ReadonlyMap<number, ServicePriceDto> {
	const pricesByCatalogId = buildPricesByCatalogMap(prices);
	const map = new Map<number, ServicePriceDto>();
	for (const catalog of catalogs) {
		const catalogPrices = pricesByCatalogId.get(catalog.serviceCatalogId);
		if (!catalogPrices) continue;
		const active = resolveEffectiveActivePriceFromList(catalogPrices, nowMs);
		if (active) {
			map.set(catalog.serviceCatalogId, active);
		}
	}
	return map;
}
