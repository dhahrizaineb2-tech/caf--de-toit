// Remplacez par votre numéro WhatsApp (sans + et sans espaces)
const WHATSAPP = "21670000000";

// [nom, description, prix, photo (facultatif)]
const MENU = {
  "Cafés et thés": [
    ["Café arabe", "Moulu à la demande, à la fleur d’oranger", "2,500", "cafe-arabe.jpg"],
    ["Thé à la menthe", "Servi dans le petit verre, avec des pignons", "3,500", "the-menthe.jpg"],
    ["Citronnade à la menthe", "Pressée à la minute", "4,000", "citronnade.jpg"],
    ["Cappuccino", "Double espresso et lait mousseux", "4,500"],
    ["Nescafé au lait", "Comme à la maison", "3,000"],
    ["Café glacé", "Espresso, lait et glaçons", "5,000"]
  ],
  "Pâtisseries": [
    ["Bambalouni", "Beignet tunisien frit, sucre et miel", "2,500", "bambalouni.jpg"],
    ["Makroud", "Semoule et dattes, frit et glacé au miel", "2,000", "makroud.jpg"],
    ["Cheesecake", "Coulis de fruits rouges", "7,000"],
    ["Kaak warka", "Pâte fine et croustillante aux amandes", "3,000"],
    ["Salade de fruits", "De saison, avec une touche de fleur d’oranger", "6,000"]
  ],
  "Petit-déjeuner": [
    ["Mlaoui au miel", "Chaud, servi avec beurre et miel", "4,500", "mlaoui.jpg"],
    ["Croissant au fromage", "Fromage fondu et thym", "5,000", "croissant.jpg"],
    ["Lablabi", "Soupe de pois chiches, cumin et pain", "6,000"],
    ["Œufs à la tomate", "Petite chakchouka avec du pain", "8,000"]
  ]
};

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

/* ========== 1. LA CARTE ========== */
function showMenu(key) {
  $$(".tab").forEach(b => b.setAttribute("aria-selected", String(b.dataset.k === key)));
  $("#list").innerHTML = MENU[key].map((it, i) => {
    const photo = it[3]
      ? `<img class="th" src="images/${it[3]}" alt="" onerror="this.onerror=null;this.removeAttribute('src');this.className='th ph'">`
      : `<span class="th ph"></span>`;
    return `<li style="--i:${i}">${photo}<span><span class="n">${it[0]}</span><span class="d">${it[1]}</span></span><span class="p">${it[2]} DT</span></li>`;
  }).join("");
}

(function initMenu() {
  const tabs = $("#tabs");
  Object.keys(MENU).forEach(k => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "tab";
    b.dataset.k = k;
    b.textContent = k;
    b.setAttribute("role", "tab");
    b.addEventListener("click", () => showMenu(k));
    tabs.appendChild(b);
  });
  showMenu(Object.keys(MENU)[0]);
})();

/* ========== 2. RÉSERVATION WHATSAPP ========== */
(function initForm() {
  $("#date").min = new Date().toISOString().split("T")[0];
  $("#form").addEventListener("submit", e => {
    e.preventDefault();
    const f = new FormData(e.target);
    const msg = "Bonjour, je souhaite réserver une table au Café du Toit.\n" +
      "Nom : " + f.get("name") + "\nDate : " + f.get("date") +
      "\nHeure : " + f.get("time") + "\nPersonnes : " + f.get("guests");
    window.open("https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(msg), "_blank", "noopener");
  });
  $("#y").textContent = new Date().getFullYear();
})();

/* ========== 3. EFFETS (chacun est isolé : une erreur n’arrête pas le reste) ========== */
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Barre de navigation
try {
  const nav = $("#nav");
  const onScroll = () => nav.classList.toggle("solid", window.scrollY > 40);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
} catch (e) { console.warn(e); }

// Apparition des titres (mot par mot) et des blocs
try {
  if (!reduce && "IntersectionObserver" in window) {
    $$(".split").forEach(el => {
      el.innerHTML = el.textContent.trim().split(/\s+/)
        .map((w, i) => '<span class="w"><span style="--i:' + i + '">' + w + "</span></span>")
        .join(" ");
    });
    document.documentElement.classList.add("js");
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: .15 });
    $$(".split, .rv").forEach(el => io.observe(el));
    setTimeout(() => $$(".split, .rv").forEach(el => el.classList.add("in")), 4000);
  }
} catch (e) { console.warn(e); document.documentElement.classList.remove("js"); }

