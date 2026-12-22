/* ==========================================================================
   Overspace — edge.js
   The black edge around every page, and the slow light moving behind it.
   One small WebGL picture is drawn at low resolution (it is all soft shapes)
   and shown twice: behind the page (seen at the footer) and in the edge.
   Reduced motion: one still frame. No WebGL: a CSS gradient (edge.css).
   ========================================================================== */
(function () {
  "use strict";
  var doc = document.documentElement;
  var sky = document.querySelector(".sky"), edge = document.querySelector(".edge");
  if (!sky || !edge) return;
  var still = matchMedia("(prefers-reduced-motion: reduce)");
  var ctx = edge.getContext("2d");
  var gl = sky.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });

  /* The window: everything outside a rounded rectangle, cut with an even-odd path. */
  function cut() {
    var w = innerWidth, h = innerHeight, cs = getComputedStyle(edge);
    var e = parseFloat(cs.scrollMarginTop) || 0, r = parseFloat(cs.scrollMarginLeft) || 0;
    var a = " A" + r + " " + r + " 0 0 1 ";
    edge.style.clipPath = 'path(evenodd, "M0 0H' + w + "V" + h + "H0Z M" + (e + r) + " " + e + "H" + (w - e - r) + a + (w - e) + " " + (e + r) +
      "V" + (h - e - r) + a + (w - e - r) + " " + (h - e) + "H" + (e + r) + a + e + " " + (h - e - r) + "V" + (e + r) + a + (e + r) + " " + e + 'Z")';
  }

  var prog, uRes, uTime, uScroll;
  if (gl) {
    var VS = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
    var FS = [
      "precision highp float;uniform vec2 res;uniform float t;uniform float s;",
      "float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}",
      "float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}",
      "float f(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return v;}",
      "void main(){",
      "vec2 uv=gl_FragCoord.xy/res.y;uv.y-=s;",
      "vec2 q=vec2(f(uv*1.3+t*.05),f(uv*1.3+vec2(5.2,1.3)-t*.04));",
      "vec2 r=vec2(f(uv*1.1+2.4*q+vec2(1.7,9.2)+t*.07),f(uv*1.1+2.4*q+vec2(8.3,2.8)-t*.06));",
      "float v=f(uv*.9+2.2*r);",
      "float glow=smoothstep(.38,.68,v),core=smoothstep(.56,.8,v),cool=smoothstep(.42,.7,r.y)*(1.-glow);",
      "vec3 c=vec3(.018,.017,.02);",
      "c+=vec3(1.,.27,.09)*glow*.85;c+=vec3(.75,.62,.5)*core*.7;c+=vec3(.10,.20,.62)*cool*.75;",
      "gl_FragColor=vec4(c,1.);}"
    ].join("\n");
    var sh = function (type, src) { var x = gl.createShader(type); gl.shaderSource(x, src); gl.compileShader(x); return x; };
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
    if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, "p");
      gl.vertexAttribPointer(gl.getAttribLocation(prog, "p"), 2, gl.FLOAT, false, 0, 0);
      uRes = gl.getUniformLocation(prog, "res"); uTime = gl.getUniformLocation(prog, "t"); uScroll = gl.getUniformLocation(prog, "s");
      doc.classList.add("has-sky");
    } else prog = null;
  }

  var time = 40, last = 0, drift = scrollY, raf = 0;
  function draw() {
    if (!prog) return;
    gl.viewport(0, 0, sky.width, sky.height);
    gl.uniform2f(uRes, sky.width, sky.height);
    gl.uniform1f(uTime, time);
    gl.uniform1f(uScroll, still.matches ? 0 : drift * 0.00025);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    ctx.drawImage(sky, 0, 0);
  }
  function size() {
    var k = Math.min(1, 420 / Math.max(innerWidth, innerHeight));
    var w = Math.max(2, Math.round(innerWidth * k)), h = Math.max(2, Math.round(innerHeight * k));
    if (w !== sky.width || h !== sky.height) { sky.width = edge.width = w; sky.height = edge.height = h; }
    cut(); draw();
  }
  function loop(now) {
    raf = requestAnimationFrame(loop);
    if (now - last < 32) return;               // about 30 frames a second is plenty
    var dt = Math.min(0.1, (now - last) / 1000); last = now;
    time += dt; drift += (scrollY - drift) * 0.08;
    draw();
  }
  function run() {
    cancelAnimationFrame(raf); raf = 0;
    if (prog && !still.matches && !document.hidden && doc.getAttribute("data-frame") !== "off") raf = requestAnimationFrame(loop);
    else draw();
  }
  addEventListener("resize", size);
  document.addEventListener("visibilitychange", run);
  still.addEventListener("change", run);
  new MutationObserver(function () { size(); run(); }).observe(doc, { attributes: true, attributeFilter: ["data-frame", "data-v"] });
  size(); run();
})();
