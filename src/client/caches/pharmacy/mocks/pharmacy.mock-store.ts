import { getTodayBangkokIsoDate } from "#/shared/helpers/bangkok-date.helper";
import type {
	DispenseInClinicVaccineInput,
	ListPharmacyDispensingsFilterInput,
	ListPharmacyProductLotsFilterInput,
	ListPharmacyProductsFilterInput,
	ListPharmacyStockMovementsFilterInput,
} from "#/shared/schemas/pharmacy/pharmacy-inputs.schema";
import {
	dispenseInClinicVaccineInputSchema,
	listPharmacyDispensingsFilterSchema,
	listPharmacyProductLotsFilterSchema,
	listPharmacyProductsFilterSchema,
	listPharmacyStockMovementsFilterSchema,
} from "#/shared/schemas/pharmacy/pharmacy-inputs.schema";
import type {
	DispenseInClinicVaccineResultDto,
	PharmacyDispensingDto,
	PharmacyDispensingItemDto,
	PharmacyProductDto,
	PharmacyProductLotDto,
	PharmacyProductLotOptionDto,
	PharmacyProductWithStockDto,
	PharmacyStockMovementDto,
} from "#/shared/schemas/pharmacy/pharmacy-responses.schema";
import {
	dispenseInClinicVaccineResultSchema,
	pharmacyDispensingSchema,
	pharmacyProductLotOptionSchema,
	pharmacyProductLotSchema,
	pharmacyProductWithStockSchema,
	pharmacyStockMovementSchema,
} from "#/shared/schemas/pharmacy/pharmacy-responses.schema";
import {
	SEED_PHARMACY_DISPENSINGS,
	SEED_PHARMACY_PRODUCT_LOTS,
	SEED_PHARMACY_PRODUCTS,
	SEED_PHARMACY_STOCK_MOVEMENTS,
} from "./pharmacy.mock-seed";

interface PharmacyMockState {
	products: PharmacyProductDto[];
	productLots: PharmacyProductLotDto[];
	dispensings: PharmacyDispensingDto[];
	stockMovements: PharmacyStockMovementDto[];
	nextDispensingId: number;
	nextDispensingItemId: number;
	nextMovementId: number;
	nextSequenceNumber: number;
}

function cloneInitialState(): PharmacyMockState {
	return {
		products: SEED_PHARMACY_PRODUCTS.map((item) => ({ ...item })),
		productLots: SEED_PHARMACY_PRODUCT_LOTS.map((item) => ({ ...item })),
		dispensings: SEED_PHARMACY_DISPENSINGS.map((disp) => ({
			...disp,
			items: disp.items.map((line) => ({ ...line })),
		})),
		stockMovements: SEED_PHARMACY_STOCK_MOVEMENTS.map((mv) => ({ ...mv })),
		nextDispensingId: 9100,
		nextDispensingItemId: 9200,
		nextMovementId: 8100,
		nextSequenceNumber: 20,
	};
}

let state = cloneInitialState();

function roundStockQuantity(value: number): number {
	return Math.round(value * 1000) / 1000;
}

function evaluateLotAvailability(
	lot: PharmacyProductLotDto,
	asOfDate: string,
): { isUsable: boolean; unavailableReason: string | null } {
	if (lot.lotStatus === "QUARANTINED") {
		return {
			isUsable: false,
			unavailableReason: "กักกันห้ามใช้",
		};
	}
	if (
		lot.lotStatus === "EXPIRED" ||
		(lot.expiryDate !== null && lot.expiryDate < asOfDate)
	) {
		return {
			isUsable: false,
			unavailableReason: "หมดอายุแล้ว",
		};
	}
	if (lot.lotStatus === "DEPLETED" || lot.qtyOnHand <= 0) {
		return {
			isUsable: false,
			unavailableReason: "หมดสต็อก",
		};
	}
	return {
		isUsable: true,
		unavailableReason: null,
	};
}

function compareLotsByFefo(
	left: PharmacyProductLotDto,
	right: PharmacyProductLotDto,
): number {
	if (left.expiryDate !== right.expiryDate) {
		if (left.expiryDate === null) {
			return 1;
		}
		if (right.expiryDate === null) {
			return -1;
		}
		return left.expiryDate.localeCompare(right.expiryDate);
	}
	return left.receivedAt.localeCompare(right.receivedAt);
}

