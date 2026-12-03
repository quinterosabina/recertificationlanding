type Point = readonly [number, number, number];
export type InspectionArea = "structure" | "electrical" | "site";
export type ModelView = "section" | "exterior";
type Color = readonly [number, number, number];

interface Face {
  points: Point[];
  normal: Point;
  color: Color;
  area?: InspectionArea;
  exterior?: boolean;
}

export const areas: InspectionArea[] = ["structure", "electrical", "site"];

export const markers: Record<InspectionArea, Point> = {
  structure: [-1.95, 3.22, 1.48],
  electrical: [1.14, 0.91, 1.99],
  site: [3.65, 0.81, 2.46],
};

const colors = {
  foundation: [119, 137, 155],
  concrete: [185, 193, 202],
  steel: [113, 135, 153],
  glass: [71, 119, 152],
  glassLight: [105, 151, 178],
  ground: [186, 200, 212],
  paint: [236, 242, 248],
  asphalt: [105, 126, 146],
  copper: [188, 126, 81],
  amber: [242, 177, 96],
} satisfies Record<string, Color>;

const faces: Face[] = [];

function box(
  [x, y, z]: Point,
  [width, height, length]: Point,
  color: Color,
  area?: InspectionArea,
  exterior?: boolean,
) {
  const x1 = x - width / 2;
  const x2 = x + width / 2;
  const y1 = y - height / 2;
  const y2 = y + height / 2;
  const z1 = z - length / 2;
  const z2 = z + length / 2;
  const corners: Point[] = [
    [x1, y1, z1], [x2, y1, z1], [x2, y2, z1], [x1, y2, z1],
    [x1, y1, z2], [x2, y1, z2], [x2, y2, z2], [x1, y2, z2],
  ];
  const sides: { indices: number[]; normal: Point }[] = [
    { indices: [4, 5, 6, 7], normal: [0, 0, 1] },
    { indices: [1, 0, 3, 2], normal: [0, 0, -1] },
    { indices: [5, 1, 2, 6], normal: [1, 0, 0] },
    { indices: [0, 4, 7, 3], normal: [-1, 0, 0] },
    { indices: [7, 6, 2, 3], normal: [0, 1, 0] },
    { indices: [0, 1, 5, 4], normal: [0, -1, 0] },
  ];
  for (const { indices, normal } of sides) {
    faces.push({ points: indices.map((index) => corners[index]), normal, color, area, exterior });
  }
}

box([0.32, -0.18, 0.36], [8.1, 0.3, 5.83], colors.foundation);
box([0.32, 0.025, 0.36], [7.89, 0.11, 5.62], colors.ground);
box([0.6, 0.092, 2.33], [6.72, 0.02, 1.33], colors.asphalt);
for (const x of [-2.43, -1.45, -0.47, 0.51, 1.49, 2.47]) {
  box([x, 0.109, 2.43], [0.027, 0.016, 0.96], colors.paint);
}
box([0.04, 0.107, 1.94], [5.03, 0.017, 0.028], colors.paint);
for (const z of [2.05, 2.22, 2.39, 2.56, 2.73]) {
  box([3.14, 0.107, z], [0.53, 0.017, 0.07], colors.paint);
}
box([-3.12, 0.14, 0.0], [0.64, 0.13, 3.7], colors.concrete);
box([-2.8, 0.2, 0.0], [0.046, 0.026, 3.7], colors.paint);
box([-0.15, 0.22, -0.37], [4.69, 0.21, 3.44], colors.concrete);
box([-0.15, 0.38, -0.37], [4.81, 0.17, 3.53], colors.concrete, "structure");

// The front bays are open so the floor plates and framing are visible.
for (const y of [1.6, 2.82, 4.04]) {
  box([-0.15, y, -0.37], [4.82, 0.16, 3.53], colors.concrete, "structure");
  box([-0.15, y - 0.12, 1.25], [4.61, 0.14, 0.22], colors.steel, "structure");
  box([2.12, y - 0.12, -0.37], [0.22, 0.14, 3.23], colors.steel, "structure");
  box([-0.15, y - 0.62, -1.98], [4.48, 1.05, 0.15], colors.glass);
  for (const x of [-1.88, -1.26, -0.64, -0.02, 0.6, 1.22, 1.84]) {
    box([x, y - 0.62, -1.888], [0.065, 1.08, 0.04], colors.steel);
  }
  box([-2.37, y - 0.62, -1.19], [0.12, 1.05, 1.32], colors.glassLight);
  box([-2.298, y - 0.62, -1.28], [0.04, 1.06, 0.05], colors.steel);

  // Glazing and mullions close the exposed bays when the exterior is selected.
  box([-0.14, y - 0.61, 1.33], [4.59, 1.07, 0.05], colors.glass, undefined, true);
  for (const [index, x] of [-2.04, -1.41, -0.78, -0.15, 0.48, 1.11, 1.74].entries()) {
    const glass = index % 3 === 1 ? colors.glassLight : colors.glass;
    box([x, y - 0.61, 1.39], [0.59, 0.99, 0.064], glass, undefined, true);
    box([x + 0.315, y - 0.61, 1.43], [0.041, 1.05, 0.039], colors.steel, undefined, true);
  }
  for (const [x, direction] of [[-2.48, -1], [2.25, 1]]) {
    box([x - direction * 0.06, y - 0.61, -0.37], [0.05, 1.07, 3.21], colors.glass, undefined, true);
    for (const [index, z] of [-1.66, -1.04, -0.42, 0.20, 0.82].entries()) {
      const glass = index % 3 === 0 ? colors.glassLight : colors.glass;
      box([x, y - 0.61, z], [0.064, 0.99, 0.576], glass, undefined, true);
      box([x + direction * 0.04, y - 0.61, z + 0.31], [0.039, 1.05, 0.04], colors.steel, undefined, true);
    }
    box([x + direction * 0.05, y - 0.32, -0.37], [0.035, 0.038, 3.18], colors.concrete, undefined, true);
  }
  box([-0.14, y - 0.32, 1.439], [4.47, 0.038, 0.035], colors.concrete, undefined, true);
}
for (const x of [-2.36, -0.14, 2.13]) {
  for (const z of [-1.98, 1.25]) {
    box([x, 2.2, z], [0.19, 3.66, 0.19], colors.concrete, "structure");
  }
}
box([-0.15, 4.18, -2.06], [4.83, 0.14, 0.16], colors.steel);
box([2.19, 4.18, -0.46], [0.16, 0.14, 3.04], colors.steel);
box([1.08, 4.33, 0.28], [1.36, 0.37, 0.85], colors.steel);
for (const x of [0.66, 0.94, 1.22, 1.5]) {
  box([x, 4.514, 0.28], [0.032, 0.026, 0.73], colors.foundation);
}

