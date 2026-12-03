import {
  areas,
  componentsPerVertex,
  createBuildingMesh,
  createProjection,
  type Camera,
  type InspectionArea,
  type ModelView,
} from "./inspectionGeometry";

const vertexSource = `
  attribute vec3 a_position;
  attribute vec3 a_color;
  attribute vec3 a_material;
  uniform mat4 u_projection;
  uniform float u_area;
  uniform vec3 u_accent;
  varying vec3 v_color;

  void main() {
    float tint = a_material.y == u_area ? a_material.z : 0.0;
    v_color = min(mix(a_color, u_accent, tint) * a_material.x, 1.0);
    gl_Position = u_projection * vec4(a_position, 1.0);
  }
`;

const fragmentSource = `
  precision mediump float;
  varying vec3 v_color;

  void main() {
    gl_FragColor = vec4(v_color, 1.0);
  }
`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
}

export function createBuildingRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true, depth: true });
  if (!gl?.getContextAttributes()?.depth) return null;

  const vertex = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();
  const buffer = gl.createBuffer();

  if (vertex && fragment && program) {
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
  }
  if (vertex) gl.deleteShader(vertex);
  if (fragment) gl.deleteShader(fragment);
  if (!program || !buffer || !gl.getProgramParameter(program, gl.LINK_STATUS)) {
    if (program) gl.deleteProgram(program);
    if (buffer) gl.deleteBuffer(buffer);
    return null;
  }

  const mesh = createBuildingMesh();
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, mesh.vertices, gl.STATIC_DRAW);

  const stride = componentsPerVertex * Float32Array.BYTES_PER_ELEMENT;
  for (const [index, name] of ["a_position", "a_color", "a_material"].entries()) {
    const attribute = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(attribute);
    gl.vertexAttribPointer(attribute, 3, gl.FLOAT, false, stride, index * 3 * Float32Array.BYTES_PER_ELEMENT);
  }
  const projection = gl.getUniformLocation(program, "u_projection");
  const selectedArea = gl.getUniformLocation(program, "u_area");
  const accent = gl.getUniformLocation(program, "u_accent");

  // Resolve overlapping geometry per pixel, including long slabs and narrow mullions.
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  gl.clearColor(0, 0, 0, 0);

  return {
    draw(camera: Camera, area: InspectionArea, mode: ModelView) {
      if (gl.isContextLost()) return false;
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix4fv(projection, false, createProjection(camera).matrix);
      gl.uniform1f(selectedArea, areas.indexOf(area));
      if (area === "electrical") gl.uniform3f(accent, 242 / 255, 177 / 255, 96 / 255);
      else gl.uniform3f(accent, 80 / 255, 147 / 255, 233 / 255);
      gl.drawArrays(gl.TRIANGLES, 0, mode === "exterior" ? mesh.exteriorCount : mesh.sectionCount);
      return true;
    },
    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}
