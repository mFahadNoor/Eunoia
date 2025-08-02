import { BlurView } from 'expo-blur';
import React, { useEffect } from 'react';
import { Dimensions, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedProps,
  useFrameCallback,
  useSharedValue
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

// --- Noise Generation (Converted to a Reanimated Worklet) ---

const createNoise = () => {
  'worklet';

  const grad3 = [
    { x: 1, y: 1, z: 0 }, { x: -1, y: 1, z: 0 }, { x: 1, y: -1, z: 0 }, { x: -1, y: -1, z: 0 },
    { x: 1, y: 0, z: 1 }, { x: -1, y: 0, z: 1 }, { x: 1, y: 0, z: -1 }, { x: -1, y: 0, z: -1 },
    { x: 0, y: 1, z: 1 }, { x: 0, y: -1, z: 1 }, { x: 0, y: 1, z: -1 }, { x: 0, y: -1, z: -1 },
  ];
  const p_array = [
    151, 160, 137, 91, 90, 15, 131, 13, 201, 95, 96, 53, 194, 233, 7, 225, 140, 36, 103, 30, 69, 142, 8, 99, 37, 240, 21, 10, 23, 190, 6, 148, 247, 120, 234, 75, 0, 26, 197, 62, 94, 252, 219, 203, 117, 35, 11, 32, 57, 177, 33, 88, 237, 149, 56, 87, 174, 20, 125, 136, 171, 168, 68, 175, 74, 165, 71, 134, 139, 48, 27, 166, 77, 146, 158, 231, 83, 111, 229, 122, 60, 211, 133, 230, 220, 105, 92, 41, 55, 46, 245, 40, 244, 102, 143, 54, 65, 25, 63, 161, 1, 216, 80, 73, 209, 76, 132, 187, 208, 89, 18, 169, 200, 196, 135, 130, 116, 188, 159, 86, 164, 100, 109, 198, 173, 186, 3, 64, 52, 217, 226, 250, 124, 123, 5, 202, 38, 147, 118, 126, 255, 82, 85, 212, 207, 206, 59, 227, 47, 16, 58, 17, 182, 189, 28, 42, 223, 183, 170, 213, 119, 248, 152, 2, 44, 154, 163, 70, 221, 153, 101, 155, 167, 43, 172, 9, 129, 22, 39, 253, 19, 98, 108, 110, 79, 113, 224, 232, 178, 185, 112, 104, 218, 246, 97, 228, 251, 34, 242, 193, 238, 210, 144, 12, 191, 179, 162, 241, 81, 51, 145, 235, 249, 14, 239, 107, 49, 192, 214, 31, 181, 199, 106, 157, 184, 84, 204, 176, 115, 121, 50, 45, 127, 4, 150, 254, 138, 236, 205, 93, 222, 114, 67, 29, 24, 72, 243, 141, 128, 195, 78, 66, 215, 61, 156, 180,
  ];
  const perm = new Array(512);
  const gradP = new Array(512);

  const seed = (seed: number) => {
    'worklet';
    if (seed > 0 && seed < 1) seed *= 65536;
    seed = Math.floor(seed);
    if (seed < 256) seed |= seed << 8;
    for (let i = 0; i < 256; i++) {
      let v = i & 1 ? p_array[i] ^ (seed & 255) : p_array[i] ^ ((seed >> 8) & 255);
      perm[i] = perm[i + 256] = v;
      gradP[i] = gradP[i + 256] = grad3[v % 12];
    }
  };

  seed(Math.random());

  const fade = (t: number) => {
    'worklet';
    return t * t * t * (t * (t * 6 - 15) + 10);
  };

  const lerp = (a: number, b: number, t: number) => {
    'worklet';
    return (1 - t) * a + t * b;
  };

  const perlin2 = (x: number, y: number) => {
    'worklet';
    let X = Math.floor(x), Y = Math.floor(y);
    x -= X; y -= Y;
    X &= 255; Y &= 255;
    const n00 = gradP[X + perm[Y]].x * x + gradP[X + perm[Y]].y * y;
    const n01 = gradP[X + perm[Y + 1]].x * x + gradP[X + perm[Y + 1]].y * (y - 1);
    const n10 = gradP[X + 1 + perm[Y]].x * (x - 1) + gradP[X + 1 + perm[Y]].y * y;
    const n11 = gradP[X + 1 + perm[Y + 1]].x * (x - 1) + gradP[X + 1 + perm[Y + 1]].y * (y - 1);
    const u = fade(x);
    return lerp(lerp(n00, n10, u), lerp(n01, n11, u), fade(y));
  };

  return perlin2;
};

// --- Component Interfaces ---
interface Point {
  x: number;
  y: number;
  wave: { x: number; y: number };
}

interface WavesProps {
  lineColor?: string;
  waveSpeedX?: number;
  waveSpeedY?: number;
  waveAmpX?: number;
  waveAmpY?: number;
  xGap?: number;
  yGap?: number;
  style?: any;
}

const AnimatedPath = Animated.createAnimatedComponent(Path);
const { width, height } = Dimensions.get('window');
const hiet = height + 100;
const perlin2 = createNoise();

const Waves: React.FC<WavesProps> = ({
  lineColor = '#444444',
  waveSpeedX = 0.0125,
  waveSpeedY = 0.005,
  waveAmpX = 60,
  waveAmpY = 30,
  xGap = 6,
  yGap = 12,
  style,
}) => {
  const lines = useSharedValue<Point[][]>([]);
  const pathData = useSharedValue('');

  useEffect(() => {
    const oWidth = width + 200;
    const oHeight = hiet + 30;
    const totalLines = Math.ceil(oWidth / xGap);
    const totalPoints = Math.ceil(oHeight / yGap);
    const xStart = (width - xGap * totalLines) / 2;
    const yStart = (hiet - yGap * totalPoints) / 2;

    const newLines: Point[][] = [];
    for (let i = 0; i <= totalLines; i++) {
      const pts: Point[] = [];
      for (let j = 0; j <= totalPoints; j++) {
        pts.push({
          x: xStart + xGap * i,
          y: yStart + yGap * j,
          wave: { x: 0, y: 0 },
        });
      }
      newLines.push(pts);
    }
    lines.value = newLines;
  }, [xGap, yGap]);

  useFrameCallback((frameInfo) => {
    'worklet';
    if (!frameInfo.timeSinceFirstFrame || lines.value.length === 0) return;
    const time = frameInfo.timeSinceFirstFrame;

    const currentLines = lines.value;

    for (const pts of currentLines) {
      for (const p of pts) {
        const move = perlin2(
          (p.x + time * waveSpeedX) * 0.002,
          (p.y + time * waveSpeedY) * 0.0015
        ) * 12;
        p.wave.x = Math.cos(move) * waveAmpX;
        p.wave.y = Math.sin(move) * waveAmpY;
      }
    }

    const moved = (point: Point) => {
      'worklet';
      const x = point.x + point.wave.x;
      const y = point.y + point.wave.y;
      return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
    };

    let newPathData = '';
    for (const points of currentLines) {
      if (points.length === 0) continue;
      let p1 = moved(points[0]);
      newPathData += `M${p1.x},${p1.y} `;
      for (let i = 0; i < points.length; i++) {
        p1 = moved(points[i]);
        newPathData += `L${p1.x},${p1.y} `;
      }
    }
    pathData.value = newPathData;
  });

  const animatedProps = useAnimatedProps(() => {
    'worklet';
    return {
      d: pathData.value,
    };
  });

  return (
    
      // <View style={[styles.container, style]} blurRadius={10}>
        <BlurView intensity={0} tint="light" style={[styles.container, style]}>

        <Svg width={width} height={hiet}>
          <AnimatedPath
            animatedProps={animatedProps}
            stroke={lineColor}
            strokeWidth={.33}
            fill="none"
          />
        </Svg>
        {/* </View> */}
        </BlurView>
    
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor:"transparent",
    position: 'absolute',
    top: 0,
    left: 0,
    margin: 0,
    padding: 0,
    width: '100%',
    height: '100%',
    overflow: 'hidden',
  },
});

export default Waves;
