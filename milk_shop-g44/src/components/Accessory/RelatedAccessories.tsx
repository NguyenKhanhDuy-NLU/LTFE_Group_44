import type { Accessory, Brand, Category } from "../../types";
import AccessoryCard from "./AccessoryCard";

interface RelatedAccessoriesProps {
  accessory: Accessory;
  accessories: Accessory[];
  brands: Brand[];
  categories: Category[];
}
const MAX_RELATED = 4;
export default function RelatedAccessories({ accessory, accessories, brands, categories }: RelatedAccessoriesProps) {
  const others = accessories.filter((item) => item.id !== accessory.id && item.isActive);
  const sameCategory = others.filter((item) => item.categoryId === accessory.categoryId);
  const sameBrand = others.filter(
    (item) => item.brandId === accessory.brandId && item.categoryId !== accessory.categoryId
  );
  const related = [...sameCategory, ...sameBrand].slice(0, MAX_RELATED);
  if (related.length === 0) {
    return null;
  }
  return (
    <section className="mt-3" aria-labelledby="related-accessories-title">
      <h2 id="related-accessories-title" className="h5 fw-bold mb-3">
        Sản phẩm liên quan
      </h2>
      <div className="row g-3">
        {related.map((item) => {
          const brand = brands.find((b) => b.id === item.brandId);
          const category = categories.find((c) => c.id === item.categoryId);
          return (
            <div className="col-6 col-md-3" key={item.id}>
              <AccessoryCard
                accessory={item}
                brandName={brand ? brand.name : "Không rõ"}
                categoryName={category ? category.name : "Không rõ"}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}
