
import { Image, Platform } from "react-native";

function WebImage({ source, style, resizeMode = "cover", ...rest }) {
  const imgStyle = {
    ...style,
    objectFit: resizeMode,
    display: "block",
  };

  const src = source?.uri ?? source;

  const RawImg = "img";
  return <RawImg src={src} style={imgStyle} {...rest} />;
}

function NativeImage({ source, style, resizeMode = "cover", ...rest }) {
  return (
    <Image source={source} style={style} resizeMode={resizeMode} {...rest} />
  );
}

const AppImage = Platform.select({
  web: WebImage,
  default: NativeImage,
});

export default AppImage;
