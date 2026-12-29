'use strict';
/* صحنه: یک بوم پشت نوشته‌ها که عکس یا فیلم را مثل روی آب نشان می‌دهد.
   Stage.show('bahar', {at:[x,y]})  عکس تازه مثل حلقه‌ی آب از نقطه‌ی لمس باز می‌شود
   Stage.touch(x, y)                موج کوچک زیر انگشت
   Stage.start(x), split(x)         صفحه‌ی اول: صف دوازده عطر روی آب؛ چپ شب، راست صبح
   Stage.show('kajal-edp-shab', {rise:true})  شیشه از زیر آب بالا می‌آید و نورش روشن می‌شود
   Stage.turn(درجه | null)          شیشه زیر انگشت می‌چرخد و رها که شد برمی‌گردد
   Stage.family(['splash','cream'])  عطر کمی عقب می‌رود و محصول‌های همان بو از بالا می‌آیند و روی آب می‌نشینند؛ family(null) برشان می‌گرداند
   Stage.pick('cream')              همان یکی جلو و روشن، بقیه کم‌نور؛ hit(x, y) می‌گوید زیر انگشت کدام محصول است
   Stage.breath(true)               بوی عطر مثل مه از شیشه بلند می‌شود
   Stage.spray(f)                   در بلند می‌شود، «پیس»، در برمی‌گردد؛ f همان لحظه‌ی پیس صدا زده می‌شود
   اگر WebGL نبود، همان عکس‌ها با img ساده عوض می‌شوند. */
