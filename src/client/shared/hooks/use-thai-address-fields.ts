import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { ChangeEvent } from "react";
import { useCallback, useMemo, useRef, useState } from "react";
import { listGeoDistrictsQuery } from "#/client/caches/core/queries/list-geo-districts.query";
import { listGeoProvincesQuery } from "#/client/caches/core/queries/list-geo-provinces.query";
import { listGeoSubdistrictsQuery } from "#/client/caches/core/queries/list-geo-subdistricts.query";
import { lookupGeoPostalCodeQuery } from "#/client/caches/core/queries/lookup-geo-postal-code.query";
import type {
	GeoDistrictItemDto,
	GeoSubdistrictItemDto,
} from "#/shared/schemas/core/core-responses.schema";
import { useDebouncedValue } from "./use-debounced-value";
import type { GeoAddressSuggestion } from "./use-geo-thai";
import { useGeoThai } from "./use-geo-thai";

export interface ThaiAddressFieldValues {
	addressLine: string;
	subdistrict: string;
	district: string;
	province: string;
	postalCode: string;
}

export type ThaiAddressFieldErrors = Partial<
	Record<keyof ThaiAddressFieldValues, string>
>;

export type ThaiSubdistrictItem = GeoSubdistrictItemDto;

export type ThaiDistrictItem = GeoDistrictItemDto;

export interface UseThaiAddressFieldsOptions {
	values: ThaiAddressFieldValues;
	errors: ThaiAddressFieldErrors;
	onChangeField: <TKey extends keyof ThaiAddressFieldValues>(
		field: TKey,
		value: ThaiAddressFieldValues[TKey],
	) => void;
	onPatchFields: (patch: Partial<ThaiAddressFieldValues>) => void;
}

export interface UseThaiAddressFieldsReturn {
	values: ThaiAddressFieldValues;
	errors: ThaiAddressFieldErrors;
	query: string;
	setQuery: (value: string) => void;
	suggestions: GeoAddressSuggestion[];
	provinceOptions: string[];
	districtItems: ThaiDistrictItem[];
	subdistrictItems: ThaiSubdistrictItem[];
	selectedDistrictItem: ThaiDistrictItem | null;
	selectedSubdistrictItem: ThaiSubdistrictItem | null;
	setProvinceSearchInput: (value: string) => void;
	setDistrictSearchInput: (value: string) => void;
	setSubdistrictSearchInput: (value: string) => void;
	handleSuggestionSelect: (item: GeoAddressSuggestion | null) => void;
	handleAddressLineChange: (event: ChangeEvent<HTMLInputElement>) => void;
	handleProvinceChange: (newProvince: string | null) => void;
	handleDistrictSelect: (item: ThaiDistrictItem | null) => void;
	handleSubdistrictSelect: (item: ThaiSubdistrictItem | null) => void;
	handlePostalCodeChange: (event: ChangeEvent<HTMLInputElement>) => void;
}

