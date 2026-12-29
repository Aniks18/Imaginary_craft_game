/**
 * Shows a painting with running text printed into it, on the graphics card.
 * Two layers: the backdrop is soft paint with letters in a slightly brighter ink, while
 * people and spells in front are sharp and nearly solid with a thin dark outline.
 */
const VERTEX = `#version 300 es
void main(){ vec2 p = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4.0 - 1.0; gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D art, glyphs, words, front;
uniform vec2 cell, cells;
uniform float height;
uniform vec3 punch;
out vec4 color;
void main(){
  vec2 g = vec2(gl_FragCoord.x, height - gl_FragCoord.y) / cell;
  vec2 id = floor(g), f = fract(g);
  float code = floor(texelFetch(words, ivec2(id), 0).r * 255.0 + 0.5);
  float ink = texelFetch(glyphs, ivec2((vec2(mod(code, 16.0), floor(code / 16.0)) + f) * cell), 0).r;
  vec2 uv = g / cells, near = 0.45 / cells;
  vec3 back = texture(art, uv).rgb;
  vec4 top = texture(front, uv);
  vec3 solid = vec3(top.a);
  if (punch.z > 0.0) { /* a blow: colours pull apart and the world smears away from it */
    vec2 d = (uv - punch.xy) * punch.z;
    vec4 a = texture(front, uv - d), b = texture(front, uv + d);
    solid = vec3(a.a, top.a, b.a);
    top.rgb = vec3(a.r, top.g, b.b);
    back = (back + texture(art, uv - d * 1.5).rgb + texture(art, uv - d * 3.0).rgb) / 3.0;
  }
  back *= 0.84 + 0.24 * ink;
  float halo = max(max(texture(front, uv + vec2(near.x, 0.0)).a, texture(front, uv - vec2(near.x, 0.0)).a),
                   max(texture(front, uv + vec2(0.0, near.y)).a, texture(front, uv - vec2(0.0, near.y)).a));
  back *= 1.0 - 0.75 * smoothstep(0.6, 1.0, halo);
  color = vec4(top.rgb * (0.98 + 0.06 * ink) + back * (1.0 - solid), 1.0);
}`;

const SOFT = 0.6; // painted pixels per screen pixel, backdrop
const SHARP = 1.25; // and people and spells

export class Mosaic {
  /** The backdrop. */
  readonly art: CanvasRenderingContext2D;
  /** People, spells and dials, on a clear background. */
  readonly front: CanvasRenderingContext2D;
  /** Lowered by the stage on slow computers. */
  quality = 1;
  /** Where a blow lands (0..1 across and down) and how hard; null when all is quiet. */
  punch: [number, number, number] | null = null;
  width = 1;
  height = 1;
  cols = 1;
  rows = 1;
  private gl: WebGL2RenderingContext;
  private program: WebGLProgram;
  private textures: WebGLTexture[];
  private blow: WebGLUniformLocation | null;
  private letters = new Uint8Array(1);
  private wanted = new Uint8Array(1);
  private changing = false;
  private text: [string, string] = ['', ''];

