import { useState } from "react";
import type { Accessory, Brand, Category } from "../../types";

interface AccessoryTabsProps {
  accessory: Accessory;
  brand?: Brand;
  category?: Category;
}
type TabId = "description" | "details";
const TABS: { id: TabId; label: string }[] = [
  { id: "description", label: "Mô tả sản phẩm" },
  { id: "details", label: "Thông tin chi tiết" },
];
export default function AccessoryTabs({ accessory, brand, category }: AccessoryTabsProps) {
  const [activeTab, setActiveTab] = useState<TabId>("description");
  const specEntries = Object.entries(accessory.specs || {});
  return (
    <section className="card mt-3" aria-label="Thông tin sản phẩm">
      <div className="card-header bg-white pb-0 border-bottom-0">
        <ul className="nav nav-tabs product-tabs card-header-tabs" role="tablist">
          {TABS.map((tab) => (
            <li className="nav-item" role="presentation" key={tab.id}>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                className={"nav-link" + (activeTab === tab.id ? " active" : "")}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="card-body" role="tabpanel">
        {activeTab === "description" && (
          <p className="mb-0" style={{ whiteSpace: "pre-line" }}>
            {accessory.description}
          </p>
        )}
        {activeTab === "details" && (
          <table className="table table-striped mb-0 product-detail-table">
            <tbody>
              <tr>
                <th scope="row">Tên sản phẩm</th>
                <td>{accessory.name}</td>
              </tr>
              <tr>
                <th scope="row">Mã sản phẩm</th>
                <td>#{accessory.id}</td>
              </tr>
              <tr>
                <th scope="row">Thương hiệu</th>
                <td>{brand ? brand.name : "Không rõ"}</td>
              </tr>
              <tr>
                <th scope="row">Danh mục</th>
                <td>{category ? category.name : "Không rõ"}</td>
              </tr>
              {specEntries.map(([label, value]) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  <td>{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
