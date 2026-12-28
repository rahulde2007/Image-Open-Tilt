(function initPro4() {
        var card = document.getElementById("pv28");
        if (!card) return;
        var img = card.querySelector(".pv2i");
        var canvas = card.querySelector(".pv1g");
        var cctx = canvas ? canvas.getContext("2d") : null;
        var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
        var readNum = function (name, fb) { var v = parseFloat(getComputedStyle(card).getPropertyValue(name)); return Number.isFinite(v) ? v : fb; };
        var readStr = function (name) { return getComputedStyle(card).getPropertyValue(name).trim(); };
        function makeBendEase(raw) {
          var kw = { "linear":[0,0,1,1], "ease":[0.25,0.1,0.25,1], "ease-in":[0.42,0,1,1], "ease-out":[0,0,0.58,1], "ease-in-out":[0.42,0,0.58,1] };
          var c = kw[(raw || "").trim()];
          if (!c) { var m = (raw || "").match(/cubic-bezier\(\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*\)/); if (m) c = [+m[1],+m[2],+m[3],+m[4]]; }
          if (!c) c = kw["ease"];
          var x1 = c[0], y1 = c[1], x2 = c[2], y2 = c[3];
          var cx = 3*x1, bx = 3*(x2-x1)-cx, ax = 1-cx-bx, cy = 3*y1, by = 3*(y2-y1)-cy, ay = 1-cy-by;
          var sx = function (t) { return ((ax*t+bx)*t+cx)*t; }, dxf = function (t) { return (3*ax*t+2*bx)*t+cx; }, sy = function (t) { return ((ay*t+by)*t+cy)*t; };
          return function (x) { if (x <= 0) return 0; if (x >= 1) return 1; var t = x; for (var i = 0; i < 6; i++) { var e = sx(t)-x; if (Math.abs(e) < 1e-4) break; var d = dxf(t); if (Math.abs(d) < 1e-6) break; t -= e/d; } return sy(t); };
        }
        var bendRaf = null, dprB = Math.min(window.devicePixelRatio || 1, 2), NB = 64;
        var bnR = new Float32Array(NB * NB), bnG = new Float32Array(NB * NB);
        (function seedBend() { var s = 11; for (var i = 0; i < NB*NB; i++) { s = (s*1664525+1013904223)>>>0; bnR[i] = s/2147483648-1; s = (s*1664525+1013904223)>>>0; bnG[i] = s/2147483648-1; } })();
        function bGrid(g, x, y) {
          var xi = Math.floor(x), yi = Math.floor(y), fx = x-xi, fy = y-yi;
          fx = fx*fx*(3-2*fx); fy = fy*fy*(3-2*fy);
          var x0 = ((xi%NB)+NB)%NB, x1 = (x0+1)%NB, y0 = ((yi%NB)+NB)%NB, y1 = (y0+1)%NB;
          var top = g[y0*NB+x0] + (g[y0*NB+x1]-g[y0*NB+x0])*fx, bot = g[y1*NB+x0] + (g[y1*NB+x1]-g[y1*NB+x0])*fx;
          return top + (bot-top)*fy;
        }
        function bNoise(g, px, py) { return (bGrid(g, px/110, py/70) + 0.5*bGrid(g, px/55+37.7, py/35+11.3)) / 1.5; }
        var LATB = 8, snapData = null, outData = null, latFX = null, latFY = null, latWB = 0, latHB = 0, padB = 0, padDevB = 0, sw = 0, sh = 0;
        function prepareBend(strength) {
          var cw = card.offsetWidth, chh = card.offsetHeight;
          sw = Math.max(2, Math.round(cw*dprB)); sh = Math.max(2, Math.round(chh*dprB));
          padB = Math.ceil(Math.abs(strength)*0.32) + 4; padDevB = Math.round(padB*dprB);
          canvas.style.left = -padB + "px"; canvas.style.top = -padB + "px";
          canvas.style.width = (cw + padB*2) + "px"; canvas.style.height = (chh + padB*2) + "px";
          canvas.width = sw + padDevB*2; canvas.height = sh + padDevB*2;
          outData = cctx.createImageData(canvas.width, canvas.height);
          var sc = document.createElement("canvas"); sc.width = sw; sc.height = sh;
          var scx = sc.getContext("2d");
          if (img && img.naturalWidth) { var k = Math.max(sw/img.naturalWidth, sh/img.naturalHeight), dw = img.naturalWidth*k, dh = img.naturalHeight*k; scx.drawImage(img, (sw-dw)/2, (sh-dh)/2, dw, dh); }
          snapData = scx.getImageData(0, 0, sw, sh).data;
          latWB = Math.ceil(canvas.width/LATB) + 2; latHB = Math.ceil(canvas.height/LATB) + 2;
          latFX = new Float32Array(latWB*latHB); latFY = new Float32Array(latWB*latHB);
          for (var ly = 0; ly < latHB; ly++) {
            var py = (ly*LATB - padDevB) / dprB;
            for (var lx = 0; lx < latWB; lx++) {
              var px = (lx*LATB - padDevB) / dprB, q = (2*px - cw) / (1.4*cw), li = ly*latWB + lx;
              latFX[li] = 0.0016 + 0.09*bNoise(bnR, px, py);
              latFY[li] = 0.4116*(1 - q*q) - 0.41 + 0.09*bNoise(bnG, px, py);
            }
          }
        }
        function renderBend(s, rCss) {
          var rr = rCss*dprB, W = canvas.width, H = canvas.height, src = snapData, dst = outData.data, sDev = s*dprB, invLat = 1/LATB, di = 0;
          for (var y = 0; y < H; y++) {
            var gy = y*invLat, gy0 = gy|0, fyL = gy-gy0, row0 = gy0*latWB, row1 = row0+latWB;
            for (var x = 0; x < W; x++, di += 4) {
              var gx = x*invLat, gx0 = gx|0, fxL = gx-gx0, a = row0+gx0, b = row1+gx0;
              var Fx = (latFX[a] + (latFX[a+1]-latFX[a])*fxL)*(1-fyL) + (latFX[b] + (latFX[b+1]-latFX[b])*fxL)*fyL;
              var Fy = (latFY[a] + (latFY[a+1]-latFY[a])*fxL)*(1-fyL) + (latFY[b] + (latFY[b+1]-latFY[b])*fxL)*fyL;
              var sxf = x - padDevB + sDev*Fx, syf = y - padDevB + sDev*Fy;
              var dx1 = Math.min(sxf, sw-sxf), dy1 = Math.min(syf, sh-syf), d;
              if (dx1 < rr && dy1 < rr) { var ax = rr-dx1, ay = rr-dy1; d = rr - Math.sqrt(ax*ax+ay*ay); } else { d = Math.min(dx1, dy1); }
              if (d <= 0) { dst[di+3] = 0; continue; }
              var sx0 = Math.floor(sxf), sy0 = Math.floor(syf);
              if (sx0 < 0) sx0 = 0; else if (sx0 > sw-2) sx0 = sw-2;
              if (sy0 < 0) sy0 = 0; else if (sy0 > sh-2) sy0 = sh-2;
              var u = Math.min(Math.max(sxf-sx0, 0), 1), v = Math.min(Math.max(syf-sy0, 0), 1);
              var w00 = (1-u)*(1-v), w10 = u*(1-v), w01 = (1-u)*v, w11 = u*v;
              var i00 = (sy0*sw+sx0)*4, i10 = i00+4, i01 = i00+sw*4, i11 = i01+4;
              dst[di] = src[i00]*w00+src[i10]*w10+src[i01]*w01+src[i11]*w11;
              dst[di+1] = src[i00+1]*w00+src[i10+1]*w10+src[i01+1]*w01+src[i11+1]*w11;
              dst[di+2] = src[i00+2]*w00+src[i10+2]*w10+src[i01+2]*w01+src[i11+2]*w11;
              dst[di+3] = d >= 1 ? 255 : 255*d;
            }
          }
          cctx.putImageData(outData, 0, 0);
        }
        function runBend(sign, flightMs) {
          if (!canvas || !cctx || reduced) return;
          var strength = readNum("--pv27", 0); if (!strength) return;
          var explicit = readNum("--pv12", 0), durMs = explicit > 0 ? explicit : flightMs; if (durMs <= 0) return;
          var ease = makeBendEase(readStr("--pvu"));
          var rFrom = parseFloat(getComputedStyle(card).borderTopLeftRadius) || 0, rTo = sign > 0 ? 16 : 32;
          var flightEase = makeBendEase(readStr(sign > 0 ? "--pvw" : "--pvl"));
          if (bendRaf) cancelAnimationFrame(bendRaf);
          prepareBend(strength);
          card.classList.add("is-bending");
          var t0 = performance.now();
          (function tick(now) {
            var p = Math.min((now-t0)/durMs, 1), e = Math.min(Math.max(ease(p), 0), 1), env = Math.sin(Math.PI*e);
            var p2 = Math.min((now-t0)/Math.max(flightMs, 1), 1);
            renderBend(strength*sign*env, rFrom + (rTo-rFrom)*flightEase(p2));
            if (p < 1) { bendRaf = requestAnimationFrame(tick); } else { bendRaf = null; card.classList.remove("is-bending"); }
          })(t0);
        }
        card.addEventListener("click", function (e) {
          e.stopPropagation();
          var open = card.classList.contains("is-open");
          if (open) {
            card.classList.remove("is-open"); card.classList.add("is-closing"); card.setAttribute("aria-expanded", "false");
            runBend(-0.6, readNum("--pvv", 420));
          } else {
            card.classList.remove("is-closing"); card.classList.add("is-open"); card.setAttribute("aria-expanded", "true");
            runBend(1, readNum("--pv13", 620));
          }
        });
        card.addEventListener("animationend", function (e) { if (e.animationName === "pv1s") card.classList.remove("is-closing"); });
        document.addEventListener("click", function (e) {
          if (card.classList.contains("is-open") && !card.contains(e.target)) {
            card.classList.remove("is-open"); card.classList.add("is-closing"); card.setAttribute("aria-expanded", "false");
            runBend(-0.6, readNum("--pvv", 420));
          }
        });
        document.addEventListener("keydown", function (e) {
          if (e.key === "Escape" && card.classList.contains("is-open")) {
            card.classList.remove("is-open"); card.classList.add("is-closing"); card.setAttribute("aria-expanded", "false");
            runBend(-0.6, readNum("--pvv", 420));
          }
        });
      })();