export function useThaiAddressFields({
	values,
	errors,
	onChangeField,
	onPatchFields,
}: UseThaiAddressFieldsOptions): UseThaiAddressFieldsReturn {
	const queryClient = useQueryClient();
	const { query, setQuery, suggestions } = useGeoThai();

	const [provinceSearchInput, setProvinceSearchInput] = useState("");
	const [districtSearchInput, setDistrictSearchInput] = useState("");
	const [subdistrictSearchInput, setSubdistrictSearchInput] = useState("");

	const latestPostalValueRef = useRef(values.postalCode);
	latestPostalValueRef.current = values.postalCode;

	const debouncedDistrictSearch = useDebouncedValue(
		districtSearchInput.trim(),
		200,
	);
	const debouncedSubdistrictSearch = useDebouncedValue(
		subdistrictSearchInput.trim(),
		200,
	);

	const { data: allProvinces = [] } = useQuery(listGeoProvincesQuery());

	const hasProvince = Boolean(values.province);
	const hasDistrict = Boolean(values.district);

	const { data: scopedDistricts = [] } = useQuery({
		...listGeoDistrictsQuery({ provinceName: values.province }),
		enabled: hasProvince,
	});

	const { data: unscopedDistricts = [] } = useQuery({
		...listGeoDistrictsQuery({
			searchQuery: debouncedDistrictSearch || undefined,
		}),
		enabled: !hasProvince,
	});

	const { data: scopedSubdistricts = [] } = useQuery({
		...listGeoSubdistrictsQuery({
			provinceName: values.province,
			districtName: values.district,
		}),
		enabled: hasProvince && hasDistrict,
	});

	const canSearchUnscopedSubdistricts =
		(!hasProvince || !hasDistrict) && debouncedSubdistrictSearch.length >= 2;

	const { data: unscopedSubdistricts = [] } = useQuery({
		...listGeoSubdistrictsQuery({
			provinceName: "",
			districtName: "",
			searchQuery: canSearchUnscopedSubdistricts
				? debouncedSubdistrictSearch
				: undefined,
		}),
		enabled: canSearchUnscopedSubdistricts,
	});

	const provinceOptions = useMemo(() => {
		const trimmed = provinceSearchInput.trim().toLowerCase();
		if (!trimmed) {
			return allProvinces.map((p) => p.nameTh);
		}
		return allProvinces
			.filter(
				(p) =>
					p.nameTh.includes(trimmed) ||
					p.nameEn.toLowerCase().includes(trimmed),
			)
			.map((p) => p.nameTh);
	}, [allProvinces, provinceSearchInput]);

	const districtItems = useMemo<ThaiDistrictItem[]>(() => {
		if (!values.province) {
			return unscopedDistricts;
		}
		const trimmed = districtSearchInput.trim().toLowerCase();
		if (!trimmed) {
			return scopedDistricts;
		}
		return scopedDistricts.filter(
			(d) =>
				d.nameTh.includes(trimmed) || d.nameEn.toLowerCase().includes(trimmed),
		);
	}, [
		districtSearchInput,
		scopedDistricts,
		unscopedDistricts,
		values.province,
	]);

	const subdistrictItems = useMemo<ThaiSubdistrictItem[]>(() => {
		if (hasProvince && hasDistrict) {
			const trimmed = subdistrictSearchInput.trim().toLowerCase();
			if (!trimmed) {
				return scopedSubdistricts;
			}
			return scopedSubdistricts.filter(
				(s) =>
					s.nameTh.includes(trimmed) ||
					s.nameEn.toLowerCase().includes(trimmed),
			);
		}
		if (subdistrictSearchInput.trim().length < 2) {
			return [];
		}
		return unscopedSubdistricts;
	}, [
		hasDistrict,
		hasProvince,
		scopedSubdistricts,
		subdistrictSearchInput,
		unscopedSubdistricts,
	]);

	const selectedDistrictItem = useMemo<ThaiDistrictItem | null>(() => {
		if (!values.district) return null;
		const targetLower = values.district.toLowerCase();
		return (
			districtItems.find(
				(item) =>
					item.nameTh === values.district ||
					item.nameEn.toLowerCase() === targetLower,
			) ?? {
				id: values.district,
				nameEn: values.district,
				nameTh: values.district,
				provinceNameEn: values.province,
				provinceNameTh: values.province,
				displayText: values.district,
			}
		);
	}, [districtItems, values.district, values.province]);

	const selectedSubdistrictItem = useMemo<ThaiSubdistrictItem | null>(() => {
		if (!values.subdistrict) return null;
		const targetLower = values.subdistrict.toLowerCase();
		return (
			subdistrictItems.find(
				(item) =>
					item.nameTh === values.subdistrict ||
					item.nameEn.toLowerCase() === targetLower,
			) ?? {
				id: values.subdistrict,
				nameEn: values.subdistrict,
				nameTh: values.subdistrict,
				districtNameEn: values.district,
				districtNameTh: values.district,
				provinceNameEn: values.province,
				provinceNameTh: values.province,
				postalCode: values.postalCode,
				displayText: values.subdistrict,
			}
		);
	}, [
		subdistrictItems,
		values.subdistrict,
		values.district,
		values.province,
		values.postalCode,
	]);

	const handleSuggestionSelect = useCallback(
		(item: GeoAddressSuggestion | null) => {
			if (!item) return;
			latestPostalValueRef.current = item.postalCode;
			onPatchFields({
				subdistrict: item.subdistrict,
				district: item.district,
				province: item.province,
				postalCode: item.postalCode,
			});
		},
		[onPatchFields],
	);

	const handleAddressLineChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			onChangeField("addressLine", event.target.value);
		},
		[onChangeField],
	);

	const handleProvinceChange = useCallback(
		(newProvince: string | null) => {
			const val = newProvince ?? "";
			if (val !== values.province) {
				latestPostalValueRef.current = "";
				onPatchFields({
					province: val,
					district: "",
					subdistrict: "",
					postalCode: "",
				});
				setSubdistrictSearchInput("");
				setDistrictSearchInput("");
			} else {
				onChangeField("province", val);
			}
		},
		[onChangeField, onPatchFields, values.province],
	);

	const handleDistrictSelect = useCallback(
		(item: ThaiDistrictItem | null) => {
			if (!item) {
				latestPostalValueRef.current = "";
				onPatchFields({
					district: "",
					subdistrict: "",
					postalCode: "",
				});
				return;
			}

			const nextProvince = item.provinceNameTh || item.provinceNameEn;
			latestPostalValueRef.current = "";
			onPatchFields({
				district: item.nameTh || item.nameEn,
				...(nextProvince && nextProvince !== values.province
					? { province: nextProvince }
					: {}),
				subdistrict: "",
				postalCode: "",
			});
			setSubdistrictSearchInput("");
		},
		[onPatchFields, values.province],
	);

	const handleSubdistrictSelect = useCallback(
		(item: ThaiSubdistrictItem | null) => {
			if (!item) {
				latestPostalValueRef.current = "";
				onPatchFields({
					subdistrict: "",
					postalCode: "",
				});
				return;
			}

			const nextDistrict = item.districtNameTh || item.districtNameEn;
			const nextProvince = item.provinceNameTh || item.provinceNameEn;
			if (item.postalCode) {
				latestPostalValueRef.current = item.postalCode;
			}
			onPatchFields({
				subdistrict: item.nameTh || item.nameEn,
				...(nextDistrict ? { district: nextDistrict } : {}),
				...(nextProvince ? { province: nextProvince } : {}),
				...(item.postalCode ? { postalCode: item.postalCode } : {}),
			});
		},
		[onPatchFields],
	);

	const handlePostalCodeChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			const rawDigits = event.target.value.replace(/\D/g, "").slice(0, 5);
			latestPostalValueRef.current = rawDigits;
			onChangeField("postalCode", rawDigits);

			if (rawDigits.length !== 5) {
				return;
			}

			void queryClient
				.fetchQuery(lookupGeoPostalCodeQuery({ postalCode: rawDigits }))
				.then((result) => {
					if (latestPostalValueRef.current !== rawDigits) return;
					if (result.province || result.district) {
						onPatchFields({
							postalCode: rawDigits,
							...(result.province ? { province: result.province } : {}),
							...(result.district ? { district: result.district } : {}),
						});
					}
				})
				.catch(() => undefined);
		},
		[onChangeField, onPatchFields, queryClient],
	);

	return {
		values,
		errors,
		query,
		setQuery,
		suggestions,
		provinceOptions,
		districtItems,
		subdistrictItems,
		selectedDistrictItem,
		selectedSubdistrictItem,
		setProvinceSearchInput,
		setDistrictSearchInput,
		setSubdistrictSearchInput,
		handleSuggestionSelect,
		handleAddressLineChange,
		handleProvinceChange,
		handleDistrictSelect,
		handleSubdistrictSelect,
		handlePostalCodeChange,
	};
}
