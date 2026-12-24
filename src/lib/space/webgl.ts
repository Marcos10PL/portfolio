type Program = {
  use: () => void;
  uniform: (name: string) => WebGLUniformLocation | null;
  attribute: (name: string, buffer: WebGLBuffer, size: number) => void;
  dispose: () => void;
};

export function createProgram(
  gl: WebGLRenderingContext,
  vertex: string,
  fragment: string,
): Program {
  const program = gl.createProgram();

  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (
      !gl.getShaderParameter(shader, gl.COMPILE_STATUS) &&
      !gl.isContextLost()
    ) {
      console.error(gl.getShaderInfoLog(shader));
    }
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);

  const uniforms = new Map<string, WebGLUniformLocation | null>();
  const attributes = new Map<string, number>();

  return {
    use() {
      gl.useProgram(program);
      // The previous program's attributes may point to an already deleted buffer
      for (let i = 0; i < 8; i++) gl.disableVertexAttribArray(i);
    },
    uniform(name) {
      if (!uniforms.has(name)) {
        uniforms.set(name, gl.getUniformLocation(program, name));
      }
      return uniforms.get(name) ?? null;
    },
    attribute(name, buffer, size) {
      let location = attributes.get(name);
      if (location === undefined) {
        location = gl.getAttribLocation(program, name);
        attributes.set(name, location);
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
    },
    dispose: () => gl.deleteProgram(program),
  };
}

export function createBuffer(gl: WebGLRenderingContext, data: Float32Array) {
  const buffer = gl.createBuffer()!;
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  return buffer;
}
