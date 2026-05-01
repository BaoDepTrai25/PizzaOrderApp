import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
  Image, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View
} from "react-native";
import { SERVER_URL } from "../constants/server";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useMenuVersion } from "../context/MenuVersionContext";

/* ════════════════════════════════════
   Auth + Notifications
════════════════════════════════════ */
export function useAuthAndPush() {
  const auth = useAuth();
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    (async () => {
      try {
        const token = await Notifications.getExpoPushTokenAsync();
        if (auth.user?.userId && token.data) {
          await savePushToken(token.data);
        }
      } catch (error) {
        console.log("Error saving push token:", error);
      } finally {
        setLoading(false);
      }
    })();
  }, [auth.user]);

  return { ...auth, loading };
}

type CategoryName = "Burger" | "Pizza" | "Drink" | "Cake";

type FoodItem = {
  id: string;
  name: string;
  price: number;
  rating: string;
  image: string;
  category: CategoryName;
};

type PromoItem = {
  id: string;
  name: string;
  price: number;
  oldPrice: number;
  image: string;
  category: CategoryName;
};

const categories: { id: number; name: CategoryName; icon: any }[] = [
  { id: 1, name: "Burger", icon: "lunch-dining" },
  { id: 2, name: "Pizza", icon: "local-pizza" },
  { id: 3, name: "Drink", icon: "local-cafe" },
  { id: 4, name: "Cake", icon: "cake" },
];

const foodData: Record<CategoryName, FoodItem[]> = {
  Burger: [
    {
      id: "burger-1",
      name: "Cheese Burger",
      price: 69000,
      rating: "4.8",
      image:
        "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=800&auto=format&fit=crop",
      category: "Burger",
    },
    {
      id: "burger-2",
      name: "Beef Burger",
      price: 79000,
      rating: "4.7",
      image:
        "https://images.unsplash.com/photo-1550547660-d9450f859349?q=80&w=800&auto=format&fit=crop",
      category: "Burger",
    },
  ],
  Pizza: [
    {
      id: "pizza-1",
      name: "Cheese Pizza",
      price: 129000,
      rating: "4.9",
      image:
        "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=800&auto=format&fit=crop",
      category: "Pizza",
    },
    {
      id: "pizza-2",
      name: "Pepperoni Pizza",
      price: 149000,
      rating: "4.8",
      image:
        "https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?q=80&w=800&auto=format&fit=crop",
      category: "Pizza",
    },
  ],
  Drink: [
    {
      id: "drink-1",
      name: "Orange Juice",
      price: 35000,
      rating: "4.6",
      image:
        "https://images.unsplash.com/photo-1600271886742-f049cd5bba3f?q=80&w=800&auto=format&fit=crop",
      category: "Drink",
    },
    {
      id: "drink-2",
      name: "Chocolate Milk",
      price: 39000,
      rating: "4.7",
      image:
        "https://images.unsplash.com/photo-1572490122747-3968b75cc699?q=80&w=800&auto=format&fit=crop",
      category: "Drink",
    },
  ],
  Cake: [
    {
      id: "cake-1",
      name: "Strawberry Cake",
      price: 59000,
      rating: "4.8",
      image:
        "https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?q=80&w=800&auto=format&fit=crop",
      category: "Cake",
    },
    {
      id: "cake-2",
      name: "Chocolate Cake",
      price: 69000,
      rating: "4.9",
      image:
        "https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=800&auto=format&fit=crop",
      category: "Cake",
    },
  ],
};

const promoItems: PromoItem[] = [
  {
    id: "promo-1",
    name: "Cheese Burger",
    price: 59000,
    oldPrice: 69000,
    image:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=800&auto=format&fit=crop",
    category: "Burger",
  },
  {
    id: "promo-2",
    name: "Cheese Pizza",
    price: 119000,
    oldPrice: 129000,
    image:
      "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=800&auto=format&fit=crop",
    category: "Pizza",
  },
  {
    id: "promo-3",
    name: "Orange Juice",
    price: 29000,
    oldPrice: 35000,
    image: "../assets/orangeJuice.png",
    category: "Drink",
  },
  {
    id: "promo-4",
    name: "Chocolate Cake",
    price: 55000,
    oldPrice: 69000,
    image:
      "https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=800&auto=format&fit=crop",
    category: "Cake",
  },
];

