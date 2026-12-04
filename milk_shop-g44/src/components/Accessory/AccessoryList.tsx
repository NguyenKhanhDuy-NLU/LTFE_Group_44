import type { Accessory, Brand, Category } from "../../types";
import AccessoryCard from "./AccessoryCard";

interface AccessoryListProps {
  accessories: Accessory[];
  brands: Brand[];
  categories: Category[];
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}
export default function AccessoryList({
  accessories,
  brands,
  categories,
  currentPage,
  totalPages,
  onPageChange,
}: AccessoryListProps) {
  function getBrandName(brandId: string): string {
    const brand = brands.find((item) => item.id === brandId);
    return brand ? brand.name : "Không rõ";
  }
  function getCategoryName(categoryId: string): string {
    const category = categories.find((item) => item.id === categoryId);
    return category ? category.name : "Không rõ";
  }
  if (accessories.length === 0) {
    return (
      <div className="alert alert-warning">
        Không tìm thấy phụ kiện phù hợp. Hãy thử đổi từ khóa hoặc bộ lọc.
      </div>
    );
  }
  const pageNumbers: number[] = [];
  for (let i = 1; i <= totalPages; i++) {
    pageNumbers.push(i);
  }
  return (
    <>
      <div className="row g-3">
        {accessories.map((item) => (
          <div className="col-6 col-md-4 col-xl-3" key={item.id}>
            <AccessoryCard
              accessory={item}
              brandName={getBrandName(item.brandId)}
              categoryName={getCategoryName(item.categoryId)}
            />
          </div>
        ))}
      </div>
      {totalPages > 1 && (
        <nav className="mt-4" aria-label="Phân trang phụ kiện">
          <ul className="pagination pagination-sm justify-content-center flex-wrap mb-0">
            <li className={"page-item" + (currentPage === 1 ? " disabled" : "")}>
              <button className="page-link" onClick={() => onPageChange(currentPage - 1)}>
                Trước
              </button>
            </li>
            {pageNumbers.map((page) => (
              <li key={page} className={"page-item" + (page === currentPage ? " active" : "")}>
                <button className="page-link" onClick={() => onPageChange(page)}>
                  {page}
                </button>
              </li>
            ))}
            <li className={"page-item" + (currentPage === totalPages ? " disabled" : "")}>
              <button className="page-link" onClick={() => onPageChange(currentPage + 1)}>
                Sau
              </button>
            </li>
          </ul>
        </nav>
      )}
    </>
  );
}
