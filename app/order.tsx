import { router, useLocalSearchParams } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import products from "../data/products.json";

const imageMap = {
  pizza1: require("../assets/images/pizza.jpg"),
  pizza2: require("../assets/images/pizza.jpg"),
  pizza3: require("../assets/images/pizza.jpg"),
};

export default function OrderScreen() {
  const params = useLocalSearchParams();
  const productId =
    typeof params.productId === "string" ? params.productId : "";

  const product = products.find((item) => item.id === productId);

  const [selectedSize, setSelectedSize] = useState(
    product?.sizes?.[product.sizes.length - 1] ?? null,
  );
  const [selectedAddons, setSelectedAddons] = useState([]);
  const [quantity, setQuantity] = useState(1);

  if (!product || !selectedSize) {
    return (
      <View style={styles.center}>
        <Text style={styles.notFoundText}>Không tìm thấy sản phẩm</Text>
      </View>
    );
  }

  const toggleAddon = (addon) => {
    const existed = selectedAddons.some((item) => item.id === addon.id);

    if (existed) {
      setSelectedAddons((prev) => prev.filter((item) => item.id !== addon.id));
    } else {
      setSelectedAddons((prev) => [...prev, addon]);
    }
  };

  const totalPrice = useMemo(() => {
    const addonTotal = selectedAddons.reduce(
      (sum, item) => sum + item.price,
      0,
    );
    return (selectedSize.price + addonTotal) * quantity;
  }, [selectedSize, selectedAddons, quantity]);

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
      >
        <View style={styles.imageWrap}>
          <Image
            source={imageMap[product.image] || imageMap.pizza1}
            style={styles.mainImage}
          />

          <TouchableOpacity
            style={styles.closeBtn}
            onPress={() => router.back()}
          >
            <Text style={styles.closeText}>✕</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.infoBox}>
          <Text style={styles.name}>{product.name}</Text>
          <Text style={styles.desc}>{product.description}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Size</Text>

          {product.sizes.map((size) => {
            const selected = selectedSize.id === size.id;

            return (
              <TouchableOpacity
                key={size.id}
                style={styles.optionRow}
                onPress={() => setSelectedSize(size)}
              >
                <View style={styles.optionLeft}>
                  <View
                    style={[
                      styles.radioOuter,
                      selected && styles.radioOuterActive,
                    ]}
                  >
                    {selected && <View style={styles.radioInner} />}
                  </View>

                  <Text style={styles.optionText}>{size.name}</Text>
                </View>

                <Text style={styles.optionPrice}>${size.price.toFixed(2)}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Choose Add Ons</Text>

          {product.addons.map((addon) => {
            const checked = selectedAddons.some((item) => item.id === addon.id);

            return (
              <TouchableOpacity
                key={addon.id}
                style={styles.optionRow}
                onPress={() => toggleAddon(addon)}
              >
                <View style={styles.optionLeft}>
                  <View
                    style={[styles.checkBox, checked && styles.checkBoxActive]}
                  >
                    {checked && <Text style={styles.checkMark}>✓</Text>}
                  </View>

                  <Text style={styles.optionText}>{addon.name}</Text>
                </View>

                <Text style={styles.optionPrice}>
                  ${addon.price.toFixed(2)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.bottomRow}>
          <View style={styles.qtyWrap}>
            <TouchableOpacity
              style={styles.qtyBtn}
              onPress={() => {
                if (quantity > 1) setQuantity(quantity - 1);
              }}
            >
              <Text style={styles.qtyBtnText}>−</Text>
            </TouchableOpacity>

            <Text style={styles.qtyValue}>{quantity}</Text>

            <TouchableOpacity
              style={styles.qtyBtn}
              onPress={() => setQuantity(quantity + 1)}
            >
              <Text style={styles.qtyBtnText}>+</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.addCartBtn}
            onPress={() => router.push("/cart")}
          >
            <Text style={styles.addCartText}>
              Add (${totalPrice.toFixed(2)})
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#f4f4f4",
  },
  container: {
    flex: 1,
  },
  content: {
    paddingBottom: 24,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
  },
  notFoundText: {
    fontSize: 18,
    color: "#333",
  },

  imageWrap: {
    width: "100%",
    height: 260,
    backgroundColor: "#ddd",
    position: "relative",
  },
  mainImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  closeBtn: {
    position: "absolute",
    top: 12,
    left: 12,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(0,0,0,0.35)",
    alignItems: "center",
    justifyContent: "center",
  },
  closeText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
  },

  infoBox: {
    backgroundColor: "#ffffff",
    padding: 16,
    marginBottom: 10,
  },
  name: {
    fontSize: 21,
    fontWeight: "700",
    color: "#333",
    marginBottom: 8,
  },
  desc: {
    fontSize: 15,
    color: "#555",
    lineHeight: 24,
  },

  section: {
    backgroundColor: "#ffffff",
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#555",
    backgroundColor: "#ededed",
    paddingHorizontal: 16,
    paddingVertical: 10,
  },

  optionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#efefef",
  },
  optionLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 10,
  },

  radioOuter: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: "#cfcfcf",
    marginRight: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  radioOuterActive: {
    borderColor: "#7ac943",
  },
  radioInner: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: "#7ac943",
  },

  checkBox: {
    width: 26,
    height: 26,
    borderWidth: 2,
    borderColor: "#d0d0d0",
    marginRight: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
  },
  checkBoxActive: {
    backgroundColor: "#7ac943",
    borderColor: "#7ac943",
  },
  checkMark: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },

  optionText: {
    fontSize: 16,
    color: "#444",
  },
  optionPrice: {
    fontSize: 16,
    fontWeight: "700",
    color: "#7ac943",
  },

  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingTop: 8,
    gap: 12,
  },
  qtyWrap: {
    flexDirection: "row",
    alignItems: "center",
  },
  qtyBtn: {
    width: 48,
    height: 40,
    borderRadius: 4,
    backgroundColor: "#666",
    alignItems: "center",
    justifyContent: "center",
  },
  qtyBtnText: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "700",
    lineHeight: 30,
  },
  qtyValue: {
    minWidth: 40,
    textAlign: "center",
    fontSize: 22,
    fontWeight: "600",
    color: "#333",
  },
  addCartBtn: {
    flex: 1,
    height: 40,
    borderRadius: 4,
    backgroundColor: "#7ac943",
    alignItems: "center",
    justifyContent: "center",
  },
  addCartText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
  },
});