const Stage = (() => {
  const box = document.getElementById('stage'), cv = box.querySelector('canvas'), still = [...box.querySelectorAll('img')], calm = matchMedia('(prefers-reduced-motion:reduce)');
  const FILM = {bahar: 1, tabestan: 1, paeez: 1, zemestan: 1, choob: 1, s_bahar: 1, s_tabestan: 1, s_paeez: 1, s_zemestan: 1, s_choob: 1, harir_shab: 1, harir_sobh: 1};
  const src = n => n === 'bokhar' ? 'img/bokhar.webp' : /-(shab|sobh)$/.test(n) ? `img/m/${n}.webp` : `img/${n}.webp`;
  const blobs = new Map(), maps = new Map(), films = new Map();
  const blob = u => { if (!blobs.has(u)) blobs.set(u, fetch(u).then(r => { if (!r.ok) throw r.status; return r.blob() }).catch(e => { blobs.delete(u); throw e })); return blobs.get(u) };
  const open = b => self.createImageBitmap ? createImageBitmap(b) : new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = URL.createObjectURL(b) });
  function picture(n) { // فقط شش عکس باز در حافظه می‌ماند تا گوشی سنگین نشود
    if (!maps.has(n)) maps.set(n, blob(src(n)).then(open).catch(e => { maps.delete(n); throw e }));
    const p = maps.get(n); maps.delete(n); maps.set(n, p);
    if (maps.size > 6) { const [k, old] = maps.entries().next().value; maps.delete(k); old.then(b => { if (b !== now?.pic) b.close?.() }, () => {}) }
    return p;
  }
  function film(n) {
    if (!FILM[n] || calm.matches || !gl || navigator.connection?.saveData) return null;
    if (!films.has(n)) {
      const v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; films.set(n, v);
      blob(`film/${n}.mp4`).then(b => { v.src = URL.createObjectURL(b); v.load() }).catch(() => films.delete(n));
      if (films.size > 5) { const [k, old] = films.entries().next().value; if (old !== now?.pic) { films.delete(k); URL.revokeObjectURL(old.src); old.removeAttribute('src'); old.load() } }
    }
    return films.get(n);
  }

  /* ---- قاب هر عکس: عکس سؤال‌ها کل صفحه را می‌پوشاند، محصول نتیجه پایش روی خط panel می‌ایستد، شیشه‌ی اول زیر آن ---- */
  const LIFT = {khonak: .10, paeez: .08, choob: .05, gol: .03, bahar: .02, tabestan: .02};
  let W = 0, H = 0, ext = 1, panel = 0; // ext: بوم از صفحه‌ی دیدنی چند برابر بلندتر است (پشت نوار مرورگر)
  const FOOT = .607, bottle = n => /^\w+-edp-/.test(n) && SHAPE[n.split('-')[0]];
  const kind = n => n.startsWith('saf-') ? 'start' : n.includes('-') ? 'item' : 'photo';
  function frame(n, iw, ih) {
    const a = ih / iw; let h = Math.max(H, W * a);
    if (kind(n) === 'start') { const y = H * .70, u = Math.min((y - (panel || H * .25) - 6) / .568, W * 1.72); return [W / 2 - u * .188, y - u * FOOT, u * .376, u] } // یک خانه‌ی صف؛ u قد عکس اصلی است
    if (kind(n) === 'item') {
      const b = bottle(n), top = pair ? panel || H * .25 : 58, y = pair ? H * .70 : panel || H * .58; h = b ? Math.min((y - top) / (FOOT - b.top), W * .80 / b.wide * a) : Math.min(h, (y - top) / .415); // هر شیشه تا جا دارد بزرگ
      return [(W - h / a) / 2, y - h * FOOT, h / a, h];
    }
    if (!n.startsWith('harir')) h = Math.max(h, H * 1.1); // سوژه بین تیتر و ردیف‌ها می‌نشیند
    return [(W - h / a) * (n.startsWith('harir_shab') ? .3 : .5), n.startsWith('harir') ? (H - h) / 2 : H - h - (LIFT[n] || 0) * H, h / a, h];
  }

  const VS = 'attribute vec2 a;varying vec2 v;uniform float ext;void main(){v=vec2(a.x*.5+.5,(.5-a.y*.5)*ext);gl_Position=vec4(a,0,1);}';
  const FS = `precision highp float;varying vec2 v;uniform sampler2D A,B,E,G,M,S;uniform vec4 ra,rb;uniform vec3 tint,veil;uniform vec2 o;uniform float asp,t,k,ring,split,base,soft,roll,up,lamp,dim,high,gy,ga,fam,fq,fx,fd;uniform vec2 cell2;uniform vec3 fog;uniform vec4 it[4];uniform sampler2D C,P;uniform vec4 oz,cp,cc,cs,pr,mi;uniform vec3 ang;uniform vec2 ms;uniform vec3 rip[8];
    const float F=.607;
    vec2 mir(vec2 u){return 1.-abs(1.-mod(u,2.));}
    vec2 at(vec2 p,vec4 r){return mir((p-r.xy)/r.zw);}
    vec4 saf(sampler2D T,vec2 p,vec4 r){vec2 u=(p-r.xy)/r.zw;float x=u.x+roll,i=mod(floor(x),12.);return texture2D(T,vec2((mod(i,6.)+clamp(fract(x),.003,.997))/6.,(floor(i/6.)+clamp(u.y,.003,.997))*.5));}
    vec3 cell(float i,vec2 q){return texture2D(G,vec2((mod(i,8.)+q.x)/8.,(floor(i/8.)+q.y)/3.)).rgb;}
    vec3 item(vec2 u){vec3 c=high>0.&&(abs(u.x-.5)>.5||u.y<0.)?texture2D(E,mir(u)).rgb:texture2D(B,mir(u)).rgb;if(ga>0.){vec2 q=(u-vec2(.1391,.0306))/vec2(.7201,.8996),d=min(q,1.-q);if(d.x>.002&&d.y>.002){float i=floor(gy);c=mix(c,mix(cell(i,q),cell(min(i+1.,22.),q),gy-i),ga*smoothstep(.0,.05,d.x)*smoothstep(0.,.03,d.y));}}return c;}
    vec3 hero(vec2 u){
      if(fam>0.){vec2 z=vec2((u.x-.5-fx)/fq+.5,F+(u.y-F)/fq);vec3 e=texture2D(E,mir(u)).rgb,b=item(z);float y=z.y<F?z.y:2.*F-z.y;
        float m=max(smoothstep(.02,.09,length(b-texture2D(E,mir(z)).rgb)),texture2D(M,vec2(z.x,y)).r)*step(abs(z.x-.5),.5)*step(0.,z.y)*smoothstep(1.,.86,z.y);
        return mix(item(u),mix(e,mix(mix(e,veil,.35),b,fd),m),smoothstep(0.,.10,fam));}
      if(up>=1.&&lamp>=1.)return item(u);
      vec3 e=texture2D(E,mir(u)).rgb;vec2 z=u;z.y+=(1.-up)*(high+.03)*(u.y<F?-1.:1.);
      vec3 b=item(z);float y=z.y<F?z.y:2.*F-z.y,m=max(smoothstep(.02,.09,length(b-texture2D(E,mir(z)).rgb)),texture2D(M,vec2(z.x,y)).r)*step(z.y,1.),f=F+.03-lamp*(high+.12),g=(y-f)/.035;
      vec3 c=mix(e,b*mix(dim,1.,smoothstep(-1.,1.,g))+exp(-g*g)*.16*sin(3.1416*lamp),m);
      return mix(c,item(u),smoothstep(.94,1.,min(up,lamp)));}
    vec4 pack(float i,vec2 q){return q.x<0.||q.x>1.||q.y<0.||q.y>1.?vec4(0.):texture2D(S,vec2((i+q.x)*.25,1.-q.y));}
    float hsh(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5453);}
    float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(hsh(i),hsh(i+vec2(1.,0.)),f.x),mix(hsh(i+vec2(0.,1.)),hsh(i+1.),f.x),f.y);}
    vec4 lid(float i,vec2 d,float a){float h=radians(a-i*4.),x=cos(h),y=sin(h);vec2 q=vec2(d.x*x+d.y*y,d.y*x-d.x*y)/vec2(rb.z,rb.w*asp);q=(q-cc.xy)/cc.zw;return q.x<0.||q.x>1.||q.y<0.||q.y>1.?vec4(0.):texture2D(C,vec2(cs.x+(mod(i,3.)+q.x)*cs.z,(floor(i/3.)+q.y)*cs.w));}
    float mist(float i,vec2 q){float m=texture2D(P,(vec2(mod(i,6.),floor(i/6.))+q)/6.).r;return pow(m,1.5);}
    float drop(vec2 q){vec2 i=floor(q),f=fract(q)-.5-(vec2(hsh(i),hsh(i+7.3))-.5)*.55;return smoothstep(.34,.06,length(f))*hsh(i+3.1);}
    void main(){
      vec2 p=v,s=vec2(0.);float lit=0.;vec2 m=vec2(1.,asp);
      for(int i=0;i<8;i++){vec3 q=rip[i];if(q.z<0.)continue;vec2 d=(p-q.xy)*m*vec2(1.,1.5);float l=length(d)+.0001,e=(l-q.z*.42)/.05,w=exp(-e*e)*exp(-q.z*2.1)*smoothstep(0.,.12,q.z);s+=d/l*sin(e*3.2)*w*.026;lit+=cos(e*3.2)*w*.16;}
      if(p.y>base){float d=min(1.,(p.y-base)*7.);s.x+=(sin(p.y*150.+t*1.25)+sin(p.y*83.-t*.9))*.0016*d;s.y+=sin(p.x*9.+t*.6)*.0012*d;}
      vec4 c;
      if(split>=0.){float e=(p.x-split)/.035,g=exp(-e*e);s.x+=e*g*.022;c=p.x<split?(roll<0.?texture2D(A,at(p+s,ra)):saf(A,p+s,ra)):(roll<0.?texture2D(B,at(p+s,rb)):saf(B,p+s,rb));c.rgb+=g*.05;}
      else{float in1=k;
        if(ring>.5){vec2 d=(p-o)*m*vec2(1.,1.12);float l=length(d)+.0001,R=k*(length(m)*1.12+.2),e=(l-R)/.10,w=exp(-e*e)*(1.-k*.55);s+=d/l*sin(e*3.)*w*.05;lit+=cos(e*3.)*w*.13;in1=1.-smoothstep(R-.10,R+.02,l);}
        c=mix(texture2D(A,at(p+s,ra)),vec4(hero((p+s-rb.xy)/rb.zw),1.),in1);}
      if(p.y>base)c.rgb=mix(c.rgb,veil,smoothstep(0.,.05,p.y-base)*soft);
      if(fam>0.)for(int i=0;i<4;i++){vec4 d=it[i];if(d.w<=0.)continue;
        float n=float(i),on=min(1.,d.w);vec2 z=cell2*max(1.,d.w);vec3 far=mix(texture2D(E,mir((p-rb.xy)/rb.zw)).rgb,veil,.35);
        if(p.y>d.y){vec2 r=p+s*1.5;vec4 a=pack(n,vec2((r.x-d.x)/z.x+.5,(r.y-d.y-d.z)/z.y));float g=.5*smoothstep(.5,0.,(p.y-d.y)/z.y);c.rgb=c.rgb*(1.-a.a*g)+mix(far*a.a,a.rgb,on)*g*.85;}
        else{vec4 a=pack(n,vec2((p.x-d.x)/z.x+.5,(d.y-d.z-p.y)/z.y));c.rgb=c.rgb*(1.-a.a)+mix(far*a.a,a.rgb,on);}}
      if(ang.z>0.){vec2 u=(p+s-rb.xy)/rb.zw,v=u,h;float k=-1.;if(pr.y>0.&&u.y<pr.x&&u.y>pr.w&&abs(u.x-.5)<pr.z){if(u.y>pr.w+pr.y){u.y-=min(pr.y,pr.x-u.y);v.x=h.x=.5-pr.z;h.y=u.y;k=-2.;}else{k=(u.x-.5+pr.z)/(2.*pr.z);u.x=.5-pr.z;v.x=.5+pr.z;}}vec2 q=(u-oz.xy)/oz.zw;
        if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec4 a=texture2D(C,q*cs.xy);if(k>=0.)a=mix(a,texture2D(C,(v-oz.xy)/oz.zw*cs.xy),k);else if(k<-1.5)a.rgb*=texture2D(C,(v-oz.xy)/oz.zw*cs.xy).rgb/max(vec3(.05),texture2D(C,(h-oz.xy)/oz.zw*cs.xy).rgb);c.rgb=c.rgb*(1.-a.a*ang.z)+a.rgb*ang.z;}}
      if(mi.w>0.){vec2 q=(p-mi.xy)/ms+vec2(.93,.54);if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){float i=floor(mi.z),n=step(dim,.5),d=mix(mist(i,q),mist(min(i+1.,35.),q),mi.z-i)*mi.w;
        d*=smoothstep(0.,.07,q.x)*smoothstep(0.,.05,q.y)*smoothstep(1.,.95,q.y);
        float a=3.4*pow(mi.z/35.,1.75);vec2 g=(p-mi.xy)/ms*vec2(1.,.882)+vec2(1.15*(1.-exp(-a*4.5)),0.);float w=max(drop(g*88.),.8*drop(g*151.+9.));d=clamp(d*mix(mix(.4+2.3*w,.9+.35*w,smoothstep(0.,.55,d)),1.,smoothstep(.5,1.3,a)),0.,1.);
        c.rgb=mix(mix(c.rgb,mix(vec3(.60,.72,.71),vec3(1.),smoothstep(.0,.62,d)),d*.80),mix(c.rgb,vec3(.86,.97,.94),d*.86),n);}}
      if(ang.z>0.){vec2 d=(p-cp.xy)*vec2(1.,asp)/cp.w;float i=min(4.,floor(ang.x/4.));vec4 a=mix(lid(i,d,ang.x),lid(i+1.,d,ang.x),clamp(ang.x/4.-i,0.,1.));c.rgb=c.rgb*(1.-a.a)+a.rgb;}
      if(fog.x>0.){vec2 q=(p-vec2(.5,fog.z))*vec2(1.,asp);float l=length(q*vec2(1.,.74)),nt=step(dim,.5);vec2 w=q*2.3+vec2(0.,t*.16);w+=(vec2(ns(w*1.4+t*.07),ns(w*1.4+7.-t*.09))-.5)*1.5;
        float a=ns(w)*.5+ns(w*2.1+vec2(-t*.12,t*.3))*.3+ns(w*4.6+vec2(t*.1,t*.5))*.2,r=l+(a-.5)*.7,e=(r-fog.y+.3)/.16,m=smoothstep(.34,.72,a)*(1.-.62*exp(-l*l*9.));
        vec3 f=mix(mix(vec3(.80,.89,.88),vec3(.97,.99,.985),.35+.65*m),mix(veil*1.25,tint,.05+.46*m),nt);c.rgb=mix(c.rgb,f,smoothstep(fog.y,fog.y-.62,r)*fog.x*min(.95,mix(.80,.70,nt)*(.86+.3*m)+.34*exp(-q.x*q.x*5.-q.y*q.y*14.)))+tint*exp(-e*e)*.09*fog.x;}
      gl_FragColor=vec4(c.rgb+tint*lit,1.);}`;
  let gl = null, U = {}, texC, texP, texA, texB, texE, texG, texM, texS, snap, now = null, prev = null, k = 1, ring = 1, o = [.5, .5], cut = -1, seq = 0, T0 = performance.now(), last = 0, raf = 0, asleep = false, tint = [.7, .9, .8], pair = null, dur = 1150;
  let rise = 0, yaw = 0, spin = 0, hand = null, spun = ''; // rise: لحظه‌ی شروع بالا آمدن؛ yaw: زاویه‌ی الان؛ spun: شیشه‌ای که برگه‌ی چرخشش آماده است
  const drops = [];
  /* خانواده: هر محصول یک خانه از برگه‌ی چهارتایی (بلندر/khanevade.py) است: ۲۵۰×۷۶۰ پیکسل، ۳۹ پیکسل برای هر سانت */
  const PACK = ['splash', 'spray', 'cream', 'stick'], SIZE = {splash: [4.9, 19], spray: [4.9, 18], cream: [5.1, 10.5], stick: [5.4, 11.5]}, out = x => 1 - (1 - Math.min(1, Math.max(0, x))) ** 3;
  let fam = null, famK = 0, picked = null, goal = 0, fog = 0, fogOn = false, fogT = 0; // goal: جایی که خط آب آرام به آن می‌رسد
  /* پیس: lid جای در است، از ۰ (بسته) تا ۱ (کنار شیشه در هوا)؛ هر لحظه می‌شود برش گرداند */
  let pss = null, lid = 0, dar = '', mistT = 0; const ease = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x) };
  function boot() {
    gl = cv.getContext('webgl', {alpha: false, antialias: false, powerPreference: 'low-power'}); if (!gl) return;
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(x); return x };
    const P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw gl.getProgramInfoLog(P); gl.useProgram(P);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(P, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    for (const n of ['A', 'B', 'E', 'G', 'M', 'ra', 'rb', 'roll', 'up', 'lamp', 'dim', 'high', 'gy', 'ga', 'S', 'fam', 'fq', 'fx', 'fd', 'cell2', 'it', 'fog', 'tint', 'o', 'asp', 't', 'k', 'ring', 'split', 'base', 'soft', 'veil', 'rip', 'ext', 'C', 'P', 'oz', 'cp', 'cc', 'cs', 'pr', 'mi', 'ang', 'ms']) U[n] = gl.getUniformLocation(P, n);
    const tex = () => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([16, 31, 39, 255])); for (const [q, z] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, q, z); return x };
    texA = tex(); texB = tex(); snap = tex(); gl.activeTexture(gl.TEXTURE2); texE = tex(); gl.activeTexture(gl.TEXTURE3); texG = tex(); gl.activeTexture(gl.TEXTURE4); texM = tex(); gl.activeTexture(gl.TEXTURE5); texS = tex(); gl.activeTexture(gl.TEXTURE6); texP = tex(); gl.activeTexture(gl.TEXTURE7); texC = tex(); ['A', 'B', 'E', 'G', 'M', 'S', 'P', 'C'].forEach((n, i) => gl.uniform1i(U[n], i));
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; box.classList.add('plain'); if (pair) start(cut); else if (now) plain(now.name) });
  }
  try { boot() } catch (e) { console.warn('stage', e); gl = null }
  if (!gl) box.classList.add('plain');

  function fit() { W = box.clientWidth; H = box.clientHeight; ext = Math.max(1, cv.clientHeight / H || 1); const r = Math.min(2, devicePixelRatio || 1), w = Math.round(W * r), h = Math.round(H * ext * r); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h } if (!gl) { if (pair) split(cut); else if (now) plain(now.name) } else wake() }
  const put = (tex, unit, pic) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); if (pic) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic) };
  const size = p => p.videoWidth ? [p.videoWidth, p.videoHeight] : [p.width, p.height];
  const rect = s => { const [x, y, w, h] = frame(s.name, ...size(s.pic)); return [x / W, y / H, w / W, h / H] };

  function group() { // جای هر کس در عکس دسته‌جمعی، به پیکسل: u هر سانت، q کوچک شدن عطر، at[محصول] = [x، خط آب]
    const y = panel || H * .58, b = bottle(now.name), [, , w, h] = frame(now.name, ...size(now.pic)), n = fam ? fam.list.length : 0, u = Math.min((y - 64) * .042, W * .046);
    const q = Math.min(1, 14.5 * u / (h * (FOOT - b.top)), 8.4 * u / (w * b.wide)), X = n > 2 ? {splash: .125, spray: .875, cream: n > 3 ? .30 : .345, stick: .70} : {splash: .17, spray: .17, cream: .79, stick: .79}, at = {};
    for (const d of PACK) at[d] = [X[d] * W, y + (d === 'cream' || d === 'stick' ? 1.3 : .3) * u]; return {u, q, y, at, w, tall: h * (FOOT - b.top), wide: w * b.wide, x: [0, .40, .5, .60, .5][n] * W};
  }
  function kin(ms, dt) { // هر فریمِ خانواده
    const g = group(), A = new Float32Array(16), shut = fam.t1 ? (ms - fam.t1) / 1000 : 0, go = calm.matches ? 9 : dt / (shut ? 620 : 900); famK = Math.max(0, Math.min(1, famK + (shut ? shut > .15 ? -go : 0 : go)));
    const e = famK * famK * (3 - 2 * famK), warm = d => { const want = !picked || shut ? 1 : picked === d ? 1.1 : night(now.name) ? .60 : .68; return fam.lit[d] = (fam.lit[d] ?? 1) + (want - (fam.lit[d] ?? 1)) * Math.min(1, calm.matches ? 1 : dt / 170) };
    fam.list.forEach((d, j) => { const [x0, y] = g.at[d], l = warm(d), half = SIZE[d][0] * g.u / 2 * Math.max(1, l) + 5, x = Math.min(W - half, Math.max(half, x0)), s = calm.matches ? 9 : (ms - fam.t0) / 1000 - .3 - j * .22, far = (y + 40) / H, low = s - .85; if (low > -.18 && !fam.hit[d]) { fam.hit[d] = 1; touch(x, y) }
      A.set([x / W, y / H, (1 - out(s / 1.05)) * far - (low > 0 ? .007 * Math.sin(low * 7) * Math.exp(-low * 2.6) : 0) + far * Math.min(1, shut / .55) ** 2.4, s > 0 ? l : .001], PACK.indexOf(d) * 4) });
    gl.uniform1f(U.fam, Math.max(.0001, e)); gl.uniform1f(U.fq, 1 + (g.q - 1) * e); gl.uniform1f(U.fx, (g.x - W / 2) / g.w * e); gl.uniform1f(U.fd, Math.min(1, warm('edp'))); gl.uniform2f(U.cell2, 250 / 39 * g.u / W, 760 / 39 * g.u / H); gl.uniform4fv(U.it, A);
    if (shut && !famK) { fam = null; gl.uniform1f(U.fam, 0) }
  }
  function press(ms, dt) { // هر فریمِ «پیس»
    const d = SAR[now.name.split('-')[0]], s = pss.s += Math.min(dt, 60) / 1000, B = rect(now), iw = B[2] * W, ih = B[3] * H, X = x => (B[0] + x * B[2]) * W, Y = y => (B[1] + y * B[3]) * H;
    dt = Math.min(dt, 60); lid = Math.max(0, Math.min(1, lid + (pss.shut || s > 2.25 ? -dt / (pss.shut ? 380 : 820) : dt / 860))); if (!pss.shot && !pss.shut && s >= 1.02) { pss.shot = s; mistT = ms; pss.f?.() }
    const up = ease(lid / .62), side = ease((lid - .24) / .76), down = ease((lid - .42) / .58), a = pss.shot ? s - pss.shot : s - 1.02, dip = a < 0 ? ease((a + .09) / .09) : 1 - ease((a - .26) / .16), rise = (d.low - d.top) * ih + 10, r = d.dar[0] * iw, w = d.dar[2] * iw;
    const x1 = Math.min(W - 6 - (w + r) * .80, W / 2 + d.ra * iw + 16 - r * .9), y1 = Math.max(70 - d.dar[1] * ih * .92, Y(d.top) + 4), y0 = Y(d.mid[1]); // جایی که در کنار شیشه در هوا می‌ماند
    gl.uniform4f(U.cp, (X(.5) + (x1 - X(.5)) * side) / W, (y0 - rise * up + (y1 - y0 + rise) * down + Math.sin(s * 2.6) * 2.2 * down) / H, 0, 1 - .08 * side); gl.uniform3f(U.ang, 15 * side + Math.sin(s * 1.9) * .8 * down, 0, Math.min(1, lid * 9));
    gl.uniform4f(U.oz, ...d.baz); gl.uniform4f(U.cc, ...d.dar); gl.uniform4f(U.cs, ...d.at); gl.uniform4f(U.pr, d.ring, .0125 * dip, d.ra + .003, d.top - .005);
    if (!lid && (pss.shot || pss.shut)) { gl.uniform3f(U.ang, 0, 0, 0); pss = null }
  }
  function cloud(ms) { // بخار تا ۳٫۴ ثانیه بعد از پیس می‌ماند، حتی وقتی در بسته شده
    const s = (ms - mistT) / 1000, d = SAR[now.name.split('-')[0]], B = rect(now), k = W * .66; if (s > 3.4) { mistT = 0; return gl.uniform4f(U.mi, 0, 0, 0, 0) }
    gl.uniform4f(U.mi, B[0] + d.noz[0] * B[2], B[1] + (d.noz[1] + .0125 * Math.max(0, 1 - s / .3)) * B[3], Math.min(34.99, 35 * (s / 3.4) ** (1 / 1.75)), 1); gl.uniform2f(U.ms, k / W, k * 300 / 340 / H);
  }
  function draw(ms) {
    raf = 0; if (!gl || asleep || !W) return;
    const dt = Math.max(0, Math.min(50, ms - last)); last = ms; let busy = false;
    if (goal && goal !== panel) { panel += (goal - panel) * Math.min(1, dt / 130); if (Math.abs(goal - panel) < .4) panel = goal; busy = true }
    if (k < 1) { k = Math.min(1, k + dt / dur); busy = true; if (k === 1) prev = null }
    const e = ring ? 1 - (1 - k) ** 2.2 : k * k * (3 - 2 * k);
    gl.viewport(0, 0, cv.width, cv.height);
    if (now) {
      const v = now.pic; if (v.videoWidth) { if (v.readyState > 1) try { put(texB, 1, v) } catch { now.pic = now.back || v } busy = true }
      const B = rect(now); gl.uniform4fv(U.rb, B); gl.uniform4fv(U.ra, pair ? rect(pair) : [0, ext, 1, -ext]); gl.uniform1f(U.ext, ext);
      gl.uniform1f(U.base, kind(now.name) === 'photo' || calm.matches ? 9 : B[1] + B[3] * .61); if (kind(now.name) !== 'photo' && !calm.matches) busy = true;
    }
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, pair ? texA : snap); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, texB); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, texE); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, texG);
    const b = !pair && now && bottle(now.name); let up = 1, lamp = 1;
    if (b && rise) { const s = (ms - rise) / 1000; up = out(s / 1.7); lamp = Math.min(1, Math.max(0, (s - 1.0) / 1.3)); lamp *= lamp * (3 - 2 * lamp); if (s < 2.4) { yaw = 20 * (1 - out(s / 2.4)); spin = 0 } else rise = yaw = 0; busy = true }
    else if (hand !== null && !lid) { yaw += (hand - yaw) * Math.min(1, dt / 55); busy = true }
    else if (yaw || spin) { spin += (-yaw * 46 - spin * 11) * dt / 1000; yaw += spin * dt / 1000; if (Math.abs(yaw) < .03 && Math.abs(spin) < .3) yaw = spin = 0; busy = true }
    gl.uniform1f(U.up, up); gl.uniform1f(U.lamp, lamp); gl.uniform1f(U.high, b ? .607 - b.top : 0); gl.uniform1f(U.dim, now && night(now.name) ? .30 : .74); gl.uniform1f(U.roll, pair && kind(now.name) === 'start' ? calm.matches ? 0 : (ms - T0) / 7500 + 12 : -1);
    gl.uniform1f(U.gy, Math.min(22, Math.max(0, yaw / 2 + 11))); gl.uniform1f(U.ga, b && spun === now.name ? Math.min(1, Math.abs(yaw) / 1.2) : 0);
    if (pss && b) { press(ms, dt); busy = true } else gl.uniform3f(U.ang, 0, 0, 0); if (mistT && b) { cloud(ms); busy = true } else gl.uniform4f(U.mi, 0, 0, 0, 0);
    if (fam && b) { kin(ms, dt); busy = true } else gl.uniform1f(U.fam, 0);
    if (fogOn || fog) { fog = Math.max(0, Math.min(1, fog + (fogOn ? dt / 500 : -dt / 1100))); const g = b && group(); gl.uniform3f(U.fog, fog, 1.75 * (1 - Math.exp(-(ms - fogT) / 800)), g ? (g.y - g.tall / 2) / H : .4); busy = true } else gl.uniform3f(U.fog, 0, 0, 0);
    const r = new Float32Array(24).fill(-1); drops.forEach((d, i) => { const a = (ms - d[2]) / 1000; r.set([d[0], d[1], a], i * 3) }); while (drops.length && ms - drops[0][2] > 2600) drops.shift(); if (drops.length) busy = true;
    gl.uniform3fv(U.rip, r); gl.uniform3fv(U.tint, tint); gl.uniform2fv(U.o, o); gl.uniform1f(U.soft, now && kind(now.name) === 'item' ? .5 * e : 0); gl.uniform3fv(U.veil, now && night(now.name) ? [.05, .11, .14] : [.93, .955, .96]); gl.uniform1f(U.asp, H / W); gl.uniform1f(U.t, (ms - T0) / 1000); gl.uniform1f(U.k, e); gl.uniform1f(U.ring, ring); gl.uniform1f(U.split, pair ? cut : -1);
    gl.drawArrays(gl.TRIANGLES, 0, 3); if (busy) wake();
  }
  const wake = () => { if (!raf && gl && !asleep) raf = requestAnimationFrame(draw) };
  function freeze() { // همین چیزی که الان دیده می‌شود، می‌شود عکس قبلی؛ پس وسط هر حرکتی می‌شود مسیر را عوض کرد
    if (raf) cancelAnimationFrame(raf); raf = 0; draw(performance.now()); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, snap); gl.copyTexImage2D(gl.TEXTURE_2D, 0, gl.RGB, 0, 0, cv.width, cv.height, 0);
  }
  function plain(n) { const [a, b] = still; b.style.cssText = ''; if (a.dataset.n === n && a.classList.contains('on')) return lay(a, n); b.src = src(n); b.dataset.n = n; b.className = 'on'; a.className = ''; still.reverse(); lay(b, n) }
  const lay = (i, n) => { const f = () => { if (!i.naturalWidth) return; const [x, y, w, h] = frame(n, i.naturalWidth, i.naturalHeight); i.style.left = x + 'px'; i.style.top = y + 'px'; i.style.width = w + 'px'; i.style.height = h + 'px' }; i.onload = f; f() };

  const light = () => !(navigator.connection?.saveData || navigator.deviceMemory < 3 || calm.matches); // گوشی ضعیف: بی‌چرخش
  async function sheet(n) { // برگه‌ی ۲۳ زاویه؛ بزرگ است، پس باز شد و رفت روی کارت گرافیک، از حافظه می‌رود
    if (spun === n || !gl || !light() || gl.getParameter(gl.MAX_TEXTURE_SIZE) < 4096) return; const b = await open(await blob(src(n.replace('-edp-', '-gard-')))); if (!gl || now?.name !== n && want !== n) return b.close?.(); put(texG, 3, b); b.close?.(); spun = n; wake();
  }
  function mask(b) { // داخل شیشه حتی جایی که شفاف است؛ لبه‌ی دقیق را خود تصویر می‌دهد
    const c = Object.assign(document.createElement('canvas'), {width: 270, height: 621}), x = c.getContext('2d'), s = 14 / 4; x.fillRect(0, 0, 270, 621); x.translate(b.left * 270, .607 * 621 - 100 * s); x.scale(s, s); x.fillStyle = x.strokeStyle = '#fff'; const p = new Path2D(b.d); x.fill(p); x.strokeStyle = '#000'; x.lineWidth = 1.6; x.stroke(p); put(texM, 4, c);
  }
  const premul = async (n, tex, unit) => { const i = new Image(); i.src = URL.createObjectURL(await blob(src(n))); await i.decode(); if (gl) { gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); put(tex, unit, i); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false) } URL.revokeObjectURL(i.src) };
  async function pump(n) { if (dar === n || !gl || !light()) return; if (!dar) await premul('bokhar', texP, 6); if (now?.name !== n) return; dar = ' '; await premul(n.replace('-edp-', '-pis-'), texC, 7); if (now?.name === n) { dar = n; wake() } }
  function spray(f) { if (!gl || calm.matches || pss || fam || rise || !now) return false; if (dar !== now.name) { if (bottle(now.name)) pump(now.name).catch(() => {}); return false } yaw = spin = 0; pss = {s: 0, f}; wake(); return true }
  const shut = async () => { if (!pss) return; pss.shut = true; wake(); for (let i = 0; pss && i < 40; i++) await new Promise(r => setTimeout(r, 25)) };
  const alone = () => { fam = picked = pss = null; famK = fog = lid = mistT = 0; fogOn = false };
  async function family(list) {
    if (!list) { if (fam && !fam.t1) { if (gl) fam.t1 = performance.now(); else { fam = null; plain(now.name) } wake() } return }
    if (!now || !bottle(now.name)) return; if (!gl) { fam = {list}; return } const n = now.name, id = seq, i = new Image();
    if (fam) { if (fam.t1) Object.assign(fam, {t0: performance.now(), t1: 0, hit: {}}); return wake() }
    const [b] = await Promise.all([blob(src(n.replace('-edp-', '-khan-'))), shut()]); mistT = 0; i.src = URL.createObjectURL(b); await i.decode(); if (id !== seq || !gl) return; if (fam) return family(list); // هم‌زمان دو بار خواسته شد: از نو نیفتند
    if (pss) alone(); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); put(texS, 5, i); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); URL.revokeObjectURL(i.src);
    rise = yaw = spin = 0; fam = {list, t0: performance.now(), t1: 0, lit: {}, hit: {}}; wake();
  }
  const pick = d => { picked = d; if (gl) { if (fam && d && d !== 'edp') { const [x, y] = group().at[d]; touch(x, y) } wake() } else if (now) plain(now.name.replace('-edp-', `-${d || 'edp'}-`)) };
  function hit(x, y) { // کدام محصول زیر انگشت است؛ جلویی‌ها اول
    if (!gl || !now || !bottle(now.name)) return fam ? '' : 'edp'; const g = group(); if (!fam) return Math.abs(x - W / 2) < g.wide / 2 + 8 && y < g.y + 12 && y > g.y - g.tall - 12 ? 'edp' : '';
    return [...PACK].reverse().find(d => { const [a, b] = g.at[d], [w, h] = SIZE[d]; return fam.list.includes(d) && Math.abs(x - a) < w * g.u / 2 + 6 && y < b + 10 && y > b - h * g.u - 8 }) || (Math.abs(x - g.x) < g.wide * g.q / 2 + 6 && y < g.y + 10 && y > g.y - g.tall * g.q - 10 ? 'edp' : '');
  }
  function breath(on) { if (calm.matches || !gl) return false; if (on !== fogOn) { fogOn = on; if (on) fogT = performance.now(); wake() } return true }
  let want = ''; const wait = (p, ms) => Promise.race([p, new Promise(r => setTimeout(r, ms))]).catch(() => {});
  async function show(n, {at = [.5, .5], soft = false, up = false} = {}) {
    const id = ++seq; want = n; if (!gl) { pair = null; now = {name: n}; return plain(n) }
    const v = film(n), live = () => v && v.readyState > 2; let pic, back;
    try { back = await picture(n); pic = live() ? v : back } catch { if (id === seq && !now) box.classList.add('plain'); return }
    if (id !== seq) return; if (!gl) return show(n);
    up = up && !calm.matches && bottle(n); if (bottle(n)) { const g = sheet(n).catch(() => {}), e = await picture('khali-' + n.slice(-4)).catch(() => 0); if (up) await wait(g, 1400); if (id !== seq) return; if (!gl) return show(n); if (e) { put(texE, 2, e); mask(bottle(n)) } else up = false } box.classList.add('live');
    if (now?.name === n && !pair && (now.pic === pic)) { breath(false); return family(null) }
    if (now || pair) freeze(); pair = null; alone(); if (now?.pic?.pause && now.pic !== pic) now.pic.pause();
    now = {name: n, pic, back}; o = at; ring = soft || calm.matches ? 0 : 1; dur = calm.matches ? 260 : ring ? 1150 : 700; k = 0; if (!last) k = 1; last = performance.now(); tint = night(n) ? [.62, .92, .80] : [.9, 1, .97]; yaw = spin = 0; hand = null; rise = up ? last + 350 : 0; if (up) [500, 950, 1500].forEach((d, i) => setTimeout(() => id === seq && touch(W * [.5, .42, .58][i], panel || H * .6), d));
    if (bottle(n)) pump(n).catch(() => {}); put(texB, 1, back); if (pic === v) v.play().catch(() => { now.pic = back }); wake();
    if (v && pic !== v) v.addEventListener('canplay', () => { if (id === seq && gl) v.play().then(() => { if (id !== seq) return v.pause(); freeze(); now = {name: n, pic: v, back}; ring = 0; dur = 900; k = 0; last = performance.now(); wake() }).catch(() => {}) }, {once: true});
  }
  const night = n => !(n.startsWith('s_') || n.endsWith('sobh')), line = () => gl ? ['saf-shab', 'saf-sobh'] : ['kajal-edp-shab', 'kajal-edp-sobh'];
  async function start(x) { // دو دنیا کنار هم
    const id = ++seq; const [L, R] = line(); if (!gl) { pair = {name: L}; now = {name: R}; still.forEach((i, j) => { i.className = 'on'; const n = [L, R][j]; i.src = src(n); i.dataset.n = n; lay(i, n) }); split(x); return Promise.all(still.map(i => i.decode())) }
    const [a, b] = await Promise.all([picture(L), picture(R)]); if (id !== seq) return; if (!gl) return start(x); box.classList.add('live');
    now?.pic?.pause?.(); alone(); pair = {name: L, pic: a}; now = {name: R, pic: b, back: b}; put(texA, 0, a); put(texB, 1, b); k = 1; last = performance.now(); split(x);
  }
  function split(x) { cut = Math.max(0, x); if (gl) wake(); else if (pair) { const [a, b] = still[0].dataset.n.endsWith('shab') ? still : [still[1], still[0]]; b.style.zIndex = 1; const r = parseFloat(b.style.width) || W, l = parseFloat(b.style.left) || 0; b.style.clipPath = `inset(0 0 0 ${x * W - l}px)` } }
  function touch(x, y) { if (calm.matches || !gl) return; drops.push([x / W, y / H, performance.now()]); if (drops.length > 8) drops.shift(); wake() }
  addEventListener('resize', fit); document.addEventListener('visibilitychange', () => { if (!document.hidden) { last = performance.now(); wake() } }); fit();
  return {show, start, split, touch, picture, family, pick, hit, breath, spray, get lid() { return lid }, get ready4() { return dar === now?.name }, get kin() { return fam && !fam.t1 ? fam.list : null }, turn: a => { hand = a === null ? null : Math.max(-22, Math.min(22, a)); if (pss && a !== null) pss.shut = true; wake() }, get yaw() { return yaw }, get turns() { return spun === now?.name }, get gl() { return !!gl }, get name() { return now?.name },
    ready: (...n) => n.reduce((p, x) => p.then(() => (blob(src(x)).catch(() => {}), film(x), 0)), Promise.resolve()),
    panel: (y, slow) => { goal = y; if (slow && gl) return wake(); panel = y; if (now) { if (gl) wake(); else plain(now.name) } }, sleep: b => { if (asleep !== b) { asleep = b; if (b) now?.pic?.pause?.(); else { now?.pic?.play?.()?.catch?.(() => {}); last = performance.now(); wake() } } }};
})();
