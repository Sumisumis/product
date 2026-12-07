
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiHeart, FiTrash2, FiChevronLeft } from "react-icons/fi";

import storesData from "../../../backend/src/mocks/stores.json";

import {
  getFavoriteShops,
  removeFavoriteShop,
  type FavoriteShop,
} from "../components/ShopListStorage";

type StoreSummary = {
  shopId: string;
  shopName: string;
  image_url: string;
};

const FavoriteEdit = () => {
  const navigate = useNavigate();

  const [favorites, setFavorites] = useState<FavoriteShop[]>(() =>
    getFavoriteShops()
  );

  const [selectedShop, setSelectedShop] =
    useState<StoreSummary | null>(null);

  const [modal, setModal] = useState<"confirm" | null>(null);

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

  // お気に入り削除の確認画面を表示
  const handleRemoveRequest = (store: StoreSummary) => {
    setSelectedShop(store);
    setModal("confirm");
  };

  // お気に入りから削除
  const handleRemove = () => {
    if (!selectedShop) return;

    removeFavoriteShop(selectedShop.shopId);

    setFavorites((prev) =>
      prev.filter(
        (favorite) => favorite.shopId !== selectedShop.shopId
      )
    );

    setModal(null);
    setSelectedShop(null);
  };

  // 削除をキャンセル
  const handleCancel = () => {
    setModal(null);
    setSelectedShop(null);
  };

  return (
    <div className="favorite-edit-page">
      <header className="favorite-edit-header">
        <button
          type="button"
          className="favorite-edit-back"
          onClick={() => navigate("/mypage")}
        >
          <FiChevronLeft size={20} />
          マイページに戻る
        </button>

        <h1>お気に入り編集</h1>
        <p>お気に入りのお店を整理できます</p>
      </header>

      <main className="favorite-edit-list">
        {/* 並び替え */}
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
        </div>

        {sortedStores.length === 0 ? (
          <p className="favorite-edit-empty">
            お気に入りのお店はまだありません。
          </p>
        ) : (
          sortedStores.map((store) => (
            <article
              key={store.shopId}
              className="favorite-edit-card"
              onClick={() =>
                navigate(`/stores/${store.shopId}`, {
                  state: { from: "/mypage/favorites/edit" },
                })
              }
              style={{ cursor: "pointer" }}
            >
              <div className="favorite-edit-card-info">
                <h2>{store.shopName}</h2>

                <div className="favorite-edit-image">
                  <img
                    src={store.image_url}
                    alt={store.shopName}
                    loading="lazy"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = "none";
                    }}
                  />
                </div>
              </div>

              <div className="favorite-edit-actions">
                <span
                  className="favorite-edit-heart"
                  aria-label="お気に入り登録中"
                >
                  <FiHeart size={20} fill="currentColor" />
                </span>

                <button
                  type="button"
                  className="favorite-edit-delete"
                  aria-label={`${store.shopName}をお気に入りから削除`}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemoveRequest(store);
                  }}
                >
                  <FiTrash2 size={20} />
                </button>
              </div>
            </article>
          ))
        )}
      </main>

      {/* 削除確認モーダル */}
      {modal && (
        <div className="settings-modal-overlay">
          <div
            className="settings-modal"
            role="dialog"
            aria-modal="true"
          >
            <p>
              「{selectedShop?.shopName}」を
              <br />
              お気に入りから削除しますか？
            </p>

            <div className="settings-modal-buttons">
              <button
                type="button"
                className="settings-confirm-button"
                onClick={handleRemove}
              >
                削除する
              </button>

              <button
                type="button"
                className="settings-cancel-button"
                onClick={handleCancel}
              >
                キャンセル
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FavoriteEdit;