function buildProductWithStock(
	product: PharmacyProductDto,
	asOfDate: string,
): PharmacyProductWithStockDto {
	const matchingLots = state.productLots.filter(
		(lot) => lot.productId === product.productId,
	);
	const usableLots = matchingLots
		.filter((lot) => evaluateLotAvailability(lot, asOfDate).isUsable)
		.sort(compareLotsByFefo);

	const totalQtyOnHand = roundStockQuantity(
		matchingLots.reduce((sum, lot) => sum + lot.qtyOnHand, 0),
	);
	const usableQtyOnHand = roundStockQuantity(
		usableLots.reduce((sum, lot) => sum + lot.qtyOnHand, 0),
	);

	return pharmacyProductWithStockSchema.parse({
		...product,
		totalQtyOnHand,
		usableQtyOnHand,
		usableLotCount: usableLots.length,
		nearestExpiryDate: usableLots[0]?.expiryDate ?? null,
		isLowStock: usableQtyOnHand <= product.reorderPoint,
	});
}

function buildDispensingNumber(administeredDate: string, seq: number): string {
	const yearMonth = administeredDate.slice(0, 7).replace("-", "");
	const padded = String(seq).padStart(4, "0");
	return `DSP-${yearMonth}-VX${padded}`;
}

export function resetPharmacyMockStore(): void {
	state = cloneInitialState();
}

export function getPharmacyProductByIdSync(
	productId: number,
): PharmacyProductWithStockDto | null {
	const product = state.products.find((item) => item.productId === productId);
	if (!product) {
		return null;
	}
	return buildProductWithStock(product, getTodayBangkokIsoDate());
}

export function getPharmacyProductsSnapshotSync(
	filters?: ListPharmacyProductsFilterInput,
): PharmacyProductWithStockDto[] {
	const parsed = listPharmacyProductsFilterSchema.parse(filters ?? {});
	const asOfDate = getTodayBangkokIsoDate();
	const normalizedSearch = parsed.search?.trim().toLowerCase() ?? "";

	return state.products
		.filter((product) => {
			if (parsed.status && product.status !== parsed.status) {
				return false;
			}
			if (
				parsed.categories &&
				parsed.categories.length > 0 &&
				!parsed.categories.includes(product.productCategory)
			) {
				return false;
			}
			if (normalizedSearch.length > 0) {
				const haystack = [
					product.productName,
					product.genericName ?? "",
					product.productCode,
					product.manufacturerName ?? "",
				]
					.join(" ")
					.toLowerCase();
				if (!haystack.includes(normalizedSearch)) {
					return false;
				}
			}
			return true;
		})
		.map((product) => buildProductWithStock(product, asOfDate))
		.filter((product) =>
			parsed.includeOutOfStock === false ? product.usableQtyOnHand > 0 : true,
		)
		.sort((left, right) => {
			const categoryDiff = left.productCategory.localeCompare(
				right.productCategory,
			);
			if (categoryDiff !== 0) {
				return categoryDiff;
			}
			return left.productName.localeCompare(right.productName, "th");
		});
}

export async function listPharmacyProductsInStore(
	filters?: ListPharmacyProductsFilterInput,
): Promise<PharmacyProductWithStockDto[]> {
	return getPharmacyProductsSnapshotSync(filters);
}

