import type { Accessory, AccessoryFilters } from "../types";
import { removeAccents } from "./productUtils";
export function filterAccessories(accessories: Accessory[], filters: AccessoryFilters): Accessory[] {
  const keyword = removeAccents(filters.keyword.trim());
  return accessories.filter((item) => {
    const matchKeyword = removeAccents(item.name).includes(keyword);
    const matchCategory = filters.categoryId === "" || item.categoryId === filters.categoryId;
    const matchBrand = filters.brandId === "" || item.brandId === filters.brandId;
    return matchKeyword && matchCategory && matchBrand;
  });
}
