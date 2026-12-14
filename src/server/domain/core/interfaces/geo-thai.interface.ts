export interface GeoProvinceRecord {
	readonly code: string;
	readonly nameEn: string;
	readonly nameTh: string;
}

export interface GeoDistrictItemRecord {
	readonly id: string;
	readonly nameEn: string;
	readonly nameTh: string;
	readonly provinceNameEn: string;
	readonly provinceNameTh: string;
	readonly displayText: string;
}

export interface GeoSubdistrictItemRecord {
	readonly id: string;
	readonly nameEn: string;
	readonly nameTh: string;
	readonly districtNameEn: string;
	readonly districtNameTh: string;
	readonly provinceNameEn: string;
	readonly provinceNameTh: string;
	readonly postalCode: string;
	readonly displayText: string;
}

export interface GeoAddressSuggestionRecord {
	readonly id: string;
	readonly subdistrict: string;
	readonly district: string;
	readonly province: string;
	readonly postalCode: string;
	readonly displayText: string;
}

export interface GeoPostalLookupRecord {
	readonly postalCode: string;
	readonly province: string | null;
	readonly district: string | null;
}

export interface ListGeoDistrictsParams {
	readonly provinceName?: string;
	readonly searchQuery?: string;
}

export interface ListGeoSubdistrictsParams {
	readonly provinceName: string;
	readonly districtName: string;
	readonly searchQuery?: string;
}

export interface SearchGeoAddressesParams {
	readonly query: string;
	readonly limit: number;
}

export interface IGeoThaiRepository {
	listProvinces(): GeoProvinceRecord[];
	listDistricts(params: ListGeoDistrictsParams): GeoDistrictItemRecord[];
	listSubdistricts(
		params: ListGeoSubdistrictsParams,
	): GeoSubdistrictItemRecord[];
	searchAddresses(
		params: SearchGeoAddressesParams,
	): GeoAddressSuggestionRecord[];
	lookupByPostalCode(postalCode: string): GeoPostalLookupRecord;
}