  constructor(private canvas: HTMLCanvasElement, private font: string) {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false });
    if (!gl) throw new Error('This browser cannot run WebGL 2.');
    this.gl = gl;
    const make = (type: number, source: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, source);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader error');
      return s;
    };
    this.program = gl.createProgram()!;
    gl.attachShader(this.program, make(gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(this.program, make(gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(this.program);
    gl.useProgram(this.program);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    this.blow = gl.getUniformLocation(this.program, 'punch');
    this.textures = ['art', 'glyphs', 'words', 'front'].map((name, i) => {
      const texture = gl.createTexture()!;
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      const filter = i === 0 || i === 3 ? gl.LINEAR : gl.NEAREST;
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.uniform1i(gl.getUniformLocation(this.program, name), i);
      return texture;
    });
    this.art = document.createElement('canvas').getContext('2d', { alpha: false })!;
    this.front = document.createElement('canvas').getContext('2d')!;
  }

  resize() {
    const { gl, canvas } = this;
    this.width = canvas.clientWidth || 1;
    this.height = canvas.clientHeight || 1;
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    const w = Math.max(1, Math.round(Math.max(4, Math.min(7, this.width / 230)) * dpr));
    const h = Math.round(w * 1.7);
    canvas.width = Math.round(this.width * dpr);
    canvas.height = Math.round(this.height * dpr);
    this.cols = Math.ceil(canvas.width / w);
    this.rows = Math.ceil(canvas.height / h);
    for (const [layer, detail] of [[this.art.canvas, SOFT], [this.front.canvas, Math.min(SHARP, dpr)]] as const) {
      layer.width = Math.round((this.cols * w * detail * this.quality) / dpr);
      layer.height = Math.round((this.rows * h * detail * this.quality) / dpr);
    }

    const sheet = document.createElement('canvas');
    sheet.width = w * 16;
    sheet.height = h * 8;
    const c = sheet.getContext('2d')!;
    c.font = `700 ${w / 0.6}px ${this.font}`;
    c.fillStyle = '#fff';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    for (let i = 33; i < 127; i++) {
      c.save();
      c.beginPath();
      c.rect((i % 16) * w, (i >> 4) * h, w, h);
      c.clip();
      c.fillText(String.fromCharCode(i), ((i % 16) + 0.5) * w, ((i >> 4) + 0.54) * h);
      c.restore();
    }
    gl.activeTexture(gl.TEXTURE1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
    gl.viewport(0, 0, canvas.width, canvas.height);
    const at = (name: string) => gl.getUniformLocation(this.program, name);
    gl.uniform2f(at('cell'), w, h);
    gl.uniform2f(at('cells'), this.cols, this.rows);
    gl.uniform1f(at('height'), canvas.height);
    this.letters = new Uint8Array(this.cols * this.rows).fill(32);
    this.lay();
    this.letters.set(this.wanted);
    this.sendLetters();
  }

  /** The words the world is made of: one text for the left half, one for the right. */
  write(left: string, right = left) {
    if (left === this.text[0] && right === this.text[1]) return;
    this.text = [left, right];
    this.lay();
    this.changing = true;
  }

  private lay() {
    const { cols, rows } = this;
    const split = this.text[0] === this.text[1] ? cols : cols >> 1;
    const plain = this.text.map((s, i) => {
      const width = i ? cols - split : split;
      let words = (s || 'imagine').normalize('NFD').replace(/[^\x20-\x7e]/g, '').replace(/\s+/g, ' ').trim() + ' ';
      /* a length close to the row width would line the gaps up into stripes */
      for (let n = 0; n < 12 && words.length > 60; n++) {
        const over = (words.length % width) / width;
        if (over > 0.22 && over < 0.78) break;
        words = words.trimEnd().replace(/\S+$/, '');
      }
      return words;
    });
    this.wanted = new Uint8Array(cols * rows);
    let a = 0;
    let b = 0;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      this.wanted[y * cols + x] = x < split ? plain[0].charCodeAt(a++ % plain[0].length) : plain[1].charCodeAt(b++ % plain[1].length);
    }
  }

  private sendLetters() {
    const { gl } = this;
    gl.activeTexture(gl.TEXTURE2);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, this.cols, this.rows, 0, gl.RED, gl.UNSIGNED_BYTE, this.letters);
  }

  render() {
    const { gl, letters, wanted } = this;
    if (this.changing) {
      this.changing = false; /* letters flicker over to the new text */
      for (let i = 0; i < letters.length; i++) if (letters[i] !== wanted[i]) {
        if (Math.random() < 0.14) letters[i] = wanted[i];
        else this.changing = true;
      }
      this.sendLetters();
    }
    gl.activeTexture(gl.TEXTURE0);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.art.canvas);
    gl.activeTexture(gl.TEXTURE3);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.front.canvas);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.uniform3f(this.blow, ...(this.punch ?? ([0.5, 0.5, 0] as const)));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
