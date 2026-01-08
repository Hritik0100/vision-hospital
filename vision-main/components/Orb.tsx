import { Mesh, Program, Renderer, Triangle, Vec3 } from 'ogl';
import { useEffect, useRef, useState } from 'react';

interface OrbProps {
    hue?: number;
    hoverIntensity?: number;
    rotateOnHover?: boolean;
    forceHoverState?: boolean;
    backgroundColor?: string;
}

// --- CONFIGURATION ---
const POPUP_ITEMS = [
    // 1. TOP CENTER (THIS WILL BE BLACK)
    { 
        label: 'System', 
        value: 'Vision', 
        desc: 'Optical Analysis',
        content: 'Optical sensors calibrated successfully. Target acquisition at 99.8% efficiency.',
        x: 0, y: -300, 
        width: '200px', 
        icon: '👁️'
    },
    
    // --- LEFT SIDE (WHITE) ---
    { 
        label: 'Alert', 
        value: 'New Onset AF', 
        content: 'Irregular heart rhythm detected at 14:02. Immediate patient review recommended.',
        x: -500, y: -100, 
        width: '220px',
        icon: '⚠️'
    },
    { 
        label: 'Rhythm', 
        value: 'As - Vp', 
        desc: 'Normal Sinus',
        x: -450, y: 20, 
        width: '200px',
        icon: '❤️'
    },
    { 
        label: 'Hospitalization', 
        value: 'Stroke Risk', 
        content: 'Probability calculated based on current CHADS-VASc score analysis.',
        x: -500, y: 150, 
        width: '200px',
        icon: '🏥'
    },

    // --- RIGHT SIDE (WHITE) ---
    { 
        label: 'Device', 
        value: 'MDT Azure XT', 
        desc: 'Serial: 555232',
        content: 'Battery life optimal. Next scheduled data synchronization in 4 hours.',
        x: 500, y: -90, 
        width: '220px',
        icon: '🔋'
    },
    { 
        label: 'RV Pacing', 
        value: '87%', 
        content: 'Ventricular tracking active. Pacing threshold remains within standard limits.',
        x: 460, y: 50, 
        width: '180px',
        icon: '⚡'
    },
    { 
        label: 'Medication', 
        value: 'Sotalol', 
        desc: '80mg / Daily',
        content: 'Patient has adhered to the prescribed beta-blocker protocol for 14 days.',
        x: 500, y: 180, 
        width: '210px',
        icon: '💊'
    },
];