// Compteurs
try {
  if (!reduce && "IntersectionObserver" in window) {
    const co = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        co.unobserve(en.target);
        const el = en.target, end = +el.dataset.n, t0 = performance.now(), dur = 1600;
        const step = t => {
          const p = Math.min((t - t0) / dur, 1);
          el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    }, { threshold: .6 });
    $$("[data-n]").forEach(el => co.observe(el));
  }
} catch (e) { console.warn(e); }

// Boutons magnétiques
try {
  if (!reduce && window.matchMedia("(hover:hover)").matches) {
    $$(".mag").forEach(b => {
      b.addEventListener("pointermove", e => {
        const r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * .25) + "px," + ((e.clientY - r.top - r.height / 2) * .35) + "px)";
      });
      b.addEventListener("pointerleave", () => { b.style.transform = ""; });
    });
  }
} catch (e) { console.warn(e); }

// Inclinaison 3D des photos
try {
  if (!reduce && window.matchMedia("(hover:hover)").matches) {
    $$(".plate").forEach(p => {
      p.addEventListener("pointermove", e => {
        const r = p.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        p.style.transform = "perspective(800px) rotateY(" + (x * 10) + "deg) rotateX(" + (-y * 10) + "deg)";
      });
      p.addEventListener("pointerleave", () => { p.style.transform = ""; });
    });
  }
} catch (e) { console.warn(e); }

// Fond WebGL animé (encre bleue et or qui suit la souris)
try {
  const cv = $("#gl");
  const gl = cv.getContext("webgl");
  if (!gl) throw new Error("WebGL indisponible");
  const vs = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
  const fs = "precision mediump float;uniform vec2 r;uniform float t;uniform vec2 m;" +
    "float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}" +
    "float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);" +
    "return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}" +
    "float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.+vec2(1.7,9.2);a*=.5;}return v;}" +
    "void main(){vec2 uv=gl_FragCoord.xy/r;vec2 p=(gl_FragCoord.xy-.5*r)/r.y;" +
    "float d=distance(uv,m);p+=(m-.5)*.18;" +
    "vec2 q=vec2(fbm(p*2.+t*.05),fbm(p*2.+vec2(5.2,1.3)-t*.04));" +
    "vec2 w=vec2(fbm(p*2.+3.*q+vec2(1.7,9.2)+t*.08),fbm(p*2.+3.*q+vec2(8.3,2.8)-t*.06));" +
    "float f=fbm(p*2.+3.*w);" +
    "vec3 c=mix(vec3(.04,.08,.19),vec3(.13,.30,.66),smoothstep(.2,.85,f));" +
    "c=mix(c,vec3(.84,.70,.37),smoothstep(.66,1.,f*f*2.3+(1.-smoothstep(0.,.28,d))*.3)*.4);" +
    "c*=1.-.4*length(uv-.5);gl_FragColor=vec4(c,1.);}";
  const mk = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram();
  gl.attachShader(pr, mk(gl.VERTEX_SHADER, vs));
  gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error("Shader invalide");
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = { r: gl.getUniformLocation(pr, "r"), t: gl.getUniformLocation(pr, "t"), m: gl.getUniformLocation(pr, "m") };
  const scale = .55;
  let mx = .7, my = .5, tx = .7, ty = .5, visible = true;
  const size = () => {
    cv.width = Math.max(2, Math.floor(cv.clientWidth * scale));
    cv.height = Math.max(2, Math.floor(cv.clientHeight * scale));
    gl.viewport(0, 0, cv.width, cv.height);
  };
  size();
  window.addEventListener("resize", size);
  window.addEventListener("pointermove", e => { tx = e.clientX / innerWidth; ty = 1 - e.clientY / innerHeight; });
  if ("IntersectionObserver" in window) new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(cv);
  const draw = time => {
    mx += (tx - mx) * .05; my += (ty - my) * .05;
    gl.uniform2f(U.r, cv.width, cv.height);
    gl.uniform1f(U.t, time / 1000);
    gl.uniform2f(U.m, mx, my);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  if (reduce) draw(8000);
  else {
    const loop = time => { if (visible) draw(time); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
} catch (e) { console.warn(e); }