// Service disconnect and the conduit entering the first floor.
box([1.09, 0.79, 1.62], [0.73, 0.68, 0.36], colors.steel, "electrical");
box([1.09, 0.79, 1.825], [0.64, 0.59, 0.05], colors.glassLight, "electrical");
box([1.31, 0.78, 1.861], [0.042, 0.16, 0.021], colors.copper, "electrical");
for (const x of [0.92, 1.07, 1.22]) {
  box([x, 1.33, 1.61], [0.044, 0.44, 0.044], colors.copper, "electrical");
  box([x, 1.55, 1.38], [0.045, 0.045, 0.46], colors.copper, "electrical");
}

// Site rail and a parking-area light.
for (const z of [0.66, 1.29, 1.92, 2.55]) {
  box([3.74, 0.39, z], [0.053, 0.61, 0.053], colors.steel, "site");
}
for (const y of [0.36, 0.64]) {
  box([3.74, y, 1.61], [0.045, 0.045, 1.95], colors.steel, "site");
}
box([3.27, 0.78, 1.18], [0.045, 1.36, 0.045], colors.steel, "site");
box([3.06, 1.47, 1.18], [0.45, 0.055, 0.09], colors.amber, "site");

export interface Camera {
  yaw: number;
  pitch: number;
  width: number;
  height: number;
}

export const initialView = { yaw: 0.59, pitch: 0.46 };
export const rotationLimit = 0.92;

const bounds: Point[] = [
  [-3.73, -0.33, -2.56], [4.37, -0.33, -2.56],
  [-3.73, -0.33, 3.28], [4.37, -0.33, 3.28],
  [-2.57, 4.25, -2.17], [2.3, 4.25, -2.17],
  [-2.57, 4.25, 1.47], [2.33, 4.25, 1.47],
  [0.4, 4.53, -0.15], [1.76, 4.53, 0.71],
];

export function createProjection({ yaw, pitch, width, height }: Camera) {
  const sinYaw = Math.sin(yaw);
  const cosYaw = Math.cos(yaw);
  const sinPitch = Math.sin(pitch);
  const cosPitch = Math.cos(pitch);
  const project = ([x, y, z]: Point) => ({
    x: x * cosYaw - z * sinYaw,
    y: (x * sinYaw + z * cosYaw) * sinPitch - y * cosPitch,
  });
  const outline = bounds.map(project);
  const minX = Math.min(...outline.map(({ x }) => x));
  const maxX = Math.max(...outline.map(({ x }) => x));
  const minY = Math.min(...outline.map(({ y }) => y));
  const maxY = Math.max(...outline.map(({ y }) => y));
  const padding = Math.min(width * 0.05, 32);
  const scale = Math.min((width - padding * 2) / (maxX - minX), (height - padding * 2) / (maxY - minY));

  const point = (vertex: Point) => {
    const { x, y } = project(vertex);
    return {
      x: (width + (2 * x - minX - maxX) * scale) / 2,
      y: (height + (2 * y - minY - maxY) * scale) / 2,
    };
  };

  const horizontal = 2 * scale / Math.max(1, width);
  const vertical = 2 * scale / Math.max(1, height);
  // WebGL's nearer depth values are lower. Use the opposite of the camera-facing axis.
  const depthScale = -1 / 8;
  const matrix = new Float32Array([
    cosYaw * horizontal, -sinYaw * sinPitch * vertical, sinYaw * cosPitch * depthScale, 0,
    0, cosPitch * vertical, sinPitch * depthScale, 0,
    -sinYaw * horizontal, -cosYaw * sinPitch * vertical, cosYaw * cosPitch * depthScale, 0,
    -(minX + maxX) * horizontal / 2, (minY + maxY) * vertical / 2, 0, 1,
  ]);

  return { point, matrix };
}

export const componentsPerVertex = 9;

export function createBuildingMesh() {
  const baseFaces = faces.filter(({ exterior }) => !exterior);
  const exteriorFaces = faces.filter(({ exterior }) => exterior);
  const vertices: number[] = [];
  for (const face of [...baseFaces, ...exteriorFaces]) {
    const [nx, ny, nz] = face.normal;
    const light = 0.86 - nx * 0.12 + ny * 0.21 + nz * 0.025;
    const area = face.area ? areas.indexOf(face.area) : -1;
    const tint = face.area === "structure" ? (ny === 1 ? 0.19 : 0.39) : 0.56;
    for (const index of [0, 1, 2, 0, 2, 3]) {
      vertices.push(...face.points[index], ...face.color.map((channel) => channel / 255), light, area, tint);
    }
  }
  return {
    vertices: new Float32Array(vertices),
    sectionCount: baseFaces.length * 6,
    exteriorCount: faces.length * 6,
  };
}
