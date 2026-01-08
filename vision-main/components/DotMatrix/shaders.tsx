'use client';

import React, {
    forwardRef,
    useEffect,
    useImperativeHandle,
    useMemo,
    useRef,
} from 'react';

/* ---------- debounce ---------- */
const debounce = (fn: () => void, delay: number) => {
    let t: number;
    return () => {
        clearTimeout(t);
        t = window.setTimeout(fn, delay);
    };
};

/* ---------- Shader Canvas ---------- */
export const Shader = forwardRef<
    { play: () => void; pause: () => void },
    {
        source: string;
        uniforms: Record<string, { value: any; type: string }>;
        maxFps?: number;
    }
>(function Shader({ source, uniforms, maxFps = 60 }, ref) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const paused = useRef(false);
    const time = useRef(0);
    const frame = useRef<number | null>(null);

    useImperativeHandle(ref, () => ({
        play: () => (paused.current = false),
        pause: () => (paused.current = true),
    }));

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const gl = canvas.getContext('webgl2', { alpha: true });
        if (!gl) return;

        const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

        const resize = () => {
            canvas.width = canvas.clientWidth * pixelRatio;
            canvas.height = canvas.clientHeight * pixelRatio;
            gl.viewport(0, 0, canvas.width, canvas.height);
        };

        resize();

        const compile = (type: number, src: string) => {
            const s = gl.createShader(type)!;
            gl.shaderSource(s, src);
            gl.compileShader(s);
            if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
                console.error(gl.getShaderInfoLog(s));
                return null;
            }
            return s;
        };

        const vert = compile(
            gl.VERTEX_SHADER,
            `#version 300 es
      in vec2 position;
      void main() {
        gl_Position = vec4(position, 0.0, 1.0);
      }`
        );

        const frag = compile(gl.FRAGMENT_SHADER, source);
        if (!vert || !frag) return;

        const program = gl.createProgram()!;
        gl.attachShader(program, vert);
        gl.attachShader(program, frag);
        gl.linkProgram(program);
        gl.useProgram(program);

        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(
            gl.ARRAY_BUFFER,
            new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
            gl.STATIC_DRAW
        );

        const pos = gl.getAttribLocation(program, 'position');
        gl.enableVertexAttribArray(pos);
        gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);

        const uTime = gl.getUniformLocation(program, 'u_time');
        const uRes = gl.getUniformLocation(program, 'u_resolution');

        Object.entries(uniforms).forEach(([key, { value, type }]) => {
            const loc = gl.getUniformLocation(program, key);
            if (loc) (gl as any)[type](loc, value);
        });

        let last = 0;
        const frameGap = 1000 / maxFps;

        const loop = (t: number) => {
            if (!paused.current && t - last > frameGap) {
                time.current += 0.016;
                gl.uniform1f(uTime, time.current);
                gl.uniform2f(uRes, canvas.width, canvas.height);
                gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
                last = t;
            }
            frame.current = requestAnimationFrame(loop);
        };

        frame.current = requestAnimationFrame(loop);

        const onResize = debounce(resize, 120);
        window.addEventListener('resize', onResize);

        return () => {
            frame.current && cancelAnimationFrame(frame.current);
            window.removeEventListener('resize', onResize);
            gl.deleteProgram(program);
        };
    }, [source, uniforms, maxFps]);

    return <canvas ref={canvasRef} />;
});

/* ---------- Dotted Shader ---------- */
export const DottedShader = ({
    colors,
    opacities,
    totalSize,
    dotSize,
    shader = '',
    center = [],
}: {
    colors: number[][];
    opacities: number[];
    totalSize: number;
    dotSize: number;
    shader?: string;
    center?: ('x' | 'y')[];
}) => {
    const colorData = useMemo(
        () => colors.map(([r, g, b]) => [r / 255, g / 255, b / 255]),
        [colors]
    );

    const uniforms = useMemo(
        () => ({
            u_colors: { value: colorData.flat(), type: 'uniform3fv' },
            u_opacities: { value: opacities, type: 'uniform1fv' },
            u_total_size: { value: totalSize, type: 'uniform1f' },
            u_dot_size: { value: dotSize, type: 'uniform1f' },
        }),
        [colorData, opacities, totalSize, dotSize]
    );

    const fragment = useMemo(
        () => `#version 300 es
    precision highp float;
    uniform float u_time;
    uniform vec2 u_resolution;
    uniform float u_opacities[${opacities.length}];
    uniform vec3 u_colors[${colorData.length}];
    uniform float u_total_size;
    uniform float u_dot_size;
    out vec4 fragColor;

    float random(vec2 st) {
      return fract(sin(dot(st, vec2(12.9898,78.233))) * 43758.5453);
    }

    void main() {
      vec2 st = gl_FragCoord.xy;
      vec2 grid = floor(st / u_total_size);
      float r = random(grid);
      float opacity = u_opacities[int(r * float(${opacities.length}))];
      
      // Size pulsing animation (Small -> Big)
      float breath = 0.5 + 0.5 * sin(u_time * 2.0 + r * 3.14); // Oscillates 0.0 to 1.0
      float dynamic_size = u_dot_size * (0.5 + 0.5 * breath); // Oscillates between 50% and 100% size

      opacity *= step(fract(st.x / u_total_size), dynamic_size / u_total_size);
      opacity *= step(fract(st.y / u_total_size), dynamic_size / u_total_size);

      vec3 color = u_colors[int(r * float(${colorData.length}))];
      ${shader}
      fragColor = vec4(color, opacity);
    }`,
        [opacities.length, colorData.length, shader]
    );

    return <Shader source={fragment} uniforms={uniforms} />;
};
