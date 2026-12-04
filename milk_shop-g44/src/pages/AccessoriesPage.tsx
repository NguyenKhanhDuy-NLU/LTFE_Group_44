import { useEffect } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../redux/hooks";
import { fetchAccessoryData } from "../redux/slices/accessorySlice";
import AppBreadcrumb from "../components/Layout/AppBreadcrumb";
import AccessoryList from "../components/Accessory/AccessoryList";
import type { BreadcrumbItem } from "../types";
import { filterAccessories } from "../utils/accessoryUtils";
import { saveListUrl } from "../utils/listMemory";
const ACCESSORIES_PER_PAGE = 8;
export default function AccessoriesPage() {
  const dispatch = useAppDispatch();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { accessories, brands, categories, loading, error } = useAppSelector((state) => state.accessory);
  useEffect(() => {
    if (accessories.length === 0) {
      dispatch(fetchAccessoryData());
    }
  }, [dispatch, accessories.length]);
  useEffect(() => {
    saveListUrl("accessories", location.pathname + location.search);
  }, [location.pathname, location.search]);
  const categoryId = searchParams.get("category") || "";
  const brandId = searchParams.get("brand") || "";
  const pageParam = parseInt(searchParams.get("page") || "1", 10);
  function changeParam(name: string, value: string) {
    const next = new URLSearchParams(searchParams);
    if (value === "") {
      next.delete(name);
    } else {
      next.set(name, value);
    }
    if (name !== "page") {
      next.delete("page");
    }
    setSearchParams(next);
  }
  const filtered = filterAccessories(accessories, { keyword: "", categoryId, brandId });
  const totalPages = Math.ceil(filtered.length / ACCESSORIES_PER_PAGE);
  let currentPage = Number.isNaN(pageParam) ? 1 : pageParam;
  if (currentPage > totalPages) currentPage = totalPages;
  if (currentPage < 1) currentPage = 1;
  const startIndex = (currentPage - 1) * ACCESSORIES_PER_PAGE;
  const accessoriesOnPage = filtered.slice(startIndex, startIndex + ACCESSORIES_PER_PAGE);
  const selectedCategory = categories.find((item) => item.id === categoryId);
  const pageTitle = selectedCategory ? selectedCategory.name : "Phụ kiện cho mẹ và bé";
  let breadcrumbItems: BreadcrumbItem[] = [{ label: "Trang chủ", to: "/" }, { label: "Phụ kiện" }];
  if (selectedCategory) {
    breadcrumbItems = [
      { label: "Trang chủ", to: "/" },
      { label: "Phụ kiện", to: "/accessories" },
      { label: selectedCategory.name },
    ];
  }

  function handlePageChange(page: number) {
    changeParam("page", page === 1 ? "" : String(page));
    window.scrollTo({ top: 0 });
  }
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
  return (
    <div className="container py-3 accessory-page">
      <AppBreadcrumb items={breadcrumbItems} />
      <div className="accessory-category-bar mb-3" role="tablist" aria-label="Nhóm phụ kiện">
        <button
          type="button"
          role="tab"
          aria-selected={categoryId === ""}
          className={"accessory-category-pill" + (categoryId === "" ? " active" : "")}
          onClick={() => changeParam("category", "")}
        >
          Tất cả
        </button>
        {categories.map((category) => (
          <button
            type="button"
            role="tab"
            key={category.id}
            aria-selected={categoryId === category.id}
            className={"accessory-category-pill" + (categoryId === category.id ? " active" : "")}
            onClick={() => changeParam("category", category.id)}
          >
            {category.name}
          </button>
        ))}
      </div>
      <section>
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <div>
            <h1 className="h4 mb-0">{pageTitle}</h1>
          </div>
          <div className="d-flex flex-wrap gap-2">
            <select
              className="form-select form-select-sm w-auto"
              aria-label="Lọc theo thương hiệu"
              value={brandId}
              onChange={(event) => changeParam("brand", event.target.value)}
            >
              <option value="">Tất cả thương hiệu</option>
              {brands.map((brand) => (
                <option key={brand.id} value={brand.id}>
                  {brand.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <AccessoryList
          accessories={accessoriesOnPage}
          brands={brands}
          categories={categories}
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
        />
      </section>
    </div>
  );
}
