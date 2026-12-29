import {
	inferApplicableSpeciesGroups,
	inferServiceVisitIntentHint,
	isFrequentSmallClinicService,
} from "#/client/features/appointments/helpers/appointment/appointment-service-classification.helper";
import { getAppointmentTypeLabel } from "#/client/shared/helpers/reception-display.helper";
import type { AppointmentTypeDto } from "#/shared/schemas/appointments/appointment-enums.schema";
import { appointmentTypeSchema } from "#/shared/schemas/appointments/appointment-enums.schema";
import type {
	CoreSpeciesGroupDto,
	StandardServiceCategoryCodeDto,
} from "#/shared/schemas/core/core-enums.schema";
import type {
	ServiceCatalogItemDto,
	ServiceCategoryDto,
} from "#/shared/schemas/core/core-responses.schema";

export const ALL_APPOINTMENT_TYPE_CHOICES: readonly AppointmentTypeDto[] =
	appointmentTypeSchema.options;

export const FREQUENT_APPOINTMENT_TYPES: readonly AppointmentTypeDto[] = [
	"CONSULTATION",
	"VACCINATION",
	"HEALTH_CHECK",
	"FOLLOW_UP",
	"MEDICAL_TREATMENT",
];

export const OTHER_APPOINTMENT_TYPES: readonly AppointmentTypeDto[] =
	ALL_APPOINTMENT_TYPE_CHOICES.filter(
		(type) => !FREQUENT_APPOINTMENT_TYPES.includes(type),
	);

export const CLINICAL_TYPE_PRECEDENCE: readonly AppointmentTypeDto[] = [
	"SURGERY",
	"DENTAL",
	"DIAGNOSTIC",
	"LABORATORY",
	"MEDICAL_TREATMENT",
	"WOUND_CARE",
	"VACCINATION",
	"PREVENTIVE_CARE",
	"HEALTH_CHECK",
	"FOLLOW_UP",
	"CONSULTATION",
	"OTHER",
];

const STANDARD_CATEGORY_TO_APPOINTMENT_TYPE: Readonly<
	Record<StandardServiceCategoryCodeDto, AppointmentTypeDto>
> = {
	CONSULTATION: "CONSULTATION",
	HEALTH_CHECK: "HEALTH_CHECK",
	VACCINATION: "VACCINATION",
	MEDICAL_TREATMENT: "MEDICAL_TREATMENT",
	SURGERY: "SURGERY",
	DENTAL: "DENTAL",
	LABORATORY: "LABORATORY",
	DIAGNOSTIC_IMAGING: "DIAGNOSTIC",
	PREVENTIVE_CARE: "PREVENTIVE_CARE",
	WOUND_CARE: "WOUND_CARE",
	OTHER_SERVICES: "OTHER",
};

const APPOINTMENT_TYPE_TO_PARENT_CATEGORY_CODE: Readonly<
	Record<AppointmentTypeDto, StandardServiceCategoryCodeDto>
> = {
	CONSULTATION: "CONSULTATION",
	HEALTH_CHECK: "HEALTH_CHECK",
	VACCINATION: "VACCINATION",
	FOLLOW_UP: "CONSULTATION",
	MEDICAL_TREATMENT: "MEDICAL_TREATMENT",
	SURGERY: "SURGERY",
	DENTAL: "DENTAL",
	LABORATORY: "LABORATORY",
	DIAGNOSTIC: "DIAGNOSTIC_IMAGING",
	PREVENTIVE_CARE: "PREVENTIVE_CARE",
	WOUND_CARE: "WOUND_CARE",
	OTHER: "OTHER_SERVICES",
};

const APPOINTMENT_TYPE_COMPANION_CATEGORIES: Readonly<
	Record<AppointmentTypeDto, readonly StandardServiceCategoryCodeDto[]>
> = {
	CONSULTATION: ["LABORATORY", "DIAGNOSTIC_IMAGING"],
	HEALTH_CHECK: ["LABORATORY", "VACCINATION", "PREVENTIVE_CARE"],
	VACCINATION: ["PREVENTIVE_CARE", "HEALTH_CHECK", "CONSULTATION"],
	FOLLOW_UP: ["CONSULTATION", "LABORATORY", "WOUND_CARE"],
	MEDICAL_TREATMENT: ["WOUND_CARE", "CONSULTATION", "LABORATORY"],
	SURGERY: ["LABORATORY", "CONSULTATION", "DIAGNOSTIC_IMAGING"],
	DENTAL: ["LABORATORY", "CONSULTATION", "DIAGNOSTIC_IMAGING"],
	LABORATORY: ["CONSULTATION", "DIAGNOSTIC_IMAGING"],
	DIAGNOSTIC: ["CONSULTATION", "LABORATORY"],
	PREVENTIVE_CARE: ["VACCINATION", "HEALTH_CHECK"],
	WOUND_CARE: ["MEDICAL_TREATMENT", "CONSULTATION"],
	OTHER: ["CONSULTATION"],
};

