import { BlendMode, ImageFormat, Skia, TileMode, vec } from "@shopify/react-native-skia";
import { File, Paths } from "expo-file-system";
import { normalizeFileUri } from "./imageCompression";

// ---- tuning knobs ----
const MAX_SIZE = 2048;
const SOFTNESS = 0.0012;        // blur radius as fraction of size, the main polaroidy softness effect
const BLOOM_STRENGTH = 0.5;     // 0..1 white glow around highlights
const BLOOM_RADIUS = 0.02;      // fraction of size
const GRAIN_AMOUNT = 0.06;      // keep low, instant film is smooth
const VIGNETTE_DARKNESS = 0.5; // 0..1

// cyan/green lifted shadows, warm yellow highlights, low saturation
const POLAROID_MATRIX = [
  0.88, 0.10, 0.02, 0, 0.04,
  0.06, 0.80, 0.06, 0, 0.09,
  0.04, 0.10, 0.62, 0, 0.11,
  0, 0, 0, 1, 0,
];

// keeps only bright areas, white-ish (slightly warm) darker becomes black,
// which Screen blending ignores.
const BLOOM_MATRIX = [
  0.6, 1.18, 0.22, 0, -1.4,
  0.6, 1.18, 0.22, 0, -1.4,
  0.55, 1.1, 0.2, 0, -1.35,
  0, 0, 0, 1, 0,
];

const GRAIN = Skia.RuntimeEffect.Make(`
  uniform float amount;
  uniform float seed;
  uniform float grainSize;

  float hash(float2 p) {
    return fract(sin(dot(p, float2(12.9898, 78.233)) + seed) * 43758.5453);
  }

  half4 main(float2 xy) {
    float n = hash(floor(xy / grainSize)) - 0.5;
    return half4(half3(0.5 + n * amount), 1.0);
  }
`)!;

export async function applyFilmLook(uri: string) {
  const data = await Skia.Data.fromURI(normalizeFileUri(uri));
  const src = Skia.Image.MakeImageFromEncoded(data);
  if (!src) throw new Error("Could not decode photo");

  // centre square crop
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

  // 1. base image: polaroid colour + softness
  const soft = out * SOFTNESS;
  const base = Skia.Paint();
  base.setColorFilter(Skia.ColorFilter.MakeMatrix(POLAROID_MATRIX));
  base.setImageFilter(Skia.ImageFilter.MakeBlur(soft, soft, TileMode.Clamp, null));
  canvas.drawImageRect(src, srcRect, dstRect, base);

  // 2. bloom: highlights -> blur -> screen on top (creamy blown-out whites)
  const bloomBlur = out * BLOOM_RADIUS;
  const bloom = Skia.Paint();
  bloom.setImageFilter(
    Skia.ImageFilter.MakeBlur(
      bloomBlur,
      bloomBlur,
      TileMode.Decal,
      Skia.ImageFilter.MakeColorFilter(Skia.ColorFilter.MakeMatrix(BLOOM_MATRIX), null)
    )
  );
  bloom.setBlendMode(BlendMode.Screen);
  bloom.setAlphaf(BLOOM_STRENGTH);
  canvas.drawImageRect(src, srcRect, dstRect, bloom);

  // 3. uneven, warm-tinted vignette (slightly off-centre, like uneven development)
  const vignette = Skia.Paint();
  vignette.setShader(
    Skia.Shader.MakeRadialGradient(
      vec(out * 0.48, out * 0.46),
      out * 0.75,
      [Skia.Color("rgba(30,20,10,0)"), Skia.Color(`rgba(30,20,10,${VIGNETTE_DARKNESS})`)],
      [0.4, 1],
      TileMode.Clamp
    )
  );
  canvas.drawRect(dstRect, vignette);

  // 4. very light grain
  const grain = Skia.Paint();
  grain.setShader(GRAIN.makeShader([GRAIN_AMOUNT, Math.random() * 100, out / 600]));
  grain.setBlendMode(BlendMode.Overlay);
  canvas.drawRect(dstRect, grain);

  surface.flush();
  const bytes = surface.makeImageSnapshot().encodeToBytes(ImageFormat.JPEG, 90);

  const file = new File(Paths.cache, `crumb-${Date.now()}.jpg`);
  file.write(bytes);
  return { uri: file.uri, width: out, height: out };
}