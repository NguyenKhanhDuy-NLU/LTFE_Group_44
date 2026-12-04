import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import AppBreadcrumb from "../components/Layout/AppBreadcrumb";
import AccessoryInfoSection from "../components/Accessory/AccessoryInfoSection";
import AccessoryTabs from "../components/Accessory/AccessoryTabs";
import RelatedAccessories from "../components/Accessory/RelatedAccessories";
import { useAppDispatch, useAppSelector } from "../redux/hooks";
import { fetchAccessoryData } from "../redux/slices/accessorySlice";
import type { BreadcrumbItem } from "../types";
export default function AccessoryDetailPage() {
  const { id } = useParams();
  const dispatch = useAppDispatch();
  const { accessories, brands, categories, loading, error } = useAppSelector((state) => state.accessory);
  useEffect(() => {
    if (accessories.length === 0) {
      dispatch(fetchAccessoryData());
    }
  }, [dispatch, accessories.length]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);
  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status"></div>
        <p className="mt-2">Đang tải dữ liệu...</p>
      </div>
    );
  }
  if (error) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">
          <p className="mb-2">Lỗi: {error}</p>
          <p className="mb-2 small">Hãy chắc chắn JSON Server đang chạy (npm run api).</p>
          <button className="btn btn-danger btn-sm" onClick={() => dispatch(fetchAccessoryData())}>
            Thử lại
          </button>
        </div>
      </div>
    );
  }
  const accessory = accessories.find((item) => item.id === id);
  if (!accessory) {
    return (
      <div className="container py-5 accessory-page">
        <div className="alert alert-warning">
          Không tìm thấy sản phẩm. <Link to="/accessories">Quay lại phụ kiện</Link>
        </div>
      </div>
    );
  }
  const brand = brands.find((item) => item.id === accessory.brandId);
  const category = categories.find((item) => item.id === accessory.categoryId);
  const breadcrumbItems: BreadcrumbItem[] = [
    { label: "Trang chủ", to: "/" },
    { label: "Phụ kiện", to: "/accessories" },
  ];
  if (category) {
    breadcrumbItems.push({ label: category.name, to: "/accessories?category=" + category.id });
  }
  breadcrumbItems.push({ label: accessory.name });
  return (
    <div className="container py-3 accessory-page">
      <AppBreadcrumb items={breadcrumbItems} />
      <div key={accessory.id}>
        <AccessoryInfoSection accessory={accessory} brand={brand} category={category} />
        <AccessoryTabs accessory={accessory} brand={brand} category={category} />
        <RelatedAccessories accessory={accessory} accessories={accessories} brands={brands} categories={categories} />
      </div>
    </div>
  );
}
