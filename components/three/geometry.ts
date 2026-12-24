import * as THREE from 'three';

export type Vec3 = [number, number, number];
export type RGB = string;

export function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function makeLathe(points: Array<[number, number]>, segments = 48): THREE.LatheGeometry {
  return new THREE.LatheGeometry(
    points.map(([r, y]) => new THREE.Vector2(Math.max(0.0001, r), y)),
    segments,
  );
}

export interface FishBodyOptions {
  length: number;
  height: number;
  width: number;
  power?: number;
  segments?: number;
  radialSegments?: number;
  colors: {
    body: string;
    back?: string;
    belly?: string;
    stripe?: string;
    accent?: string;
  };
  fullness?: number;
  ribs?: number;
}

/**
 * Organic fish-like body, lathed around the length axis (X) with baked vertex colors:
 * belly gradient → body → dark back + optional lateral stripe.
 */
export function makeFishBodyGeometry(options: FishBodyOptions): THREE.BufferGeometry {
  const {
    length,
    height,
    width,
    power = 0.58,
    segments = 40,
    radialSegments = 56,
    colors,
    fullness = 0.14,
    ribs = 0,
  } = options;

  const points: THREE.Vector2[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const base = Math.pow(Math.sin(Math.PI * t), power);
    // Slightly fuller head, tapered tail; zero-ish at both ends.
    const skew = 1 + fullness * Math.cos(Math.PI * t) * -1;
    let rib = 1;
    if (ribs > 0) rib += 0.045 * Math.sin(t * Math.PI * ribs) * Math.sin(Math.PI * t);
    const r = Math.max(0.012, base * skew * rib * (width / 2));
    points.push(new THREE.Vector2(r, (t - 0.5) * length));
  }

  const geometry = new THREE.LatheGeometry(points, radialSegments);
  geometry.rotateZ(-Math.PI / 2);
  geometry.scale(1, height / width, 1);
  geometry.computeVertexNormals();

  const pos = geometry.getAttribute('position');
  const colorAttr = new Float32Array(pos.count * 3);
  const cBelly = new THREE.Color(colors.belly ?? colors.body);
  const cBody = new THREE.Color(colors.body);
  const cBack = new THREE.Color(colors.back ?? colors.body);
  const cStripe = new THREE.Color(colors.stripe ?? colors.accent ?? colors.back ?? colors.body);
  const tmp = new THREE.Color();
  const tmp2 = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const t = clamp01(y / height + 0.5);
    // Belly (0) → body (0.42) → back (1)
    if (t < 0.44) {
      tmp.copy(cBelly).lerp(cBody, smoothstep(0.04, 0.44, t));
    } else {
      tmp.copy(cBody).lerp(cBack, smoothstep(0.44, 0.96, t));
    }
    if (colors.stripe) {
      const band =
        smoothstep(0.49, 0.535, t) * (1 - smoothstep(0.575, 0.62, t)) *
        (0.45 + 0.55 * (1 - smoothstep(-0.2, 0.45, x / length)));
      tmp2.copy(tmp).lerp(cStripe, band * 0.9);
      tmp.copy(tmp2);
    }
    colorAttr[i * 3] = tmp.r;
    colorAttr[i * 3 + 1] = tmp.g;
    colorAttr[i * 3 + 2] = tmp.b;
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colorAttr, 3));
  return geometry;
}

/** Soft plastic bait with subtle ribbing and tail-side gradient. */
export function makeSoftBodyGeometry(options: FishBodyOptions): THREE.BufferGeometry {
  return makeFishBodyGeometry({ ...options, power: 0.66, fullness: 0.06 });
}

