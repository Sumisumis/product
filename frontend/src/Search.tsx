
import { Link, useNavigate } from "react-router-dom";
import { styles } from "./styles/styles";
import { useMemo, useState } from "react";

import sweetsData from "../../backend/src/mocks/sweets.json";

type ViewMode = "sweets" | "shops";

type Sweet = {
  id: string;
  shopId: string;
  sweetName: string;
  category: string;
  price: number;
  description: string;
  tags: string[];
  image_url: string;
};

type ShopItem = {
  storeId: string;
  name: string;
  info: string;
  image: string;
};

const SHOP_ITEMS: ShopItem[] = [
  {
    storeId: "1",
    name: "カフェ ミルク",
    info: "洋菓子・カフェ",
    image: "/images/shops/shop1.jpg",
  },
  {
    storeId: "2",
    name: "スイーツ工房 ひなた",
    info: "和菓子・洋菓子",
    image: "/images/shops/shop2.jpg",
  },
  {
    storeId: "3",
    name: "洋菓子店 ルナ",
    info: "洋菓子",
    image: "/images/shops/shop3.jpg",
  },
];

const getRandomImages = (sweets: Sweet[], count: number) => {
  return [...sweets]
    .sort(() => Math.random() - 0.5)
    .slice(0, count);
};

function StaticPhoto({ src }: { src: string }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className="photo-slot photo-slot--fallback"
        role="presentation"
      />
    );
  }

  return (
    <div className="photo-slot">
      <img
        src={src}
        alt=""
        loading="lazy"
        decoding="async"
        className="photo-slot-image"
        onError={() => setFailed(true)}
      />
    </div>
  );
}

const Search = () => {
  const [query, setQuery] = useState("");
  const [viewMode, setViewMode] = useState<ViewMode>("sweets");
  const navigate = useNavigate();

  const keyword = query.trim().toLowerCase();

  // sweets.json のデータを使用
  const sweets = sweetsData as Sweet[];

  // スイーツ検索
  const filteredSweets = useMemo(() => {
    if (!keyword) return sweets;

    return sweets.filter((sweet) => {
      return (
        sweet.sweetName.toLowerCase().includes(keyword) ||
        sweet.category.toLowerCase().includes(keyword) ||
        sweet.tags.some((tag) =>
          tag.toLowerCase().includes(keyword)
        )
      );
    });
  }, [keyword, sweets]);

  // スイーツをランダムに最大9件表示
  const displaySweetImages = useMemo(() => {
    return getRandomImages(filteredSweets, 9);
  }, [filteredSweets]);

  // 店舗検索
  const filteredShops = useMemo(() => {
    if (!keyword) return SHOP_ITEMS;

    return SHOP_ITEMS.filter(
      (item) =>
        item.name.toLowerCase().includes(keyword) ||
        item.info.toLowerCase().includes(keyword)
    );
  }, [keyword]);

  // 検索結果画面へ移動
  const handleSearch = () => {
    navigate(
      `/search-result?keyword=${encodeURIComponent(query)}&type=${viewMode}`,
      { replace: true }
    );
  };

  return (
    <section className="search-layout">
      <div style={styles.searchBox}>
        <input
          type="text"
          placeholder={
            viewMode === "sweets"
              ? "スイーツ名で検索"
              : "お店名で検索"
          }
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              handleSearch();
            }
          }}
          style={styles.searchInput}
        />

        <button
          type="button"
          onClick={handleSearch}
          style={{
            marginLeft: "10px",
            padding: "10px 14px",
            cursor: "pointer",
          }}
        >
          <span style={{ fontSize: "24px" }}>
            🔍
          </span>
        </button>
      </div>

      {/* スイーツ・店舗の表示切り替え */}
      <div
        className="search-view-toggle"
        role="tablist"
        aria-label="検索表示切替"
      >
        <button
          type="button"
          role="tab"
          aria-selected={viewMode === "sweets"}
          className={`search-view-toggle-btn ${
            viewMode === "sweets" ? "is-active" : ""
          }`}
          onClick={() => setViewMode("sweets")}
        >
          スイーツ
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={viewMode === "shops"}
          className={`search-view-toggle-btn ${
            viewMode === "shops" ? "is-active" : ""
          }`}
          onClick={() => setViewMode("shops")}
        >
          店舗
        </button>
      </div>

      {/* スイーツ一覧 */}
      {viewMode === "sweets" ? (
        <div className="photo-strip photo-strip--grid">
          {displaySweetImages.map((sweet) => (
            <Link
              key={sweet.id}
              to={`/stores/${sweet.shopId}`}
              state={{ from: "/search" }}
              aria-label={`${sweet.sweetName}を販売している店舗を見る`}
            >
              <StaticPhoto src={sweet.image_url} />
            </Link>
          ))}
        </div>
      ) : (
        /* 店舗一覧 */
        <ul className="shop-result-list">
          {filteredShops.map((item) => (
            <li key={item.storeId}>
              <Link
                to={`/stores/${item.storeId}`}
                className="shop-result-card"
              >
                <span
                  className="shop-result-avatar"
                  aria-hidden="true"
                >
                  {item.name.charAt(0)}
                </span>

                <span className="shop-result-body">
                  <span className="shop-result-name">
                    {item.name}
                  </span>

                  <span className="shop-result-info">
                    {item.info}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default Search;