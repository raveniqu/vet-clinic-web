import {
	address,
	byPostalCode,
	districts,
	provinces,
	search,
	subdistricts,
} from "@geothai/core";
import type {
	GeoAddressSuggestionRecord,
	GeoDistrictItemRecord,
	GeoPostalLookupRecord,
	GeoProvinceRecord,
	GeoSubdistrictItemRecord,
	IGeoThaiRepository,
	ListGeoDistrictsParams,
	ListGeoSubdistrictsParams,
	SearchGeoAddressesParams,
} from "#/server/domain/core/interfaces/geo-thai.interface";

interface RawGeoDistrict {
	readonly code: string;
	readonly nameEn: string;
	readonly nameTh: string;
	readonly provinceCode: string;
}

interface RawGeoSubdistrict {
	readonly code: string;
	readonly nameEn: string;
	readonly nameTh: string;
	readonly districtCode: string;
	readonly provinceCode: string;
	readonly postalCode: string;
}

const ALL_PROVINCES: GeoProvinceRecord[] = provinces()
	.map((p) => ({
		code: p.code,
		nameEn: p.name_en,
		nameTh: p.name_th,
	}))
	.sort((a, b) => a.nameTh.localeCompare(b.nameTh, "th"));

const PROVINCE_BY_LOOKUP_KEY = new Map<string, GeoProvinceRecord>();
for (const prov of ALL_PROVINCES) {
	PROVINCE_BY_LOOKUP_KEY.set(prov.nameEn.toLowerCase(), prov);
	PROVINCE_BY_LOOKUP_KEY.set(prov.nameTh, prov);
}

const districtsByProvinceCodeCache = new Map<string, RawGeoDistrict[]>();
const subdistrictsByDistrictCodeCache = new Map<string, RawGeoSubdistrict[]>();
let cachedAllDistrictsWithProvince: GeoDistrictItemRecord[] | null = null;

function getDistrictsByProvinceCode(provinceCode: string): RawGeoDistrict[] {
	const cached = districtsByProvinceCodeCache.get(provinceCode);
	if (cached) return cached;

	const computed = districts(provinceCode)
		.map((d) => ({
			code: d.code,
			nameEn: d.name_en,
			nameTh: d.name_th,
			provinceCode: d.province_code,
		}))
		.sort((a, b) => a.nameTh.localeCompare(b.nameTh, "th"));

	districtsByProvinceCodeCache.set(provinceCode, computed);
	return computed;
}

function getDistrictsForProvinceName(provinceName: string): RawGeoDistrict[] {
	if (!provinceName) return [];
	const prov =
		PROVINCE_BY_LOOKUP_KEY.get(provinceName.toLowerCase()) ??
		PROVINCE_BY_LOOKUP_KEY.get(provinceName);
	if (!prov) return [];
	return getDistrictsByProvinceCode(prov.code);
}

function getAllDistrictsWithProvince(): GeoDistrictItemRecord[] {
	if (cachedAllDistrictsWithProvince) {
		return cachedAllDistrictsWithProvince;
	}

	const list: GeoDistrictItemRecord[] = [];
	for (const p of ALL_PROVINCES) {
		for (const d of getDistrictsByProvinceCode(p.code)) {
			list.push({
				id: d.code,
				nameEn: d.nameEn,
				nameTh: d.nameTh,
				provinceNameEn: p.nameEn,
				provinceNameTh: p.nameTh,
				displayText: `${d.nameTh} (${p.nameTh})`,
			});
		}
	}

	cachedAllDistrictsWithProvince = list;
	return list;
}