/** Fan-shaped tail fin extruded with rounded edges; points toward -X. */
export function makeTailGeometry(scale = 1, depth = 0.06): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.quadraticCurveTo(-0.16, 0.34, -0.66, 0.62);
  s.quadraticCurveTo(-0.48, 0.28, -0.38, 0.06);
  s.quadraticCurveTo(-0.5, 0.02, -0.48, 0.0);
  s.quadraticCurveTo(-0.5, -0.02, -0.38, -0.06);
  s.quadraticCurveTo(-0.48, -0.28, -0.66, -0.62);
  s.quadraticCurveTo(-0.16, -0.34, 0, 0);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelSize: 0.025,
    bevelThickness: 0.025,
    bevelSegments: 2,
    curveSegments: 12,
  });
  geo.translate(0, 0, -depth / 2);
  geo.scale(scale, scale, 1);
  return geo;
}

/** Small dorsal / adipose fin. */
export function makeFinGeometry(scale = 1, depth = 0.05): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0.32, 0);
  s.quadraticCurveTo(0.2, 0.34, -0.1, 0.46);
  s.quadraticCurveTo(-0.14, 0.2, -0.32, 0);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelSize: 0.02,
    bevelThickness: 0.02,
    bevelSegments: 2,
    curveSegments: 10,
  });
  geo.translate(0, 0, -depth / 2);
  geo.scale(scale, scale, 1);
  return geo;
}

export interface SpoonGeometryOptions {
  length: number;
  width: number;
  bend?: number;
  twist?: number;
  cup?: number;
  skew?: number;
  bands?: number;
  colors: {
    body: string;
    back?: string;
    belly?: string;
    stripe?: string;
    accent?: string;
    detail?: string;
  };
  uSegments?: number;
  vSegments?: number;
}

/**
 * Parametric curved metal blade (spoons & spinner blades) with vertex-color finish.
 * Spans Y vertically, X width, Z curvature.
 */
