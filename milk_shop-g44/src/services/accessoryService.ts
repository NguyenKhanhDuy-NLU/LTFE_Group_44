import type { Accessory, Brand, Category } from "../types";
const API_URL = "http://localhost:3001";
export async function getAccessories(): Promise<Accessory[]> {
  const response = await fetch(API_URL + "/accessories");
  if (!response.ok) {
    throw new Error("Không thể tải danh sách phụ kiện");
  }
  const data: Accessory[] = await response.json();
  return data;
}
export async function getAccessoryBrands(): Promise<Brand[]> {
  const response = await fetch(API_URL + "/accessoryBrands");
  if (!response.ok) {
    throw new Error("Không thể tải danh sách thương hiệu phụ kiện");
  }
  const data: Brand[] = await response.json();
  return data;
}
export async function getAccessoryCategories(): Promise<Category[]> {
  const response = await fetch(API_URL + "/accessoryCategories");
  if (!response.ok) {
    throw new Error("Không thể tải danh mục phụ kiện");
  }
  const data: Category[] = await response.json();
  return data;
}