export interface FastPathServiceOption {
	readonly service: ServiceCatalogItemDto;
	readonly categoryName: string;
	readonly matchRole: "PRIMARY" | "COMPANION";
}

export interface ServiceConsistencyEvaluation {
	readonly typeMismatch: {
		readonly currentType: AppointmentTypeDto;
		readonly currentTypeLabel: string;
		readonly suggestedType: AppointmentTypeDto;
		readonly suggestedTypeLabel: string;
		readonly reason: string;
	} | null;
	readonly crossProcedureNotice: {
		readonly currentType: AppointmentTypeDto;
		readonly alternateType: AppointmentTypeDto;
		readonly alternateTypeLabel: string;
		readonly message: string;
	} | null;
	readonly speciesMismatches: readonly ServiceCatalogItemDto[];
}

export interface ServicesDurationSummary {
	readonly baseDurationMinutes: number;
	readonly totalBufferMinutes: number;
	readonly totalDurationMinutes: number;
}

export function buildCategoriesByIdMap(
	categories: readonly ServiceCategoryDto[],
): ReadonlyMap<number, ServiceCategoryDto> {
	return new Map(categories.map((cat) => [cat.serviceCategoryId, cat]));
}

export function resolveRootCategoryCode(
	category: ServiceCategoryDto | undefined,
	categoriesById: ReadonlyMap<number, ServiceCategoryDto>,
): string {
	let current = category;
	const visited = new Set<number>();

	while (current) {
		if (
			current.categoryCode !== null &&
			current.categoryCode in STANDARD_CATEGORY_TO_APPOINTMENT_TYPE
		) {
			return current.categoryCode;
		}
		if (current.parentCategoryId === null) {
			return current.categoryCode ?? "OTHER_SERVICES";
		}
		if (visited.has(current.serviceCategoryId)) {
			break;
		}
		visited.add(current.serviceCategoryId);
		current = categoriesById.get(current.parentCategoryId);
	}

	return current?.categoryCode ?? "OTHER_SERVICES";
}

export function resolveAppointmentTypeForCategory(
	category: ServiceCategoryDto | undefined,
	categoriesById: ReadonlyMap<number, ServiceCategoryDto>,
): AppointmentTypeDto {
	const rootCode = resolveRootCategoryCode(category, categoriesById);
	if (rootCode in STANDARD_CATEGORY_TO_APPOINTMENT_TYPE) {
		return STANDARD_CATEGORY_TO_APPOINTMENT_TYPE[
			rootCode as StandardServiceCategoryCodeDto
		];
	}
	return "OTHER";
}

export function resolveAppointmentTypeForService(
	service: ServiceCatalogItemDto,
	categoriesById: ReadonlyMap<number, ServiceCategoryDto>,
): AppointmentTypeDto {
	const category = categoriesById.get(service.serviceCategoryId);
	const visitHint = inferServiceVisitIntentHint(service);
	if (visitHint === "FOLLOW_UP") return "FOLLOW_UP";
	if (
		visitHint === "TREATMENT" &&
		resolveRootCategoryCode(category, categoriesById) === "WOUND_CARE"
	) {
		return "MEDICAL_TREATMENT";
	}
	return resolveAppointmentTypeForCategory(category, categoriesById);
}

export function getParentCategoryIdForAppointmentType(
	appointmentType: AppointmentTypeDto,
	categories: readonly ServiceCategoryDto[],
): number {
	const targetCode = APPOINTMENT_TYPE_TO_PARENT_CATEGORY_CODE[appointmentType];
	const matched = categories.find(
		(cat) => cat.categoryCode === targetCode && cat.isActive,
	);
	return matched?.serviceCategoryId ?? categories[0]?.serviceCategoryId ?? 1;
}

