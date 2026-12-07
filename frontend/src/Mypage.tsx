
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { FiHeart } from "react-icons/fi";

import storesData from "../../backend/src/mocks/stores.json";

import {
  getFavoriteShops,
  removeFavoriteShop,
  type FavoriteShop,
} from "./components/ShopListStorage";

type SettingsData = {
  nickname: string;
  email: string;
  address: string;
  birthday: string;
  age: string;
  icon: string;
  locationEnabled: boolean;
  mailEnabled: boolean;
};

type StoreSummary = {
  shopId: string;
  shopName: string;
  image_url: string;
};

const defaultSettings: SettingsData = {
  nickname: "",
  email: "",
  address: "",
  birthday: "",
  age: "",
  icon: "",
  locationEnabled: false,
  mailEnabled: false,
};

const Mypage = () => {
  const navigate = useNavigate();

  // 保存されている設定を読み込む
  const [settings] = useState<SettingsData>(() => {
    try {
      const saved = localStorage.getItem("chocohaco-settings");

      return saved
        ? { ...defaultSettings, ...JSON.parse(saved) }
        : defaultSettings;
    } catch {
      return defaultSettings;
    }
  });

  // お気に入り店舗を読み込む
  const [favorites, setFavorites] = useState<FavoriteShop[]>(() =>
    getFavoriteShops()
  );

  // 並び替えの状態
  const [sortOrder, setSortOrder] = useState<"registered" | "name">(
    "registered"
  );

  // お気に入り店舗の情報を取得
  const favoriteStores = favorites
    .map((favorite) =>
      (storesData as StoreSummary[]).find(
        (store) => store.shopId === favorite.shopId
      )
    )
    .filter((store): store is StoreSummary => store !== undefined);

  // 並び替え
  const sortedStores = [...favoriteStores];

  if (sortOrder === "name") {
    sortedStores.sort((a, b) =>
      a.shopName.localeCompare(b.shopName, "ja")
    );
  }

  // お気に入りから削除
  const handleRemoveFavorite = (shopId: string) => {
    removeFavoriteShop(shopId);

    setFavorites((prev) =>
      prev.filter((favorite) => favorite.shopId !== shopId)
    );
  };

  // 店舗詳細ページへ移動
  const handleStoreClick = (shopId: string) => {
    navigate(`/stores/${shopId}`, {
      state: { from: "/mypage" },
    });
  };

  return (
    <div className="mypage">
      <section className="mypage-profile" aria-label="ユーザー情報">
        <div className="mypage-avatar">
          {settings.icon ? (
            <img src={settings.icon} alt="プロフィール画像" />
          ) : null}
        </div>

        <p className="mypage-nickname">
          {settings.nickname || "ニックネーム未設定"}
        </p>
      </section>

              <section
          id="wishlist"
          className="mypage-shop-list"
          aria-label="お気に入りのお店"
        >
        <div className="mypage-shop-list-header">
          <h2 className="mypage-section-title">お気に入りのお店</h2>

          <div className="mypage-shop-list-controls">
            <select
              className="mypage-sort-select"
              value={sortOrder}
              onChange={(e) =>
                setSortOrder(e.target.value as "registered" | "name")
              }
              aria-label="お気に入り店舗の並び替え"
            >
              <option value="registered">登録順</option>
              <option value="name">店舗名順</option>
            </select>

            <button
              type="button"
              className="mypage-edit-button"
              onClick={() => navigate("/mypage/favorites/edit")}
            >
              編集
            </button>
          </div>
        </div>

        {sortedStores.length === 0 ? (
          <p className="mypage-shop-list-empty">
            お気に入りのお店はまだありません。
          </p>
        ) : (
          <div className="mypage-favorite-list">
            {sortedStores.map((store) => (
              <article
                key={store.shopId}
                className="mypage-favorite-card"
                onClick={() => handleStoreClick(store.shopId)}
                style={{ cursor: "pointer" }}
              >
                <div className="mypage-favorite-image">
                  <img
                    src={store.image_url}
                    alt={store.shopName}
                    loading="lazy"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = "none";
                    }}
                  />
                </div>

                <p className="mypage-favorite-name">
                  {store.shopName}
                </p>

                <button
                  type="button"
                  className="mypage-favorite-heart"
                  aria-label={`${store.shopName}のお気に入りを解除`}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemoveFavorite(store.shopId);
                  }}
                >
                  <FiHeart size={20} fill="currentColor" />
                </button>
              </article>
            ))}
          </div>
        )}
      </section>

      <nav className="mypage-links" aria-label="マイページメニュー">
        <button
          type="button"
          className="mypage-link-button"
          onClick={() => navigate("/settings")}
        >
          設定
        </button>

        <button
          type="button"
          className="mypage-link-button"
          onClick={() => navigate("/how-to-use")}
        >
          使い方
        </button>
      </nav>
    </div>
  );
};

export default Mypage;