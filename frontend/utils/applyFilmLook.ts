import { ImageFormat, Skia, TileMode, vec } from "@shopify/react-native-skia";
import { File, Paths } from "expo-file-system";

const FILM_MATRIX = [
  0.9,  0.15, 0.05, 0, 0.04,
  0.05, 0.85, 0.1,  0, 0.03,
  0.05, 0.1,  0.7,  0, 0.06,
  0,    0,    0,    1, 0,
];

const MAX_SIZE = 2048;

export async function applyFilmLook(uri: string) {
  const data = await Skia.Data.fromURI(uri);
  const src = Skia.Image.MakeImageFromEncoded(data);
  if (!src) throw new Error("Could not decode photo");

  const side = Math.min(src.width(), src.height());
  const srcRect = Skia.XYWHRect(
    (src.width() - side) / 2,
    (src.height() - side) / 2,
    side,
    side
  );
  const out = Math.min(side, MAX_SIZE);
  const dstRect = Skia.XYWHRect(0, 0, out, out);

  const surface = Skia.Surface.MakeOffscreen(out, out);
  if (!surface) throw new Error("Could not create surface");
  const canvas = surface.getCanvas();

  const paint = Skia.Paint();
  paint.setColorFilter(Skia.ColorFilter.MakeMatrix(FILM_MATRIX));
  canvas.drawImageRect(src, srcRect, dstRect, paint);

  const vignette = Skia.Paint();
  vignette.setShader(
    Skia.Shader.MakeRadialGradient(
      vec(out / 2, out / 2),
      out * 0.75,
      [Skia.Color("rgba(0,0,0,0)"), Skia.Color("rgba(0,0,0,0.35)")],
      [0.55, 1],
      TileMode.Clamp
    )
  );
  canvas.drawRect(dstRect, vignette);

  surface.flush();
  const bytes = surface.makeImageSnapshot().encodeToBytes(ImageFormat.JPEG, 90);

  const file = new File(Paths.cache, `crumb-${Date.now()}.jpg`);
  file.write(bytes);

  return { uri: file.uri, width: out, height: out };
}