export function isServiceApplicableToSpecies(
	service: ServiceCatalogItemDto,
	petSpeciesGroup: CoreSpeciesGroupDto | null | undefined,
): boolean {
	const speciesFilter = inferApplicableSpeciesGroups(service);
	if (!petSpeciesGroup || !speciesFilter || speciesFilter.length === 0) {
		return true;
	}
	return speciesFilter.includes(petSpeciesGroup);
}

export function getFastPathServices(params: {
	appointmentType: AppointmentTypeDto;
	petSpeciesGroup: CoreSpeciesGroupDto | null | undefined;
	serviceCatalogs: readonly ServiceCatalogItemDto[];
	categories: readonly ServiceCategoryDto[];
	excludeServiceIds?: ReadonlySet<number>;
	selectedCategoryId?: number | "ALL";
	limit?: number;
}): readonly FastPathServiceOption[] {
	const {
		appointmentType,
		petSpeciesGroup,
		serviceCatalogs,
		categories,
		excludeServiceIds,
		selectedCategoryId = "ALL",
		limit = 5,
	} = params;
	const categoriesById = buildCategoriesByIdMap(categories);
	const companionCodes = new Set<string>(
		APPOINTMENT_TYPE_COMPANION_CATEGORIES[appointmentType] ?? [],
	);

	const activeCatalogs = serviceCatalogs.filter(
		(srv) => srv.status === "ACTIVE",
	);

	const primaryCandidates: FastPathServiceOption[] = [];
	const companionCandidates: FastPathServiceOption[] = [];

	for (const srv of activeCatalogs) {
		if (excludeServiceIds?.has(srv.serviceCatalogId)) continue;
		if (!isServiceApplicableToSpecies(srv, petSpeciesGroup)) continue;

		const category = categoriesById.get(srv.serviceCategoryId);
		const rootCode = resolveRootCategoryCode(category, categoriesById);
		const srvAppointmentType = resolveAppointmentTypeForService(
			srv,
			categoriesById,
		);
		const categoryName = category?.categoryName ?? "บริการอื่น ๆ";

		if (srvAppointmentType === appointmentType) {
			if (
				selectedCategoryId === "ALL" ||
				srv.serviceCategoryId === selectedCategoryId
			) {
				primaryCandidates.push({
					service: srv,
					categoryName,
					matchRole: "PRIMARY",
				});
			}
		} else if (companionCodes.has(rootCode)) {
			companionCandidates.push({
				service: srv,
				categoryName,
				matchRole: "COMPANION",
			});
		}
	}

	const sortByRelevance = (
		a: FastPathServiceOption,
		b: FastPathServiceOption,
	): number => {
		const aSpecific = inferApplicableSpeciesGroups(a.service)?.length ? 1 : 0;
		const bSpecific = inferApplicableSpeciesGroups(b.service)?.length ? 1 : 0;
		if (petSpeciesGroup && aSpecific !== bSpecific) {
			return bSpecific - aSpecific;
		}
		const aFreq = isFrequentSmallClinicService(a.service) ? 1 : 0;
		const bFreq = isFrequentSmallClinicService(b.service) ? 1 : 0;
		if (aFreq !== bFreq) return bFreq - aFreq;
		return a.service.serviceCatalogId - b.service.serviceCatalogId;
	};

	primaryCandidates.sort(sortByRelevance);
	companionCandidates.sort(sortByRelevance);

	const combined = [...primaryCandidates];
	for (const companion of companionCandidates) {
		if (combined.length >= limit) break;
		combined.push(companion);
	}

	return combined.slice(0, limit);
}

export function calculateServicesDurationSummary(
	selectedServices: readonly Pick<
		ServiceCatalogItemDto,
		| "serviceCatalogId"
		| "defaultDurationMinutes"
		| "preBufferMinutes"
		| "postBufferMinutes"
	>[],
	serviceOverrides?: Readonly<
		Record<string, { readonly durationMinutes?: number } | undefined>
	>,
): ServicesDurationSummary {
	if (selectedServices.length === 0) {
		return {
			baseDurationMinutes: 0,
			totalBufferMinutes: 0,
			totalDurationMinutes: 30,
		};
	}

	let baseDurationMinutes = 0;
	let totalBufferMinutes = 0;

	for (const srv of selectedServices) {
		const override =
			serviceOverrides?.[String(srv.serviceCatalogId)]?.durationMinutes;
		baseDurationMinutes +=
			override !== undefined && override > 0
				? override
				: srv.defaultDurationMinutes;
		totalBufferMinutes += srv.preBufferMinutes + srv.postBufferMinutes;
	}

	const rawTotal = baseDurationMinutes + totalBufferMinutes;
	const totalDurationMinutes = Math.min(240, Math.max(15, rawTotal));

	return {
		baseDurationMinutes,
		totalBufferMinutes,
		totalDurationMinutes,
	};
}

