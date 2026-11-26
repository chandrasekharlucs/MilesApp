// components/RatingStars.js
// Read-only star row. Pass onSelect to make it tappable (for "rate this").
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { TouchableOpacity, View } from "react-native";

export default function RatingStars({
  value = 0,
  size = 16,
  colors,
  onSelect,
  gap = 2,
}) {
  const filledColor = colors?.warning || "#FFB547";
  const emptyColor = colors?.textDisabled || "#3F3F47";

  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap }}>
      {[1, 2, 3, 4, 5].map((i) => {
        const name =
          value >= i - 0.25
            ? "star"
            : value >= i - 0.75
              ? "star-half"
              : "star-border";
        const icon = (
          <MaterialIcons
            name={name}
            size={size}
            color={name === "star-border" ? emptyColor : filledColor}
          />
        );
        return onSelect ? (
          <TouchableOpacity
            key={i}
            onPress={() => onSelect(i)}
            hitSlop={{ top: 6, bottom: 6, left: 2, right: 2 }}
            activeOpacity={0.7}
          >
            {icon}
          </TouchableOpacity>
        ) : (
          <View key={i}>{icon}</View>
        );
      })}
    </View>
  );
}