const formatPriceVN = (price: number) => {
  return price.toLocaleString("vi-VN") + "đ";
};

export default function HomeScreen() {
  const router = useRouter();
  const { addToCart, totalItems } = useCart();

  const [selectedCategory, setSelectedCategory] =
    useState<CategoryName>("Burger");
  const [promoVisible, setPromoVisible] = useState(false);
  const [searchText, setSearchText] = useState("");

  // Menu động từ server, fallback về hardcode nếu lỗi
  const [activeFoodData, setActiveFoodData] = useState<Record<CategoryName, FoodItem[]>>(foodData);
  const [activePromos, setActivePromos] = useState<PromoItem[]>(promoItems);
  const menuVersion = useMenuVersion();

  useEffect(() => {
    fetch(`${SERVER_URL}/menu`)
      .then((r) => r.json())
      .then((items: any[]) => {
        const grouped: Record<CategoryName, FoodItem[]> = { Burger: [], Pizza: [], Drink: [], Cake: [] };
        const promos: PromoItem[] = [];
        items.forEach((m) => {
          const cat = m.category as CategoryName;
          if (!grouped[cat]) return;
          const food: FoodItem = { id: m._id, name: m.name, price: m.price, rating: m.rating ?? "4.5", image: m.image, category: cat };
          grouped[cat].push(food);
          if (m.isPromo && m.oldPrice) promos.push({ ...food, oldPrice: m.oldPrice });
        });
        setActiveFoodData(grouped);
        if (promos.length > 0) setActivePromos(promos);
      })
      .catch(() => { /* giữ nguyên dữ liệu hardcode nếu mất kết nối */ });
  }, [menuVersion]);

  const allFoods = useMemo(() => {
    return Object.values(activeFoodData).flat();
  }, [activeFoodData]);

  const displayFoods = useMemo(() => {
    const keyword = searchText.trim().toLowerCase();
    if (keyword) {
      return allFoods.filter((item) =>
        item.name.toLowerCase().includes(keyword),
      );
    }
    return activeFoodData[selectedCategory] || [];
  }, [allFoods, searchText, selectedCategory, activeFoodData]);

  const handleAddToCart = (food: {
    id: string;
    name: string;
    price: number;
    image: string;
    category: CategoryName;
  }) => {
    addToCart({
      id: food.id,
      name: food.name,
      price: food.price,
      image: food.image,
      quantity: 1,
      category: food.category,
    });
  };
  const { logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
  };

  return (
    <>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.helloText}>Xin chào</Text>
            <Text style={styles.userText}>Nguyễn Bảo</Text>
          </View>

          <View style={styles.headerRight}>
            <TouchableOpacity
              style={styles.logoutTopBtn}
              onPress={handleLogout}
            >
              <Ionicons name="log-out-outline" size={20} color="#fff" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cartButton}
              onPress={() => router.push("/cart")}
            >
              <Ionicons name="cart-outline" size={24} color="#fff" />

              {totalItems > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{totalItems}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.searchBox}>
          <Ionicons name="search" size={20} color="#999" />
          <TextInput
            placeholder="Tìm món ăn..."
            placeholderTextColor="#999"
            style={styles.searchInput}
            value={searchText}
            onChangeText={setSearchText}
          />
          {searchText.trim().length > 0 && (
            <TouchableOpacity onPress={() => setSearchText("")}>
              <Ionicons name="close-circle" size={20} color="#999" />
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity
          style={styles.banner}
          activeOpacity={0.9}
          onPress={() => setPromoVisible(true)}
        >
          <View style={styles.bannerLeft}>
            <Text style={styles.bannerSmall}>Ưu đãi hôm nay</Text>
            <Text style={styles.bannerTitle}>Chọn món giảm giá</Text>
            <Text style={styles.bannerSub}>
              Bấm vào đây để chọn món ưu đãi có trong menu
            </Text>

            <View style={styles.orderNowBtn}>
              <Text style={styles.orderNowText}>Xem ưu đãi</Text>
            </View>
          </View>

          <Image
            source={{
              uri: "https://images.unsplash.com/photo-1571091718767-18b5b1457add?q=80&w=800&auto=format&fit=crop",
            }}
            style={styles.bannerImage}
          />
        </TouchableOpacity>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Danh mục</Text>
          <Text style={styles.seeAll}>Xem tất cả</Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesRow}
        >
          {categories.map((item) => {
            const isActive = selectedCategory === item.name;

            return (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.categoryCard,
                  isActive && styles.categoryCardActive,
                ]}
                onPress={() => setSelectedCategory(item.name)}
              >
                <View
                  style={[
                    styles.categoryIconBox,
                    isActive && styles.categoryIconBoxActive,
                  ]}
                >
                  <MaterialIcons
                    name={item.icon}
                    size={24}
                    color={isActive ? "#fff" : "#ff7a00"}
                  />
                </View>

                <Text
                  style={[
                    styles.categoryText,
                    isActive && styles.categoryTextActive,
                  ]}
                >
                  {item.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            {searchText.trim() ? "Kết quả tìm kiếm" : "Món phổ biến"}
          </Text>
          <Text style={styles.seeAll}>Xem tất cả</Text>
        </View>

        {displayFoods.length > 0 ? (
          displayFoods.map((food) => (
            <View key={food.id} style={styles.foodCard}>
              <TouchableOpacity
                style={styles.foodLeft}
                onPress={() =>
                  router.push({
                    pathname: "/order",
                    params: { productId: food.id },
                  })
                }
              >
                <Image source={{ uri: food.image }} style={styles.foodImage} />

                <View style={styles.foodInfo}>
                  <Text style={styles.foodName}>{food.name}</Text>
                  <Text style={styles.foodCategory}>{food.category}</Text>

                  <View style={styles.ratingRow}>
                    <Ionicons name="star" size={16} color="#f5b301" />
                    <Text style={styles.ratingText}>{food.rating}</Text>
                  </View>

                  <Text style={styles.foodPrice}>
                    {formatPriceVN(food.price)}
                  </Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.addBtn}
                onPress={() => handleAddToCart(food)}
              >
                <Ionicons name="add" size={20} color="#fff" />
              </TouchableOpacity>
            </View>
          ))
        ) : (
          <View style={styles.emptySearchBox}>
            <Text style={styles.emptySearchText}>Không tìm thấy món ăn</Text>
          </View>
        )}

        <View style={{ height: 30 }} />
      </ScrollView>

      <Modal visible={promoVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Món ưu đãi hôm nay</Text>
              <TouchableOpacity onPress={() => setPromoVisible(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {activePromos.map((item) => (
                <View key={item.id} style={styles.promoCard}>
                  <Image
                    source={{ uri: item.image }}
                    style={styles.promoImage}
                  />

                  <View style={styles.promoInfo}>
                    <Text style={styles.promoName}>{item.name}</Text>
                    <Text style={styles.promoCategory}>{item.category}</Text>

                    <View style={styles.promoPriceRow}>
                      <Text style={styles.promoPrice}>
                        {formatPriceVN(item.price)}
                      </Text>

                      <Text style={styles.promoOldPrice}>
                        {formatPriceVN(item.oldPrice)}
                      </Text>
                    </View>
                  </View>

                  <TouchableOpacity
                    style={styles.promoAddBtn}
                    onPress={() => {
                      handleAddToCart(item);
                      setPromoVisible(false);
                    }}
                  >
                    <Text style={styles.promoAddText}>Chọn</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f8f8",
    paddingHorizontal: 18,
    paddingTop: 50,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  helloText: {
    fontSize: 14,
    color: "#777",
  },
  userText: {
    fontSize: 24,
    fontWeight: "700",
    color: "#111",
    marginTop: 4,
  },
  cartButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#ff7a00",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  badge: {
    position: "absolute",
    top: -4,
    right: -4,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#e53935",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  badgeText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "700",
  },

  searchBox: {
    marginTop: 20,
    backgroundColor: "#fff",
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  searchInput: {
    marginLeft: 10,
    flex: 1,
    fontSize: 15,
    color: "#111",
  },

  banner: {
    marginTop: 22,
    backgroundColor: "#ff7a00",
    borderRadius: 24,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  bannerLeft: {
    flex: 1,
    paddingRight: 10,
  },
  bannerSmall: {
    color: "#ffe0c2",
    fontSize: 13,
    marginBottom: 6,
  },
  bannerTitle: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "800",
  },
  bannerSub: {
    color: "#fff",
    fontSize: 13,
    marginTop: 6,
    lineHeight: 20,
  },
  orderNowBtn: {
    marginTop: 14,
    backgroundColor: "#fff",
    alignSelf: "flex-start",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 14,
  },
  orderNowText: {
    color: "#ff7a00",
    fontWeight: "700",
  },
  bannerImage: {
    width: 110,
    height: 110,
    borderRadius: 18,
  },

  sectionHeader: {
    marginTop: 26,
    marginBottom: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111",
  },
  seeAll: {
    fontSize: 14,
    color: "#ff7a00",
    fontWeight: "600",
  },

  categoriesRow: {
    paddingBottom: 4,
  },
  categoryCard: {
    backgroundColor: "#fff",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignItems: "center",
    marginRight: 12,
    minWidth: 90,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  categoryCardActive: {
    backgroundColor: "#ff7a00",
  },
  categoryIconBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#fff3e8",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  categoryIconBoxActive: {
    backgroundColor: "rgba(255,255,255,0.25)",
  },
  categoryText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
  },
  categoryTextActive: {
    color: "#fff",
  },

  foodCard: {
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },
  foodLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  foodImage: {
    width: 100,
    height: 100,
    borderRadius: 18,
  },
  foodInfo: {
    flex: 1,
    marginLeft: 14,
    justifyContent: "space-between",
  },
  foodName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111",
  },
  foodCategory: {
    marginTop: 4,
    fontSize: 13,
    color: "#777",
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
  },
  ratingText: {
    marginLeft: 6,
    color: "#666",
    fontSize: 14,
    fontWeight: "600",
  },
  foodPrice: {
    marginTop: 10,
    fontSize: 18,
    fontWeight: "800",
    color: "#ff7a00",
  },
  addBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#ff7a00",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 10,
  },

  emptySearchBox: {
    backgroundColor: "#fff",
    borderRadius: 20,
    paddingVertical: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  emptySearchText: {
    fontSize: 15,
    color: "#777",
    fontWeight: "500",
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "flex-end",
  },
  modalBox: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    padding: 18,
    maxHeight: "75%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#111",
  },
  promoCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8f8f8",
    borderRadius: 18,
    padding: 12,
    marginBottom: 12,
  },
  promoImage: {
    width: 72,
    height: 72,
    borderRadius: 14,
  },
  promoInfo: {
    flex: 1,
    marginLeft: 12,
  },
  promoName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111",
  },
  promoCategory: {
    fontSize: 13,
    color: "#777",
    marginTop: 4,
  },
  promoPriceRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },
  promoPrice: {
    fontSize: 16,
    fontWeight: "800",
    color: "#ff7a00",
    marginRight: 10,
  },
  promoOldPrice: {
    fontSize: 13,
    color: "#999",
    textDecorationLine: "line-through",
  },
  promoAddBtn: {
    backgroundColor: "#ff7a00",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  promoAddText: {
    color: "#fff",
    fontWeight: "700",
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  logoutTopBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#ff4444",
    justifyContent: "center",
    alignItems: "center",
  },
});
