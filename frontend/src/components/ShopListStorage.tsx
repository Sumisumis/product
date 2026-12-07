
export type FavoriteShop = {
  shopId: string;
};

const STORAGE_KEY = "chocohaco-favorite-shops";

// お気に入り一覧を取得
export const getFavoriteShops = (): FavoriteShop[] => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

// お気に入りに登録
export const addFavoriteShop = (shopId: string): void => {
  const favorites = getFavoriteShops();

  if (favorites.some((shop) => shop.shopId === shopId)) {
    return;
  }

  favorites.push({ shopId });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
};

// お気に入りから削除
export const removeFavoriteShop = (shopId: string): void => {
  const favorites = getFavoriteShops().filter(
    (shop) => shop.shopId !== shopId
  );

  localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
};

// お気に入り登録済みか確認
export const isFavoriteShop = (shopId: string): boolean => {
  return getFavoriteShops().some((shop) => shop.shopId === shopId);
};