export function evaluateServiceConsistency(params: {
	appointmentType: AppointmentTypeDto;
	selectedServices: readonly ServiceCatalogItemDto[];
	petSpeciesGroup: CoreSpeciesGroupDto | null | undefined;
	categories: readonly ServiceCategoryDto[];
}): ServiceConsistencyEvaluation {
	const { appointmentType, selectedServices, petSpeciesGroup, categories } =
		params;

	if (selectedServices.length === 0) {
		return {
			typeMismatch: null,
			crossProcedureNotice: null,
			speciesMismatches: [],
		};
	}

	const categoriesById = buildCategoriesByIdMap(categories);
	const resolvedTypes = selectedServices.map((srv) =>
		resolveAppointmentTypeForService(srv, categoriesById),
	);
	const resolvedTypeSet = new Set(resolvedTypes);

	const highestPriorityType =
		CLINICAL_TYPE_PRECEDENCE.find((type) => resolvedTypeSet.has(type)) ??
		appointmentType;

	const isCompatibleFollowUp =
		appointmentType === "FOLLOW_UP" &&
		resolvedTypes.every(
			(type) =>
				type === "FOLLOW_UP" ||
				type === "CONSULTATION" ||
				type === "DIAGNOSTIC" ||
				type === "LABORATORY" ||
				type === "MEDICAL_TREATMENT" ||
				type === "WOUND_CARE",
		);

	const isCompatiblePrimary =
		resolvedTypeSet.has(appointmentType) || isCompatibleFollowUp;

	let typeMismatch: ServiceConsistencyEvaluation["typeMismatch"] = null;
	if (!isCompatiblePrimary && highestPriorityType !== appointmentType) {
		const currentLabel = getAppointmentTypeLabel(appointmentType);
		const suggestedLabel = getAppointmentTypeLabel(highestPriorityType);
		typeMismatch = {
			currentType: appointmentType,
			currentTypeLabel: currentLabel,
			suggestedType: highestPriorityType,
			suggestedTypeLabel: suggestedLabel,
			reason: `บริการที่เลือกอยู่ในกลุ่ม "${suggestedLabel}" ขณะที่ประเภทการนัดยังตั้งเป็น "${currentLabel}"`,
		};
	}

	let crossProcedureNotice: ServiceConsistencyEvaluation["crossProcedureNotice"] =
		null;
	if (
		isCompatiblePrimary &&
		appointmentType !== "SURGERY" &&
		resolvedTypeSet.has("SURGERY")
	) {
		const surgeryLabel = getAppointmentTypeLabel("SURGERY");
		const currentLabel = getAppointmentTypeLabel(appointmentType);
		crossProcedureNotice = {
			currentType: appointmentType,
			alternateType: "SURGERY",
			alternateTypeLabel: surgeryLabel,
			message: `มีการเพิ่มบริการในกลุ่ม "${surgeryLabel}" ร่วมกับนัด "${currentLabel}" (สามารถสลับประเภทหลักเป็น "${surgeryLabel}" เพื่อให้ทีมเตรียมห้องผ่าตัดและสีบนปฏิทินได้ชัดเจน)`,
		};
	} else if (
		isCompatiblePrimary &&
		appointmentType === "CONSULTATION" &&
		resolvedTypeSet.has("DENTAL")
	) {
		const dentalLabel = getAppointmentTypeLabel("DENTAL");
		crossProcedureNotice = {
			currentType: appointmentType,
			alternateType: "DENTAL",
			alternateTypeLabel: dentalLabel,
			message: `มีการเพิ่มบริการในกลุ่ม "${dentalLabel}" ร่วมด้วย สามารถสลับประเภทหลักเป็น "${dentalLabel}" ได้`,
		};
	}

	const speciesMismatches = petSpeciesGroup
		? selectedServices.filter(
				(srv) => !isServiceApplicableToSpecies(srv, petSpeciesGroup),
			)
		: [];

	return {
		typeMismatch,
		crossProcedureNotice,
		speciesMismatches,
	};
}