export function getPharmacyProductLotsSnapshotSync(
	filters?: ListPharmacyProductLotsFilterInput,
): PharmacyProductLotOptionDto[] {
	const parsed = listPharmacyProductLotsFilterSchema.parse(filters ?? {});
	const asOfDate = parsed.asOfDate ?? getTodayBangkokIsoDate();
	const productsById = new Map(
		state.products.map((product) => [product.productId, product]),
	);

	const filtered = state.productLots.filter((lot) => {
		if (parsed.productId !== undefined && lot.productId !== parsed.productId) {
			return false;
		}
		if (parsed.includeUnavailable === false) {
			return evaluateLotAvailability(lot, asOfDate).isUsable;
		}
		return true;
	});

	const firstUsableByProduct = new Map<number, number>();
	for (const lot of [...filtered].sort(compareLotsByFefo)) {
		if (
			!firstUsableByProduct.has(lot.productId) &&
			evaluateLotAvailability(lot, asOfDate).isUsable
		) {
			firstUsableByProduct.set(lot.productId, lot.lotId);
		}
	}

	return [...filtered]
		.sort((left, right) => {
			if (left.productId !== right.productId) {
				return left.productId - right.productId;
			}
			const leftAvail = evaluateLotAvailability(left, asOfDate).isUsable;
			const rightAvail = evaluateLotAvailability(right, asOfDate).isUsable;
			if (leftAvail !== rightAvail) {
				return leftAvail ? -1 : 1;
			}
			return compareLotsByFefo(left, right);
		})
		.map((lot) => {
			const product = productsById.get(lot.productId);
			const availability = evaluateLotAvailability(lot, asOfDate);
			return pharmacyProductLotOptionSchema.parse({
				...lot,
				productName: product?.productName ?? `สินค้า #${lot.productId}`,
				baseUnit: product?.baseUnit ?? "หน่วย",
				isUsable: availability.isUsable,
				isFefoRecommended:
					firstUsableByProduct.get(lot.productId) === lot.lotId,
				unavailableReason: availability.unavailableReason,
			});
		});
}

export async function listPharmacyProductLotsInStore(
	filters?: ListPharmacyProductLotsFilterInput,
): Promise<PharmacyProductLotOptionDto[]> {
	return getPharmacyProductLotsSnapshotSync(filters);
}

export function getPharmacyDispensingsSnapshotSync(
	filters?: ListPharmacyDispensingsFilterInput,
): PharmacyDispensingDto[] {
	const parsed = listPharmacyDispensingsFilterSchema.parse(filters ?? {});
	return state.dispensings
		.filter((dispensing) => {
			if (
				parsed.encounterId !== undefined &&
				dispensing.encounterId !== parsed.encounterId
			) {
				return false;
			}
			if (parsed.petId !== undefined && dispensing.petId !== parsed.petId) {
				return false;
			}
			if (
				parsed.dispensingType !== undefined &&
				dispensing.dispensingType !== parsed.dispensingType
			) {
				return false;
			}
			return true;
		})
		.sort((left, right) => right.dispensedAt.localeCompare(left.dispensedAt))
		.map((item) => pharmacyDispensingSchema.parse(item));
}

export async function listPharmacyDispensingsInStore(
	filters?: ListPharmacyDispensingsFilterInput,
): Promise<PharmacyDispensingDto[]> {
	return getPharmacyDispensingsSnapshotSync(filters);
}

export function getPharmacyStockMovementsSnapshotSync(
	filters?: ListPharmacyStockMovementsFilterInput,
): PharmacyStockMovementDto[] {
	const parsed = listPharmacyStockMovementsFilterSchema.parse(filters ?? {});
	return state.stockMovements
		.filter((movement) => {
			if (
				parsed.productId !== undefined &&
				movement.productId !== parsed.productId
			) {
				return false;
			}
			if (parsed.lotId !== undefined && movement.lotId !== parsed.lotId) {
				return false;
			}
			if (
				parsed.movementType !== undefined &&
				movement.movementType !== parsed.movementType
			) {
				return false;
			}
			if (
				parsed.referenceTable !== undefined &&
				movement.referenceTable !== parsed.referenceTable
			) {
				return false;
			}
			if (
				parsed.referenceId !== undefined &&
				movement.referenceId !== parsed.referenceId
			) {
				return false;
			}
			return true;
		})
		.sort((left, right) => right.createdAt.localeCompare(left.createdAt))
		.map((item) => pharmacyStockMovementSchema.parse(item));
}

export async function listPharmacyStockMovementsInStore(
	filters?: ListPharmacyStockMovementsFilterInput,
): Promise<PharmacyStockMovementDto[]> {
	return getPharmacyStockMovementsSnapshotSync(filters);
}