export default function Orb({
    hue = 0,
    hoverIntensity = 0.2,
    rotateOnHover = true,
    forceHoverState = false,
    backgroundColor = '#ffffff'
}: OrbProps) {
    const ctnDom = useRef<HTMLDivElement>(null);
    const [showPopup, setShowPopup] = useState(false);

    // --- SHADERS (Unchanged) ---
    const vert = /* glsl */ `
    precision highp float;
    attribute vec2 position;
    attribute vec2 uv;
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = vec4(position, 0.0, 1.0);
    }
  `;

    const frag = /* glsl */ `
    precision highp float;
    uniform float iTime;
    uniform vec3 iResolution;
    uniform float hue;
    uniform float uScroll;
    uniform float uHover;
    uniform float rot;
    uniform float hoverIntensity;
    uniform vec3 backgroundColor;
    varying vec2 vUv;

    vec3 rgb2yiq(vec3 c) {
      float y = dot(c, vec3(0.299, 0.587, 0.114));
      float i = dot(c, vec3(0.596, -0.274, -0.322));
      float q = dot(c, vec3(0.211, -0.523, 0.312));
      return vec3(y, i, q);
    }
    vec3 yiq2rgb(vec3 c) {
      float r = c.x + 0.956 * c.y + 0.621 * c.z;
      float g = c.x - 0.272 * c.y - 0.647 * c.z;
      float b = c.x - 1.106 * c.y + 1.703 * c.z;
      return vec3(r, g, b);
    }
    vec3 adjustHue(vec3 color, float hueDeg) {
      float hueRad = hueDeg * 3.14159265 / 180.0;
      vec3 yiq = rgb2yiq(color);
      float cosA = cos(hueRad);
      float sinA = sin(hueRad);
      float i = yiq.y * cosA - yiq.z * sinA;
      float q = yiq.y * sinA + yiq.z * cosA;
      yiq.y = i;
      yiq.z = q;
      return yiq2rgb(yiq);
    }
    vec3 hash33(vec3 p3) {
      p3 = fract(p3 * vec3(0.1031, 0.11369, 0.13787));
      p3 += dot(p3, p3.yxz + 19.19);
      return -1.0 + 2.0 * fract(vec3(p3.x + p3.y, p3.x + p3.z, p3.y + p3.z) * p3.zyx);
    }
    float snoise3(vec3 p) {
      const float K1 = 0.333333333;
      const float K2 = 0.166666667;
      vec3 i = floor(p + (p.x + p.y + p.z) * K1);
      vec3 d0 = p - (i - (i.x + i.y + i.z) * K2);
      vec3 e = step(vec3(0.0), d0 - d0.yzx);
      vec3 i1 = e * (1.0 - e.zxy);
      vec3 i2 = 1.0 - e.zxy * (1.0 - e);
      vec3 d1 = d0 - (i1 - K2);
      vec3 d2 = d0 - (i2 - K1);
      vec3 d3 = d0 - 0.5;
      vec4 h = max(0.6 - vec4(dot(d0, d0), dot(d1, d1), dot(d2, d2), dot(d3, d3)), 0.0);
      vec4 n = h * h * h * h * vec4(dot(d0, hash33(i)), dot(d1, hash33(i + i1)), dot(d2, hash33(i + i2)), dot(d3, hash33(i + 1.0)));
      return dot(vec4(31.316), n);
    }
    vec4 extractAlpha(vec3 colorIn) {
      float a = max(max(colorIn.r, colorIn.g), colorIn.b);
      return vec4(colorIn.rgb / (a + 1e-5), a);
    }
    const vec3 baseColor1 = vec3(0.1, 0.3, 0.8);
    const vec3 baseColor2 = vec3(0.0, 0.9, 1.0);
    const vec3 baseColor3 = vec3(0.02, 0.02, 0.15);
    const float innerRadius = 0.6;
    const float noiseScale = 0.65;
    float light1(float intensity, float attenuation, float dist) { return intensity / (1.0 + dist * attenuation); }
    float light2(float intensity, float attenuation, float dist) { return intensity / (1.0 + dist * dist * attenuation); }
    
    vec4 draw(vec2 uv) {
      vec3 color1 = adjustHue(baseColor1, hue);
      vec3 color2 = adjustHue(baseColor2, hue);
      vec3 color3 = adjustHue(baseColor3, hue);
      float ang = atan(uv.y, uv.x);
      float len = length(uv);
      float invLen = len > 0.0 ? 1.0 / len : 0.0;
      float bgLuminance = dot(backgroundColor, vec3(0.299, 0.587, 0.114));
      float n0 = snoise3(vec3(uv * noiseScale, iTime * 0.5)) * 0.5 + 0.5;
      float r0 = mix(mix(innerRadius, 1.0, 0.4), mix(innerRadius, 1.0, 0.6), n0);
      float d0 = distance(uv, (r0 * invLen) * uv);
      float v0 = light1(1.0, 10.0, d0);
      v0 *= smoothstep(r0 * 1.05, r0, len);
      float innerFade = smoothstep(r0 * 0.8, r0 * 0.95, len); 
      v0 *= mix(innerFade, 1.0, bgLuminance * 0.7);
      float cl = cos(ang + iTime * 2.0) * 0.5 + 0.5;
      float a = iTime * -1.0;
      vec2 pos = vec2(cos(a), sin(a)) * r0;
      float d = distance(uv, pos);
      float v1 = light2(1.5, 5.0, d);
      v1 *= light1(1.0, 50.0, d0);
      float v2 = smoothstep(1.0, mix(innerRadius, 1.0, n0 * 0.5), len);
      float v3 = smoothstep(innerRadius, mix(innerRadius, 1.0, 0.5), len);
      float innerGradient = smoothstep(1.0, innerRadius, len); 
      vec3 mixedBase = mix(color1, color2, innerGradient * 0.8 + cl * 0.2);
      vec3 colBase = mixedBase;
      float fadeAmount = mix(1.0, 0.1, bgLuminance);
      vec3 darkCol = mix(color3, colBase, v0);
      darkCol = (darkCol + v1) * v2 * v3;
      float coreGlow = exp(-len * 2.5) * 0.3;
      darkCol += color2 * coreGlow;
      darkCol = clamp(darkCol, 0.0, 1.0);
      vec3 lightCol = (colBase + v1) * mix(1.0, v2 * v3, fadeAmount);
      lightCol = mix(backgroundColor, lightCol, v0);
      lightCol += color2 * coreGlow * 0.5;
      lightCol = clamp(lightCol, 0.0, 1.0);
      vec3 finalCol = mix(darkCol, lightCol, bgLuminance);
      finalCol += uHover * 0.15 * color2 * innerGradient;
      return extractAlpha(finalCol);
    }
    
    vec4 mainImage(vec2 fragCoord) {
      vec2 center = iResolution.xy * 0.5;
      float size = min(iResolution.x, iResolution.y);
      float currentScale = 2.5 - (uScroll * 0.6); 
      vec2 uv = (fragCoord - center) / size * currentScale;
      float angle = rot;
      float s = sin(angle);
      float c = cos(angle);
      uv = vec2(c * uv.x - s * uv.y, s * uv.x + c * uv.y);
      float distortion = uHover * hoverIntensity * 0.2;
      uv.x += distortion * sin(uv.y * 8.0 + iTime * 2.0);
      uv.y += distortion * cos(uv.x * 8.0 + iTime * 2.0);
      return draw(uv);
    }
    
    void main() {
      vec2 fragCoord = vUv * iResolution.xy;
      vec4 col = mainImage(fragCoord);
      gl_FragColor = vec4(col.rgb * col.a, col.a);
    }
  `;

    useEffect(() => {
        const container = ctnDom.current;
        if (!container) return;

        const renderer = new Renderer({ alpha: true, premultipliedAlpha: false });
        const gl = renderer.gl;
        gl.clearColor(0, 0, 0, 0);
        container.appendChild(gl.canvas);

        const geometry = new Triangle(gl);
        const program = new Program(gl, {
            vertex: vert,
            fragment: frag,
            uniforms: {
                iTime: { value: 0 },
                iResolution: { value: new Vec3(gl.canvas.width, gl.canvas.height, gl.canvas.width / gl.canvas.height) },
                hue: { value: hue },
                uScroll: { value: 0 },
                uHover: { value: 0 },
                rot: { value: 0 },
                hoverIntensity: { value: hoverIntensity },
                backgroundColor: { value: hexToVec3(backgroundColor) }
            }
        });

        const mesh = new Mesh(gl, { geometry, program });

        function resize() {
            if (!container) return;
            const dpr = window.devicePixelRatio || 1;
            const width = container.clientWidth;
            const height = container.clientHeight;
            renderer.setSize(width * dpr, height * dpr);
            gl.canvas.style.width = width + 'px';
            gl.canvas.style.height = height + 'px';
            program.uniforms.iResolution.value.set(gl.canvas.width, gl.canvas.height, gl.canvas.width / gl.canvas.height);
        }
        window.addEventListener('resize', resize);
        resize();

        let targetScroll = 0;
        let targetHover = 0;
        let lastTime = 0;
        let currentRot = 0;
        let isHoveringCurrent = false;

        const handleScroll = () => {
            const scrollTop = window.scrollY;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const scrollPercent = docHeight > 0 ? scrollTop / docHeight : 0;
            targetScroll = Math.min(Math.max(scrollPercent, 0), 1);
        };

        const handleMouseMove = (e: MouseEvent) => {
            const rect = container.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const width = rect.width;
            const height = rect.height;
            const size = Math.min(width, height);
            const centerX = width / 2;
            const centerY = height / 2;
            const uvX = ((x - centerX) / size) * 2.0;
            const uvY = ((y - centerY) / size) * 2.0;

            const isHovering = Math.sqrt(uvX * uvX + uvY * uvY) < 0.7;

            if (isHovering) {
                targetHover = 1;
            } else {
                targetHover = 0;
            }

            if (isHovering !== isHoveringCurrent) {
                isHoveringCurrent = isHovering;
                setShowPopup(isHovering);
            }
        };

        const handleMouseLeave = () => {
            targetHover = 0;
            if (isHoveringCurrent) {
                isHoveringCurrent = false;
                setShowPopup(false);
            }
        };

        window.addEventListener('scroll', handleScroll);
        container.addEventListener('mousemove', handleMouseMove);
        container.addEventListener('mouseleave', handleMouseLeave);

        let rafId: number;
        const update = (t: number) => {
            rafId = requestAnimationFrame(update);
            const dt = (t - lastTime) * 0.001;
            lastTime = t;
            program.uniforms.iTime.value = t * 0.001;
            program.uniforms.hue.value = hue;
            program.uniforms.hoverIntensity.value = hoverIntensity;
            program.uniforms.uScroll.value += (targetScroll - program.uniforms.uScroll.value) * 0.05;
            const effectiveHover = forceHoverState ? 1 : targetHover;
            program.uniforms.uHover.value += (effectiveHover - program.uniforms.uHover.value) * 0.1;
            if (rotateOnHover) currentRot += dt * 0.3;
            program.uniforms.rot.value = currentRot;
            program.uniforms.backgroundColor.value = hexToVec3(backgroundColor);
            renderer.render({ scene: mesh });
        };
        rafId = requestAnimationFrame(update);

        return () => {
            cancelAnimationFrame(rafId);
            window.removeEventListener('resize', resize);
            window.removeEventListener('scroll', handleScroll);
            container.removeEventListener('mousemove', handleMouseMove);
            container.removeEventListener('mouseleave', handleMouseLeave);
            container.removeChild(gl.canvas);
            gl.getExtension('WEBGL_lose_context')?.loseContext();
        };
    }, [hue, hoverIntensity, rotateOnHover, forceHoverState, backgroundColor]);

    return (
        <div ref={ctnDom} className="orb-container" style={{ position: 'relative', width: '100%', height: '100%', zIndex: 0 }}>
            
            {/* RENDER THE 7 SCATTERED POPUP ITEMS */}
            {POPUP_ITEMS.map((item: any, index: number) => {
                const isOpen = showPopup;
                
                // --- SPECIAL "SYSTEM" CARD LOGIC (BLACK) ---
                const isSystem = item.label === 'System';
                
                // Animation Logic
                const delay = isOpen ? index * 60 : 0;
                const easing = isOpen ? "cubic-bezier(0.34, 1.56, 0.64, 1)" : "cubic-bezier(0.4, 0, 0.2, 1)";
                const duration = isOpen ? "0.6s" : "0.3s";
                
                // Dynamic Colors based on Card Type
                const bgStyle = isSystem 
                    ? 'rgba(10, 10, 10, 0.95)'       // Deep Black for System
                    : 'rgba(255, 255, 255, 0.9)';   // Crisp White for others
                
                const borderStyle = isSystem
                    ? '1px solid rgba(255,255,255, 0.2)'
                    : '1px solid rgba(255,255,255, 0.6)';
                
                const labelColor = isSystem ? '#a1a1aa' : '#9ca3af'; // Zinc-400 vs Gray-400
                const valueColor = isSystem ? '#ffffff' : '#1f2937'; // White vs Dark Slate
                const descColor  = isSystem ? '#d4d4d8' : '#6b7280'; // Zinc-300 vs Gray-500
                const contentColor = isSystem ? '#a1a1aa' : '#4b5563'; // Zinc-400 vs Gray-600
                const dividerColor = isSystem ? 'rgba(255,255,255,0.15)' : '#e5e7eb';

                return (
                    <div
                        key={index}
                        style={{
                            position: 'absolute',
                            top: '50%',
                            left: '50%',
                            transform: `translate(calc(-50% + ${item.x}px), calc(-50% + ${item.y}px)) 
                                        scale(${isOpen ? 1 : 0.4})`,
                            width: item.width,
                            opacity: isOpen ? 1 : 0,
                            filter: `blur(${isOpen ? 0 : 10}px)`,
                            transition: `
                                opacity ${duration} ease ${delay}ms,
                                transform ${duration} ${easing} ${delay}ms,
                                filter ${duration} ease ${delay}ms
                            `,
                            pointerEvents: 'none',
                            
                            // APPLIED DYNAMIC STYLE
                            background: bgStyle,
                            backdropFilter: 'blur(12px)',
                            border: borderStyle,
                            
                            // PREMIUM SHADOWS
                            boxShadow: isOpen 
                                ? '0 20px 40px rgba(0,0,0,0.1), 0 5px 15px rgba(0,0,0,0.05)' 
                                : '0 0 0 rgba(0,0,0,0)',
                            
                            borderRadius: '16px',
                            padding: '16px',
                            zIndex: 10 + index,
                        }}
                    >
                        {/* Header: Label + Icon */}
                        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '8px' }}>
                            <span style={{ 
                                fontSize: '10px', 
                                fontWeight: 700, 
                                textTransform: 'uppercase', 
                                letterSpacing: '0.5px', 
                                color: labelColor 
                            }}>
                                {item.label}
                            </span>
                            <span style={{ fontSize: '14px' }}>{item.icon}</span>
                        </div>
                        
                        {/* Main Value */}
                        <div style={{ 
                            fontSize: '16px', 
                            fontWeight: 700, 
                            color: valueColor, 
                            marginBottom: item.desc || item.content ? '4px' : '0'
                        }}>
                            {item.value}
                        </div>
                        
                        {/* Sub-description */}
                        {item.desc && (
                             <div style={{ 
                                fontSize: '12px', 
                                color: descColor, 
                                fontWeight: 500,
                                marginBottom: item.content ? '8px' : '0'
                            }}>
                                {item.desc}
                            </div>
                        )}
                        
                        {/* Paragraph Content */}
                        {item.content && (
                            <div style={{
                                fontSize: '11px',
                                lineHeight: '1.4',
                                color: contentColor,
                                borderTop: item.desc ? `1px solid ${dividerColor}` : 'none',
                                paddingTop: item.desc ? '8px' : '0',
                            }}>
                                {item.content}
                            </div>
                        )}
                        
                        {/* Rhythm Visual (Only for Rhythm card) */}
                        {item.label === 'Rhythm' && (
                             <div style={{ 
                                marginTop: '8px', 
                                height: '20px', 
                                width: '100%', 
                                background: 'linear-gradient(90deg, transparent 0%, rgba(59, 130, 246, 0.2) 50%, transparent 100%)',
                                position: 'relative'
                            }}>
                                <div style={{
                                    position: 'absolute', top: '50%', left: 0, right: 0, height: '1px', background: '#e5e7eb'
                                }}></div>
                                <div style={{
                                    position: 'absolute', top: '50%', left: '40%', width: '4px', height: '4px', background: '#3b82f6', borderRadius: '50%', transform: 'translateY(-50%)'
                                }}></div>
                             </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
}

// --- HELPERS ---
function hslToRgb(h: number, s: number, l: number) {
    let r, g, b;
    if (s === 0) {
        r = g = b = l;
    } else {
        const hue2rgb = (p: number, q: number, t: number) => {
            if (t < 0) t += 1;
            if (t > 1) t -= 1;
            if (t < 1 / 6) return p + (q - p) * 6 * t;
            if (t < 1 / 2) return q;
            if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
            return p;
        };
        const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
        const p = 2 * l - q;
        r = hue2rgb(p, q, h + 1 / 3);
        g = hue2rgb(p, q, h);
        b = hue2rgb(p, q, h - 1 / 3);
    }
    return new Vec3(r, g, b);
}

function hexToVec3(color: string) {
    if (color.startsWith('#')) {
        const r = parseInt(color.slice(1, 3), 16) / 255;
        const g = parseInt(color.slice(3, 5), 16) / 255;
        const b = parseInt(color.slice(5, 7), 16) / 255;
        return new Vec3(r, g, b);
    }
    const rgbMatch = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (rgbMatch) {
        return new Vec3(parseInt(rgbMatch[1]) / 255, parseInt(rgbMatch[2]) / 255, parseInt(rgbMatch[3]) / 255);
    }
    const hslMatch = color.match(/hsla?\((\d+),\s*(\d+)%,\s*(\d+)%/);
    if (hslMatch) {
        const h = parseInt(hslMatch[1]) / 360;
        const s = parseInt(hslMatch[2]) / 100;
        const l = parseInt(hslMatch[3]) / 100;
        return hslToRgb(h, s, l);
    }
    return new Vec3(0, 0, 0);
}