export function makeSpoonGeometry(options: SpoonGeometryOptions): THREE.BufferGeometry {
  const {
    length,
    width,
    bend = 0.3,
    twist = 0.22,
    cup = 0.22,
    skew = 0.3,
    bands = 0,
    colors,
    uSegments = 20,
    vSegments = 44,
  } = options;

  const cols = uSegments + 1;
  const rows = vSegments + 1;
  const positions: number[] = [];
  const uvs: number[] = [];
  const colorArr: number[] = [];
  const indices: number[] = [];

  const cEdge = new THREE.Color(colors.back ?? colors.body);
  const cBody = new THREE.Color(colors.body);
  const cBright = new THREE.Color(colors.belly ?? colors.accent ?? '#ffffff');
  const cStripe = new THREE.Color(colors.stripe ?? colors.accent ?? colors.body);
  const cBand = new THREE.Color(colors.accent ?? colors.belly ?? '#ffffff');
  const tmp = new THREE.Color();

  for (let j = 0; j < rows; j++) {
    const v = j / vSegments; // 0 bottom → 1 top
    const vv = v * 2 - 1;
    for (let i = 0; i < cols; i++) {
      const u = i / uSegments;
      const uu = u * 2 - 1;
      const env = Math.pow(Math.sin(Math.PI * v), 0.58) * (1 - skew * 0.5 + skew * v);
      const halfW = (width / 2) * env;
      const x = uu * halfW;
      const y = (v - 0.5) * length;
      const cupZ = cup * (uu * uu - 0.32) * env;
      const bendZ = bend * Math.sin(vv * Math.PI * 1.08);
      const z = cupZ + bendZ + twist * 0.35 * uu * env;
      positions.push(x, y, z);
      uvs.push(u, v);

      // Metallic sheen: bright ridge, darker edges, optional painted stripes near edges.
      const ridge = 1 - Math.abs(uu);
      tmp.copy(cEdge).lerp(cBody, smoothstep(0.0, 0.45, ridge));
      tmp.lerp(cBright, smoothstep(0.45, 1.0, ridge) * 0.75);
      if (bands > 0 && colors.stripe) {
        const stripeMask = Math.pow(Math.abs(Math.sin(v * Math.PI * bands)), 8) * smoothstep(0.4, 0.95, Math.abs(uu));
        tmp.lerp(cStripe, stripeMask * 0.9);
      }
      if (colors.accent) {
        const band = smoothstep(0.86, 0.92, v) * (1 - smoothstep(0.96, 1, v));
        tmp.lerp(cBand, band * 0.5);
      }
      colorArr.push(tmp.r, tmp.g, tmp.b);
    }
  }

  for (let j = 0; j < vSegments; j++) {
    for (let i = 0; i < uSegments; i++) {
      const a = j * cols + i;
      const b = a + 1;
      const c = a + cols;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colorArr, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function makeTube(
  points: Vec3[],
  radius: number,
  tubularSegments = 36,
  radialSegments = 8,
  closed = false,
): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3(
    points.map((p) => new THREE.Vector3(...p)),
    closed,
    'catmullrom',
    0.45,
  );
  return new THREE.TubeGeometry(curve, tubularSegments, radius, radialSegments, closed);
}

/** Curved wire/hook path. kind: regular J hook, offset EWG, or small treble branch. */
export function makeHookGeometry(kind: 'j' | 'offset' = 'j', thickness = 1): THREE.TubeGeometry {
  const r = 0.055 * thickness;
  if (kind === 'offset') {
    return makeTube(
      [
        [0.0, 0.3, 0.1],
        [0.0, 0.32, -0.02],
        [0.0, 0.05, -0.1],
        [0.0, -0.28, -0.08],
        [0.0, -0.46, 0.08],
        [0.0, -0.38, 0.27],
        [0.0, -0.18, 0.3],
        [0.0, -0.06, 0.2],
      ],
      r,
      44,
      8,
    );
  }
  return makeTube(
    [
      [0.0, 0.36, 0.0],
      [0.0, 0.1, 0.0],
      [0.0, -0.25, 0.01],
      [0.0, -0.46, 0.08],
      [0.0, -0.52, 0.22],
      [0.0, -0.42, 0.34],
      [0.0, -0.25, 0.35],
      [0.0, -0.13, 0.27],
    ],
    r,
    40,
    8,
  );
}

/** Treble hook branch (one of three). Points: ring origin → bend → upturned point. */
export function makeTrebleBranchGeometry(scale = 1): THREE.TubeGeometry {
  return makeTube(
    [
      [0, 0, 0],
      [0, -0.22 * scale, 0.02 * scale],
      [0, -0.44 * scale, 0.12 * scale],
      [0, -0.56 * scale, 0.26 * scale],
      [0, -0.56 * scale, 0.4 * scale],
      [0, -0.44 * scale, 0.47 * scale],
    ],
    0.032 * scale,
    24,
    6,
  );
}

/** Rounded paddle tail for soft swimbaits (vertical blade, extends toward -X). */
export function makePaddleGeometry(scale = 1, depth = 0.09): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0.08, 0);
  s.bezierCurveTo(-0.08, 0.34, -0.62, 0.58, -0.86, 0.32);
  s.bezierCurveTo(-0.98, 0.16, -0.98, -0.16, -0.86, -0.32);
  s.bezierCurveTo(-0.62, -0.58, -0.08, -0.34, 0.08, 0);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelSize: 0.035,
    bevelThickness: 0.035,
    bevelSegments: 3,
    curveSegments: 18,
  });
  geo.translate(0, 0, -depth / 2);
  geo.scale(scale, scale, 1);
  return geo;
}

/** Smooth coil (for lines / rigs) as a tube. */
export function makeCoilGeometry(radius: number, tube: number, turns = 2.2, flatten = 0.55): THREE.TubeGeometry {
  const pts: Vec3[] = [];
  const steps = 56;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = t * Math.PI * 2 * turns;
    const r = radius * (0.92 + 0.08 * Math.sin(t * Math.PI));
    pts.push([Math.cos(angle) * r, Math.sin(angle) * r * flatten, Math.sin(angle * 0.5) * 0.05]);
  }
  return makeTube(pts, tube, 96, 8);
}