export function validateInClinicVaccineDispenseInPharmacyStore(input: {
	productId: number;
	lotId: number;
	qtyDispensed: number;
	administeredDate: string;
}): {
	product: PharmacyProductDto;
	lot: PharmacyProductLotDto;
} {
	const product = state.products.find(
		(item) => item.productId === input.productId,
	);
	if (product?.status !== "ACTIVE") {
		throw new Error("ไม่พบรายการสินค้าจากคลังยาที่เปิดใช้งานอยู่");
	}

	const lot = state.productLots.find(
		(item) => item.lotId === input.lotId && item.productId === input.productId,
	);
	if (!lot) {
		throw new Error("ไม่พบล็อตสินค้าที่เลือกในคลังยา");
	}

	const availability = evaluateLotAvailability(lot, input.administeredDate);
	if (!availability.isUsable) {
		throw new Error(
			`ล็อต ${lot.lotNumber} ไม่พร้อมใช้งาน (${availability.unavailableReason ?? "ไม่สามารถจ่ายได้"})`,
		);
	}

	if (input.qtyDispensed <= 0 || input.qtyDispensed > lot.qtyOnHand) {
		throw new Error(
			`จำนวนที่เบิก (${input.qtyDispensed} ${product.baseUnit}) เกินยอดคงเหลือในล็อต ${lot.lotNumber} (คงเหลือ ${lot.qtyOnHand} ${product.baseUnit})`,
		);
	}

	return { product, lot };
}

export function dispenseInClinicVaccineInPharmacyStore(
	rawInput: DispenseInClinicVaccineInput,
): DispenseInClinicVaccineResultDto {
	const input = dispenseInClinicVaccineInputSchema.parse(rawInput);
	const { product, lot } = validateInClinicVaccineDispenseInPharmacyStore({
		productId: input.productId,
		lotId: input.lotId,
		qtyDispensed: input.qtyDispensed,
		administeredDate: input.administeredDate,
	});

	const balanceAfter = roundStockQuantity(lot.qtyOnHand - input.qtyDispensed);
	lot.qtyOnHand = balanceAfter;
	if (balanceAfter <= 0) {
		lot.lotStatus = "DEPLETED";
	}

	const nowIso = new Date().toISOString();
	const dispensingId = state.nextDispensingId++;
	const dispensingItemId = state.nextDispensingItemId++;
	const movementId = state.nextMovementId++;
	const dispensingNumber = buildDispensingNumber(
		input.administeredDate,
		state.nextSequenceNumber++,
	);

	const dispensingItem: PharmacyDispensingItemDto = {
		dispensingItemId,
		dispensingId,
		productId: product.productId,
		productNameSnapshot: product.productName,
		lotId: lot.lotId,
		lotNumberSnapshot: lot.lotNumber,
		expiryDateSnapshot: lot.expiryDate,
		manufacturerSnapshot: product.manufacturerName,
		prescriptionItemId: null,
		qtyDispensed: input.qtyDispensed,
		unitNameSnapshot: product.baseUnit,
		unitPriceSnapshot: 0,
		lineTotal: 0,
		isBillable: false,
		labelInstructions: null,
	};

	const dispensing: PharmacyDispensingDto = pharmacyDispensingSchema.parse({
		dispensingId,
		dispensingNumber,
		dispensingType: "IN_CLINIC_USE",
		dispensingStatus: "COMPLETED",
		prescriptionId: null,
		encounterId: input.encounterId,
		petId: input.petId,
		dispensedByName: input.dispensedByName,
		dispensedAt: nowIso,
		notes: `เบิกใช้ในห้องตรวจสำหรับ: ${input.preventiveItemName} (ไม่คิดเงินซ้ำจากคลัง)`,
		items: [dispensingItem],
	});

	const stockMovement: PharmacyStockMovementDto =
		pharmacyStockMovementSchema.parse({
			movementId,
			productId: product.productId,
			productNameSnapshot: product.productName,
			lotId: lot.lotId,
			lotNumberSnapshot: lot.lotNumber,
			movementType: "IN_CLINIC_USE",
			qtyDelta: -input.qtyDispensed,
			balanceAfter,
			referenceTable: "clinical.vaccination_records",
			referenceId: input.vaccinationRecordId,
			actorName: input.dispensedByName,
			createdAt: nowIso,
			notes: `ตัดสต็อกจากใบเบิกใช้ ${dispensingNumber}`,
		});

	state.dispensings = [dispensing, ...state.dispensings];
	state.stockMovements = [stockMovement, ...state.stockMovements];

	return dispenseInClinicVaccineResultSchema.parse({
		dispensing,
		dispensingItem,
		updatedLot: pharmacyProductLotSchema.parse(lot),
		stockMovement,
	});
}