function getSubdistrictsForDistrictName(
	provinceName: string,
	districtName: string,
): RawGeoSubdistrict[] {
	if (!provinceName || !districtName) return [];
	const distList = getDistrictsForProvinceName(provinceName);
	const targetLower = districtName.toLowerCase();
	const dist = distList.find(
		(d) => d.nameEn.toLowerCase() === targetLower || d.nameTh === districtName,
	);
	if (!dist) return [];

	const cached = subdistrictsByDistrictCodeCache.get(dist.code);
	if (cached) return cached;

	const computed = subdistricts(dist.code)
		.map((s) => ({
			code: s.code,
			nameEn: s.name_en,
			nameTh: s.name_th,
			districtCode: s.district_code,
			provinceCode: s.province_code,
			postalCode: s.postal_codes[0] ?? "",
		}))
		.sort((a, b) => a.nameTh.localeCompare(b.nameTh, "th"));

	subdistrictsByDistrictCodeCache.set(dist.code, computed);
	return computed;
}

function buildSuggestionFromAddress(
	subdistrictCode: string,
	fallbackPostalCode = "",
): GeoAddressSuggestionRecord | null {
	const fullAddr = address(subdistrictCode);
	if (!fullAddr) return null;

	const subName = fullAddr.subdistrict.name_th || fullAddr.subdistrict.name_en;
	const distName = fullAddr.district.name_th || fullAddr.district.name_en;
	const provName = fullAddr.province.name_th || fullAddr.province.name_en;
	const postal = fullAddr.subdistrict.postal_codes[0] ?? fallbackPostalCode;

	return {
		id: `${fullAddr.subdistrict.code}-${postal}`,
		subdistrict: subName,
		district: distName,
		province: provName,
		postalCode: postal,
		displayText: `${subName} › ${distName} › ${provName} (${postal})`,
	};
}

export class GeoThaiCoreRepository implements IGeoThaiRepository {
	listProvinces(): GeoProvinceRecord[] {
		return ALL_PROVINCES;
	}

	listDistricts(params: ListGeoDistrictsParams): GeoDistrictItemRecord[] {
		const provinceName = params.provinceName?.trim() ?? "";
		const trimmedSearch = params.searchQuery?.trim().toLowerCase() ?? "";

		if (provinceName) {
			const scoped = getDistrictsForProvinceName(provinceName).map((d) => ({
				id: d.code,
				nameEn: d.nameEn,
				nameTh: d.nameTh,
				provinceNameEn: "",
				provinceNameTh: provinceName,
				displayText: d.nameTh || d.nameEn,
			}));

			if (!trimmedSearch) {
				return scoped;
			}

			return scoped.filter(
				(d) =>
					d.nameTh.includes(trimmedSearch) ||
					d.nameEn.toLowerCase().includes(trimmedSearch),
			);
		}

		const allDistricts = getAllDistrictsWithProvince();
		if (!trimmedSearch) {
			return allDistricts.slice(0, 50);
		}

		return allDistricts
			.filter(
				(d) =>
					d.nameTh.includes(trimmedSearch) ||
					d.nameEn.toLowerCase().includes(trimmedSearch) ||
					d.provinceNameTh.includes(trimmedSearch) ||
					d.provinceNameEn.toLowerCase().includes(trimmedSearch),
			)
			.slice(0, 30);
	}

	listSubdistricts(
		params: ListGeoSubdistrictsParams,
	): GeoSubdistrictItemRecord[] {
		const provinceName = params.provinceName.trim();
		const districtName = params.districtName.trim();
		const trimmedSearch = params.searchQuery?.trim().toLowerCase() ?? "";

		if (provinceName && districtName) {
			const scoped = getSubdistrictsForDistrictName(
				provinceName,
				districtName,
			).map((s) => ({
				id: `${s.code}-${s.postalCode}`,
				nameEn: s.nameEn,
				nameTh: s.nameTh,
				districtNameEn: "",
				districtNameTh: districtName,
				provinceNameEn: "",
				provinceNameTh: provinceName,
				postalCode: s.postalCode,
				displayText: s.nameTh || s.nameEn,
			}));

			if (!trimmedSearch) {
				return scoped;
			}

			return scoped.filter(
				(s) =>
					s.nameTh.includes(trimmedSearch) ||
					s.nameEn.toLowerCase().includes(trimmedSearch),
			);
		}

		if (trimmedSearch.length < 2) {
			return [];
		}

		const searchResults = search(trimmedSearch, { limit: 10 });
		const items: GeoSubdistrictItemRecord[] = [];

		for (const res of searchResults) {
			if (res.level !== "subdistrict") continue;
			const fullAddr = address(res.area.code);
			if (!fullAddr) continue;

			const subNameEn =
				fullAddr.subdistrict.name_en || fullAddr.subdistrict.name_th;
			const subNameTh =
				fullAddr.subdistrict.name_th || fullAddr.subdistrict.name_en;
			const distNameEn = fullAddr.district.name_en || fullAddr.district.name_th;
			const distNameTh = fullAddr.district.name_th || fullAddr.district.name_en;
			const provNameEn = fullAddr.province.name_en || fullAddr.province.name_th;
			const provNameTh = fullAddr.province.name_th || fullAddr.province.name_en;
			const postal = fullAddr.subdistrict.postal_codes[0] ?? "";

			items.push({
				id: `${fullAddr.subdistrict.code}-${postal}`,
				nameEn: subNameEn,
				nameTh: subNameTh,
				districtNameEn: distNameEn,
				districtNameTh: distNameTh,
				provinceNameEn: provNameEn,
				provinceNameTh: provNameTh,
				postalCode: postal,
				displayText: `${subNameTh} (${distNameTh}, ${provNameTh})`,
			});
		}

		return items;
	}

	searchAddresses(
		params: SearchGeoAddressesParams,
	): GeoAddressSuggestionRecord[] {
		const trimmed = params.query.trim();
		if (trimmed.length < 2) return [];

		const results: GeoAddressSuggestionRecord[] = [];
		const limit = params.limit;

		if (/^\d{3,5}$/.test(trimmed)) {
			const matchedSubdistricts = byPostalCode(trimmed);
			for (const s of matchedSubdistricts) {
				const suggestion = buildSuggestionFromAddress(s.code, trimmed);
				if (!suggestion) continue;
				results.push(suggestion);
				if (results.length >= limit) break;
			}
			return results;
		}

		const searchResults = search(trimmed, { limit });
		for (const res of searchResults) {
			if (res.level === "subdistrict") {
				const suggestion = buildSuggestionFromAddress(res.area.code);
				if (suggestion) {
					results.push(suggestion);
				}
			} else if (res.level === "district") {
				const suggestion = buildSuggestionFromAddress(`${res.area.code}01`);
				if (suggestion) {
					results.push(suggestion);
				}
			}

			if (results.length >= limit) break;
		}

		return results;
	}

	lookupByPostalCode(postalCode: string): GeoPostalLookupRecord {
		const cleanDigits = postalCode.replace(/\D/g, "").slice(0, 5);
		if (cleanDigits.length !== 5) {
			return {
				postalCode: cleanDigits,
				province: null,
				district: null,
			};
		}

		const matches = byPostalCode(cleanDigits);
		if (matches.length === 0) {
			return {
				postalCode: cleanDigits,
				province: null,
				district: null,
			};
		}

		const sampleAddr = address(matches[0].code);
		if (!sampleAddr) {
			return {
				postalCode: cleanDigits,
				province: null,
				district: null,
			};
		}

		const provName =
			sampleAddr.province.name_th || sampleAddr.province.name_en || null;
		const distName =
			sampleAddr.district.name_th || sampleAddr.district.name_en || null;

		const uniqueDistricts = new Set<string>();
		for (const match of matches) {
			const found = address(match.code);
			if (found) {
				uniqueDistricts.add(found.district.name_th || found.district.name_en);
			}
		}

		return {
			postalCode: cleanDigits,
			province: provName,
			district: uniqueDistricts.size === 1 ? distName : null,
		};
	}
}
