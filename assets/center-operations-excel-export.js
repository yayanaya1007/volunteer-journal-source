// .github-sync/assets/source-layout-zip.js
var x = Uint8Array;
var k = Uint16Array;
var Tr = Int32Array;
var vr = new x([0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0, 0, 0, 0]);
var cr = new x([0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13, 0, 0]);
var xr = new x([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]);
var Gr = function(r, n) {
  for (var t = new k(31), e = 0; e < 31; ++e) t[e] = n += 1 << r[e - 1];
  for (var i = new Tr(t[30]), e = 1; e < 30; ++e) for (var a = t[e]; a < t[e + 1]; ++a) i[a] = a - t[e] << 5 | e;
  return { b: t, r: i };
};
var Or = Gr(vr, 2);
var qr = Or.b;
var zr = Or.r;
qr[28] = 258, zr[258] = 28;
var Lr = Gr(cr, 0);
var kr = Lr.b;
var Cr = Lr.r;
var Ar = new k(32768);
for (y = 0; y < 32768; ++y) X = (y & 43690) >> 1 | (y & 21845) << 1, X = (X & 52428) >> 2 | (X & 13107) << 2, X = (X & 61680) >> 4 | (X & 3855) << 4, Ar[y] = ((X & 65280) >> 8 | (X & 255) << 8) >> 1;
var X;
var y;
var Q = (function(r, n, t) {
  for (var e = r.length, i = 0, a = new k(n); i < e; ++i) r[i] && ++a[r[i] - 1];
  var f = new k(n);
  for (i = 1; i < n; ++i) f[i] = f[i - 1] + a[i - 1] << 1;
  var h;
  if (t) {
    h = new k(1 << n);
    var v = 15 - n;
    for (i = 0; i < e; ++i) if (r[i]) for (var u = i << 4 | r[i], s = n - r[i], o = f[r[i] - 1]++ << s, l = o | (1 << s) - 1; o <= l; ++o) h[Ar[o] >> v] = u;
  } else for (h = new k(e), i = 0; i < e; ++i) r[i] && (h[i] = Ar[f[r[i] - 1]++] >> 15 - r[i]);
  return h;
});
var _ = new x(288);
for (y = 0; y < 144; ++y) _[y] = 8;
var y;
for (y = 144; y < 256; ++y) _[y] = 9;
var y;
for (y = 256; y < 280; ++y) _[y] = 7;
var y;
for (y = 280; y < 288; ++y) _[y] = 8;
var y;
var fr = new x(32);
for (y = 0; y < 32; ++y) fr[y] = 5;
var y;
var Wr = Q(_, 9, 0);
var Yr = Q(_, 9, 1);
var jr = Q(fr, 5, 0);
var Jr = Q(fr, 5, 1);
var gr = function(r) {
  for (var n = r[0], t = 1; t < r.length; ++t) r[t] > n && (n = r[t]);
  return n;
};
var Y = function(r, n, t) {
  var e = n / 8 | 0;
  return (r[e] | r[e + 1] << 8) >> (n & 7) & t;
};
var yr = function(r, n) {
  var t = n / 8 | 0;
  return (r[t] | r[t + 1] << 8 | r[t + 2] << 16) >> (n & 7);
};
var Dr = function(r) {
  return (r + 7) / 8 | 0;
};
var hr = function(r, n, t) {
  return (n == null || n < 0) && (n = 0), (t == null || t > r.length) && (t = r.length), new x(r.subarray(n, t));
};
var Kr = ["unexpected EOF", "invalid block type", "invalid length/literal", "invalid distance", "stream finished", "no stream handler", , "no callback", "invalid UTF-8 data", "extra field too long", "date not in range 1980-2099", "filename too long", "stream finishing", "invalid zip data"];
var L = function(r, n, t) {
  var e = new Error(n || Kr[r]);
  if (e.code = r, Error.captureStackTrace && Error.captureStackTrace(e, L), !t) throw e;
  return e;
};
var Qr = function(r, n, t, e) {
  var i = r.length, a = e ? e.length : 0;
  if (!i || n.f && !n.l) return t || new x(0);
  var f = !t, h = f || n.i != 2, v = n.i;
  f && (t = new x(i * 3));
  var u = function(ir) {
    var ar = t.length;
    if (ir > ar) {
      var tr = new x(Math.max(ar * 2, ir));
      tr.set(t), t = tr;
    }
  }, s = n.f || 0, o = n.p || 0, l = n.b || 0, p = n.l, m = n.d, w = n.m, z = n.n, T = i * 8;
  do {
    if (!p) {
      s = Y(r, o, 1);
      var O = Y(r, o + 1, 3);
      if (o += 3, O) if (O == 1) p = Yr, m = Jr, w = 9, z = 5;
      else if (O == 2) {
        var I = Y(r, o, 31) + 257, F = Y(r, o + 10, 15) + 4, g = I + Y(r, o + 5, 31) + 1;
        o += 14;
        for (var c = new x(g), Z = new x(19), D = 0; D < F; ++D) Z[xr[D]] = Y(r, o + D * 3, 7);
        o += F * 3;
        for (var q = gr(Z), b = (1 << q) - 1, H = Q(Z, q, 1), D = 0; D < g; ) {
          var P = H[Y(r, o, b)];
          o += P & 15;
          var S = P >> 4;
          if (S < 16) c[D++] = S;
          else {
            var B = 0, A = 0;
            for (S == 16 ? (A = 3 + Y(r, o, 3), o += 2, B = c[D - 1]) : S == 17 ? (A = 3 + Y(r, o, 7), o += 3) : S == 18 && (A = 11 + Y(r, o, 127), o += 7); A--; ) c[D++] = B;
          }
        }
        var $ = c.subarray(0, I), E = c.subarray(I);
        w = gr($), z = gr(E), p = Q($, w, 1), m = Q(E, z, 1);
      } else L(1);
      else {
        var S = Dr(o) + 4, U = r[S - 4] | r[S - 3] << 8, C = S + U;
        if (C > i) {
          v && L(0);
          break;
        }
        h && u(l + U), t.set(r.subarray(S, C), l), n.b = l += U, n.p = o = C * 8, n.f = s;
        continue;
      }
      if (o > T) {
        v && L(0);
        break;
      }
    }
    h && u(l + 131072);
    for (var er = (1 << w) - 1, W = (1 << z) - 1, V = o; ; V = o) {
      var B = p[yr(r, o) & er], N = B >> 4;
      if (o += B & 15, o > T) {
        v && L(0);
        break;
      }
      if (B || L(2), N < 256) t[l++] = N;
      else if (N == 256) {
        V = o, p = null;
        break;
      } else {
        var R = N - 254;
        if (N > 264) {
          var D = N - 257, M = vr[D];
          R = Y(r, o, (1 << M) - 1) + qr[D], o += M;
        }
        var J = m[yr(r, o) & W], rr = J >> 4;
        J || L(3), o += J & 15;
        var E = kr[rr];
        if (rr > 3) {
          var M = cr[rr];
          E += yr(r, o) & (1 << M) - 1, o += M;
        }
        if (o > T) {
          v && L(0);
          break;
        }
        h && u(l + 131072);
        var nr = l + R;
        if (l < E) {
          var ur = a - E, lr = Math.min(E, nr);
          for (ur + l < 0 && L(3); l < lr; ++l) t[l] = e[ur + l];
        }
        for (; l < nr; ++l) t[l] = t[l - E];
      }
    }
    n.l = p, n.p = V, n.b = l, n.f = s, p && (s = 1, n.m = w, n.d = m, n.n = z);
  } while (!s);
  return l != t.length && f ? hr(t, 0, l) : t.subarray(0, l);
};
var d = function(r, n, t) {
  t <<= n & 7;
  var e = n / 8 | 0;
  r[e] |= t, r[e + 1] |= t >> 8;
};
var or = function(r, n, t) {
  t <<= n & 7;
  var e = n / 8 | 0;
  r[e] |= t, r[e + 1] |= t >> 8, r[e + 2] |= t >> 16;
};
var wr = function(r, n) {
  for (var t = [], e = 0; e < r.length; ++e) r[e] && t.push({ s: e, f: r[e] });
  var i = t.length, a = t.slice();
  if (!i) return { t: $r, l: 0 };
  if (i == 1) {
    var f = new x(t[0].s + 1);
    return f[t[0].s] = 1, { t: f, l: 1 };
  }
  t.sort(function(C, I) {
    return C.f - I.f;
  }), t.push({ s: -1, f: 25001 });
  var h = t[0], v = t[1], u = 0, s = 1, o = 2;
  for (t[0] = { s: -1, f: h.f + v.f, l: h, r: v }; s != i - 1; ) h = t[t[u].f < t[o].f ? u++ : o++], v = t[u != s && t[u].f < t[o].f ? u++ : o++], t[s++] = { s: -1, f: h.f + v.f, l: h, r: v };
  for (var l = a[0].s, e = 1; e < i; ++e) a[e].s > l && (l = a[e].s);
  var p = new k(l + 1), m = Mr(t[s - 1], p, 0);
  if (m > n) {
    var e = 0, w = 0, z = m - n, T = 1 << z;
    for (a.sort(function(I, F) {
      return p[F.s] - p[I.s] || I.f - F.f;
    }); e < i; ++e) {
      var O = a[e].s;
      if (p[O] > n) w += T - (1 << m - p[O]), p[O] = n;
      else break;
    }
    for (w >>= z; w > 0; ) {
      var S = a[e].s;
      p[S] < n ? w -= 1 << n - p[S]++ - 1 : ++e;
    }
    for (; e >= 0 && w; --e) {
      var U = a[e].s;
      p[U] == n && (--p[U], ++w);
    }
    m = n;
  }
  return { t: new x(p), l: m };
};
var Mr = function(r, n, t) {
  return r.s == -1 ? Math.max(Mr(r.l, n, t + 1), Mr(r.r, n, t + 1)) : n[r.s] = t;
};
var Ir = function(r) {
  for (var n = r.length; n && !r[--n]; ) ;
  for (var t = new k(++n), e = 0, i = r[0], a = 1, f = function(v) {
    t[e++] = v;
  }, h = 1; h <= n; ++h) if (r[h] == i && h != n) ++a;
  else {
    if (!i && a > 2) {
      for (; a > 138; a -= 138) f(32754);
      a > 2 && (f(a > 10 ? a - 11 << 5 | 28690 : a - 3 << 5 | 12305), a = 0);
    } else if (a > 3) {
      for (f(i), --a; a > 6; a -= 6) f(8304);
      a > 2 && (f(a - 3 << 5 | 8208), a = 0);
    }
    for (; a--; ) f(i);
    a = 1, i = r[h];
  }
  return { c: t.subarray(0, e), n };
};
var sr = function(r, n) {
  for (var t = 0, e = 0; e < n.length; ++e) t += r[e] * n[e];
  return t;
};
var Pr = function(r, n, t) {
  var e = t.length, i = Dr(n + 2);
  r[i] = e & 255, r[i + 1] = e >> 8, r[i + 2] = r[i] ^ 255, r[i + 3] = r[i + 1] ^ 255;
  for (var a = 0; a < e; ++a) r[i + a + 4] = t[a];
  return (i + 4 + e) * 8;
};
var Zr = function(r, n, t, e, i, a, f, h, v, u, s) {
  d(n, s++, t), ++i[256];
  for (var o = wr(i, 15), l = o.t, p = o.l, m = wr(a, 15), w = m.t, z = m.l, T = Ir(l), O = T.c, S = T.n, U = Ir(w), C = U.c, I = U.n, F = new k(19), g = 0; g < O.length; ++g) ++F[O[g] & 31];
  for (var g = 0; g < C.length; ++g) ++F[C[g] & 31];
  for (var c = wr(F, 7), Z = c.t, D = c.l, q = 19; q > 4 && !Z[xr[q - 1]]; --q) ;
  var b = u + 5 << 3, H = sr(i, _) + sr(a, fr) + f, P = sr(i, l) + sr(a, w) + f + 14 + 3 * q + sr(F, Z) + 2 * F[16] + 3 * F[17] + 7 * F[18];
  if (v >= 0 && b <= H && b <= P) return Pr(n, s, r.subarray(v, v + u));
  var B, A, $, E;
  if (d(n, s, 1 + (P < H)), s += 2, P < H) {
    B = Q(l, p, 0), A = l, $ = Q(w, z, 0), E = w;
    var er = Q(Z, D, 0);
    d(n, s, S - 257), d(n, s + 5, I - 1), d(n, s + 10, q - 4), s += 14;
    for (var g = 0; g < q; ++g) d(n, s + 3 * g, Z[xr[g]]);
    s += 3 * q;
    for (var W = [O, C], V = 0; V < 2; ++V) for (var N = W[V], g = 0; g < N.length; ++g) {
      var R = N[g] & 31;
      d(n, s, er[R]), s += Z[R], R > 15 && (d(n, s, N[g] >> 5 & 127), s += N[g] >> 12);
    }
  } else B = Wr, A = _, $ = jr, E = fr;
  for (var g = 0; g < h; ++g) {
    var M = e[g];
    if (M > 255) {
      var R = M >> 18 & 31;
      or(n, s, B[R + 257]), s += A[R + 257], R > 7 && (d(n, s, M >> 23 & 31), s += vr[R]);
      var J = M & 31;
      or(n, s, $[J]), s += E[J], J > 3 && (or(n, s, M >> 5 & 8191), s += cr[J]);
    } else or(n, s, B[M]), s += A[M];
  }
  return or(n, s, B[256]), s + A[256];
};
var Vr = new Tr([65540, 131080, 131088, 131104, 262176, 1048704, 1048832, 2114560, 2117632]);
var $r = new x(0);
var Xr = function(r, n, t, e, i, a) {
  var f = a.z || r.length, h = new x(e + f + 5 * (1 + Math.ceil(f / 7e3)) + i), v = h.subarray(e, h.length - i), u = a.l, s = (a.r || 0) & 7;
  if (n) {
    s && (v[0] = a.r >> 3);
    for (var o = Vr[n - 1], l = o >> 13, p = o & 8191, m = (1 << t) - 1, w = a.p || new k(32768), z = a.h || new k(m + 1), T = Math.ceil(t / 3), O = 2 * T, S = function(pr) {
      return (r[pr] ^ r[pr + 1] << T ^ r[pr + 2] << O) & m;
    }, U = new Tr(25e3), C = new k(288), I = new k(32), F = 0, g = 0, c = a.i || 0, Z = 0, D = a.w || 0, q = 0; c + 2 < f; ++c) {
      var b = S(c), H = c & 32767, P = z[b];
      if (w[H] = P, z[b] = H, D <= c) {
        var B = f - c;
        if ((F > 7e3 || Z > 24576) && (B > 423 || !u)) {
          s = Zr(r, v, 0, U, C, I, g, Z, q, c - q, s), Z = F = g = 0, q = c;
          for (var A = 0; A < 286; ++A) C[A] = 0;
          for (var A = 0; A < 30; ++A) I[A] = 0;
        }
        var $ = 2, E = 0, er = p, W = H - P & 32767;
        if (B > 2 && b == S(c - W)) for (var V = Math.min(l, B) - 1, N = Math.min(32767, c), R = Math.min(258, B); W <= N && --er && H != P; ) {
          if (r[c + $] == r[c + $ - W]) {
            for (var M = 0; M < R && r[c + M] == r[c + M - W]; ++M) ;
            if (M > $) {
              if ($ = M, E = W, M > V) break;
              for (var J = Math.min(W, M - 2), rr = 0, A = 0; A < J; ++A) {
                var nr = c - W + A & 32767, ur = w[nr], lr = nr - ur & 32767;
                lr > rr && (rr = lr, P = nr);
              }
            }
          }
          H = P, P = w[H], W += H - P & 32767;
        }
        if (E) {
          U[Z++] = 268435456 | zr[$] << 18 | Cr[E];
          var ir = zr[$] & 31, ar = Cr[E] & 31;
          g += vr[ir] + cr[ar], ++C[257 + ir], ++I[ar], D = c + $, ++F;
        } else U[Z++] = r[c], ++C[r[c]];
      }
    }
    for (c = Math.max(c, D); c < f; ++c) U[Z++] = r[c], ++C[r[c]];
    s = Zr(r, v, u, U, C, I, g, Z, q, c - q, s), u || (a.r = s & 7 | v[s / 8 | 0] << 3, s -= 7, a.h = z, a.p = w, a.i = c, a.w = D);
  } else {
    for (var c = a.w || 0; c < f + u; c += 65535) {
      var tr = c + 65535;
      tr >= f && (v[s / 8 | 0] = u, tr = f), s = Pr(v, s + 1, r.subarray(c, tr));
    }
    a.i = f;
  }
  return hr(h, 0, e + Dr(s) + i);
};
var dr = (function() {
  for (var r = new Int32Array(256), n = 0; n < 256; ++n) {
    for (var t = n, e = 9; --e; ) t = (t & 1 && -306674912) ^ t >>> 1;
    r[n] = t;
  }
  return r;
})();
var br = function() {
  var r = -1;
  return { p: function(n) {
    for (var t = r, e = 0; e < n.length; ++e) t = dr[t & 255 ^ n[e]] ^ t >>> 8;
    r = t;
  }, d: function() {
    return ~r;
  } };
};
var _r = function(r, n, t, e, i) {
  if (!i && (i = { l: 1 }, n.dictionary)) {
    var a = n.dictionary.subarray(-32768), f = new x(a.length + r.length);
    f.set(a), f.set(r, a.length), r = f, i.w = a.length;
  }
  return Xr(r, n.level == null ? 6 : n.level, n.mem == null ? i.l ? Math.ceil(Math.max(8, Math.min(13, Math.log(r.length))) * 1.5) : 20 : 12 + n.mem, t, e, i);
};
var Hr = function(r, n) {
  var t = {};
  for (var e in r) t[e] = r[e];
  for (var e in n) t[e] = n[e];
  return t;
};
var K = function(r, n) {
  return r[n] | r[n + 1] << 8;
};
var j = function(r, n) {
  return (r[n] | r[n + 1] << 8 | r[n + 2] << 16 | r[n + 3] << 24) >>> 0;
};
var mr = function(r, n) {
  return j(r, n) + j(r, n + 4) * 4294967296;
};
var G = function(r, n, t) {
  for (; t; ++n) r[n] = t, t >>>= 8;
};
function rn(r, n) {
  return _r(r, n || {}, 0, 0);
}
function nn(r, n) {
  return Qr(r, { i: 2 }, n && n.out, n && n.dictionary);
}
var Nr = function(r, n, t, e) {
  for (var i in r) {
    var a = r[i], f = n + i, h = e;
    Array.isArray(a) && (h = Hr(e, a[1]), a = a[0]), a instanceof x ? t[f] = [a, h] : (t[f += "/"] = [new x(0), h], Nr(a, f, t, e));
  }
};
var Br = typeof TextEncoder < "u" && new TextEncoder();
var Sr = typeof TextDecoder < "u" && new TextDecoder();
var tn = 0;
try {
  Sr.decode($r, { stream: true }), tn = 1;
} catch {
}
var en = function(r) {
  for (var n = "", t = 0; ; ) {
    var e = r[t++], i = (e > 127) + (e > 223) + (e > 239);
    if (t + i > r.length) return { s: n, r: hr(r, t - 1) };
    i ? i == 3 ? (e = ((e & 15) << 18 | (r[t++] & 63) << 12 | (r[t++] & 63) << 6 | r[t++] & 63) - 65536, n += String.fromCharCode(55296 | e >> 10, 56320 | e & 1023)) : i & 1 ? n += String.fromCharCode((e & 31) << 6 | r[t++] & 63) : n += String.fromCharCode((e & 15) << 12 | (r[t++] & 63) << 6 | r[t++] & 63) : n += String.fromCharCode(e);
  }
};
function Ur(r, n) {
  if (n) {
    for (var t = new x(r.length), e = 0; e < r.length; ++e) t[e] = r.charCodeAt(e);
    return t;
  }
  if (Br) return Br.encode(r);
  for (var i = r.length, a = new x(r.length + (r.length >> 1)), f = 0, h = function(s) {
    a[f++] = s;
  }, e = 0; e < i; ++e) {
    if (f + 5 > a.length) {
      var v = new x(f + 8 + (i - e << 1));
      v.set(a), a = v;
    }
    var u = r.charCodeAt(e);
    u < 128 || n ? h(u) : u < 2048 ? (h(192 | u >> 6), h(128 | u & 63)) : u > 55295 && u < 57344 ? (u = 65536 + (u & 1047552) | r.charCodeAt(++e) & 1023, h(240 | u >> 18), h(128 | u >> 12 & 63), h(128 | u >> 6 & 63), h(128 | u & 63)) : (h(224 | u >> 12), h(128 | u >> 6 & 63), h(128 | u & 63));
  }
  return hr(a, 0, f);
}
function Rr(r, n) {
  if (n) {
    for (var t = "", e = 0; e < r.length; e += 16384) t += String.fromCharCode.apply(null, r.subarray(e, e + 16384));
    return t;
  } else {
    if (Sr) return Sr.decode(r);
    var i = en(r), a = i.s, t = i.r;
    return t.length && L(8), a;
  }
}
var an = function(r, n) {
  return n + 30 + K(r, n + 26) + K(r, n + 28);
};
var on = function(r, n, t) {
  var e = K(r, n + 28), i = Rr(r.subarray(n + 46, n + 46 + e), !(K(r, n + 8) & 2048)), a = n + 46 + e, f = j(r, n + 20), h = t && f == 4294967295 ? sn(r, a) : [f, j(r, n + 24), j(r, n + 42)], v = h[0], u = h[1], s = h[2];
  return [K(r, n + 10), v, u, i, a + K(r, n + 30) + K(r, n + 32), s];
};
var sn = function(r, n) {
  for (; K(r, n) != 1; n += 4 + K(r, n + 2)) ;
  return [mr(r, n + 12), mr(r, n + 4), mr(r, n + 20)];
};
var Fr = function(r) {
  var n = 0;
  if (r) for (var t in r) {
    var e = r[t].length;
    e > 65535 && L(9), n += e + 4;
  }
  return n;
};
var Er = function(r, n, t, e, i, a, f, h) {
  var v = e.length, u = t.extra, s = h && h.length, o = Fr(u);
  G(r, n, f != null ? 33639248 : 67324752), n += 4, f != null && (r[n++] = 20, r[n++] = t.os), r[n] = 20, n += 2, r[n++] = t.flag << 1 | (a < 0 && 8), r[n++] = i && 8, r[n++] = t.compression & 255, r[n++] = t.compression >> 8;
  var l = new Date(t.mtime == null ? Date.now() : t.mtime), p = l.getFullYear() - 1980;
  if ((p < 0 || p > 119) && L(10), G(r, n, p << 25 | l.getMonth() + 1 << 21 | l.getDate() << 16 | l.getHours() << 11 | l.getMinutes() << 5 | l.getSeconds() >> 1), n += 4, a != -1 && (G(r, n, t.crc), G(r, n + 4, a < 0 ? -a - 2 : a), G(r, n + 8, t.size)), G(r, n + 12, v), G(r, n + 14, o), n += 16, f != null && (G(r, n, s), G(r, n + 6, t.attrs), G(r, n + 10, f), n += 14), r.set(e, n), n += v, o) for (var m in u) {
    var w = u[m], z = w.length;
    G(r, n, +m), G(r, n + 2, z), r.set(w, n + 4), n += 4 + z;
  }
  return s && (r.set(h, n), n += s), n;
};
var fn = function(r, n, t, e, i) {
  G(r, n, 101010256), G(r, n + 8, t), G(r, n + 10, t), G(r, n + 12, e), G(r, n + 16, i);
};
function hn(r, n) {
  n || (n = {});
  var t = {}, e = [];
  Nr(r, "", t, n);
  var i = 0, a = 0;
  for (var f in t) {
    var h = t[f], v = h[0], u = h[1], s = u.level == 0 ? 0 : 8, o = Ur(f), l = o.length, p = u.comment, m = p && Ur(p), w = m && m.length, z = Fr(u.extra);
    l > 65535 && L(11);
    var T = s ? rn(v, u) : v, O = T.length, S = br();
    S.p(v), e.push(Hr(u, { size: v.length, crc: S.d(), c: T, f: o, m, u: l != f.length || m && p.length != w, o: i, compression: s })), i += 30 + l + z + O, a += 76 + 2 * (l + z) + (w || 0) + O;
  }
  for (var U = new x(a + 22), C = i, I = a - i, F = 0; F < e.length; ++F) {
    var o = e[F];
    Er(U, o.o, o, o.f, o.u, o.c.length);
    var g = 30 + o.f.length + Fr(o.extra);
    U.set(o.c, o.o + g), Er(U, i, o, o.f, o.u, o.c.length, o.o, o.m), i += 16 + g + (o.m ? o.m.length : 0);
  }
  return fn(U, i, e.length, I, C), U;
}
function un(r, n) {
  for (var t = {}, e = r.length - 22; j(r, e) != 101010256; --e) (!e || r.length - e > 65558) && L(13);
  var i = K(r, e + 8);
  if (!i) return {};
  var a = j(r, e + 16), f = a == 4294967295 || i == 65535;
  if (f) {
    var h = j(r, e - 12);
    f = j(r, h) == 101075792, f && (i = j(r, h + 32), a = j(r, h + 48));
  }
  for (var v = n && n.filter, u = 0; u < i; ++u) {
    var s = on(r, a, f), o = s[0], l = s[1], p = s[2], m = s[3], w = s[4], z = s[5], T = an(r, z);
    a = w, (!v || v({ name: m, size: l, originalSize: p, compression: o })) && (o ? o == 8 ? t[m] = nn(r.subarray(T, T + l), { out: new x(p) }) : L(14, "unknown compression type " + o) : t[m] = hr(r, T, T + l));
  }
  return t;
}

// .github-sync/scripts/center-operations-excel-export.js
var MAIN = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
var REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
var PKG = "http://schemas.openxmlformats.org/package/2006/relationships";
var monthInput = () => document.querySelector('[aria-label="\uC6B4\uC601\uD604\uD669 \uBCF4\uACE0 \uC6D4"]')?.value || "";
var read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key) || "null") ?? fallback;
  } catch {
    return fallback;
  }
};
var int = (value) => Math.max(0, Number.parseInt(String(value ?? "").replace(/,/g, ""), 10) || 0);
var clean = (value) => String(value ?? "").trim();
var esc = globalThis.CSS?.escape || ((value) => value.replace(/[^a-zA-Z0-9_-]/g, "\\$&"));
var colNum = (letters) => {
  let n = 0;
  for (const c of letters) n = n * 26 + c.charCodeAt(0) - 64;
  return n;
};
var colLetters = (n) => {
  let s = "";
  for (; n; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + (n - 1) % 26) + s;
  return s;
};
var colOf = (ref) => ref.match(/^[A-Z]+/i)?.[0].toUpperCase() || "";
var parseXml = (bytes) => {
  const xml = new DOMParser().parseFromString(Rr(bytes), "application/xml");
  if (xml.querySelector("parsererror")) throw new Error("\uC5D1\uC140 \uC6D0\uBCF8 \uC591\uC2DD\uC744 \uC77D\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.");
  return xml;
};
var serialize = (xml) => Ur(new XMLSerializer().serializeToString(xml));
var cellText = (cell) => [...cell.getElementsByTagNameNS(MAIN, "t")].map((node) => node.textContent || "").join("");
function worksheetNames(files) {
  const workbook = parseXml(files["xl/workbook.xml"]), rels = parseXml(files["xl/_rels/workbook.xml.rels"]);
  const relationships = new Map([...rels.getElementsByTagNameNS(PKG, "Relationship")].map((node) => [node.getAttribute("Id"), node.getAttribute("Target")]));
  return [...workbook.getElementsByTagNameNS(MAIN, "sheet")].map((sheet) => {
    const target = relationships.get(sheet.getAttributeNS(REL, "id")) || "";
    const path = target.startsWith("/") ? target.slice(1) : target.startsWith("xl/") ? target : `xl/${target.replace(/^\.\//, "")}`;
    return { name: sheet.getAttribute("name"), path };
  });
}
function rowsOf(xml) {
  const data = xml.getElementsByTagNameNS(MAIN, "sheetData").item(0);
  return [...data.children].filter((node) => node.localName === "row");
}
function getRow(xml, number) {
  return rowsOf(xml).find((row) => Number(row.getAttribute("r")) === number) || null;
}
function getCell(row, column) {
  return [...row.children].find((cell) => cell.localName === "c" && colOf(cell.getAttribute("r") || "") === column) || null;
}
function clearContent(cell, keepFormula = false) {
  for (const child of [...cell.children]) if (child.localName === "v" || child.localName === "is" || child.localName === "f" && !keepFormula) cell.removeChild(child);
  cell.removeAttribute("t");
}
function setValue(cell, value, { keepFormula = false } = {}) {
  clearContent(cell, keepFormula);
  if (typeof value === "number" && Number.isFinite(value)) {
    const v = cell.ownerDocument.createElementNS(MAIN, "v");
    v.textContent = String(value);
    cell.appendChild(v);
    return;
  }
  const text = String(value ?? "");
  if (!text) return;
  cell.setAttribute("t", "inlineStr");
  const is = cell.ownerDocument.createElementNS(MAIN, "is"), t = cell.ownerDocument.createElementNS(MAIN, "t");
  t.textContent = text;
  if (text !== text.trim()) t.setAttributeNS("http://www.w3.org/XML/1998/namespace", "xml:space", "preserve");
  is.appendChild(t);
  cell.appendChild(is);
}
function addCell(row, column, templateCell, reference) {
  const doc = row.ownerDocument, cell = doc.createElementNS(MAIN, "c");
  cell.setAttribute("r", reference);
  const style = templateCell?.getAttribute("s");
  if (style) cell.setAttribute("s", style);
  const target = colNum(column);
  const before = [...row.children].find((node) => node.localName === "c" && colNum(colOf(node.getAttribute("r") || "")) > target);
  row.insertBefore(cell, before || null);
  return cell;
}
function writeCell(xml, rowNum, column, value, { styleRow = 6, keepFormula = false } = {}) {
  const row = getRow(xml, rowNum);
  if (!row) throw new Error(`\uC5D1\uC140 ${rowNum}\uD589 \uD2C0\uC744 \uCC3E\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.`);
  const templateRow = getRow(xml, styleRow);
  const templateCell = templateRow && getCell(templateRow, column);
  const cell = getCell(row, column) || addCell(row, column, templateCell, `${column}${rowNum}`);
  setValue(cell, value, { keepFormula });
  return cell;
}
function clearRows(xml, from, to, keepCell) {
  for (let r = from; r <= to; r++) {
    const row = getRow(xml, r);
    if (!row) continue;
    for (const cell of [...row.children].filter((n) => n.localName === "c")) {
      if (keepCell?.(r, colOf(cell.getAttribute("r") || ""), cell)) continue;
      clearContent(cell);
    }
  }
}
function setDimension(xml, rows, columns) {
  const dim = xml.getElementsByTagNameNS(MAIN, "dimension").item(0);
  if (!dim) return;
  dim.setAttribute("ref", `A1:${columns}${Math.max(1, rows)}`);
}
function ensureRows(xml, lastRow, templateRowNumber) {
  const data = xml.getElementsByTagNameNS(MAIN, "sheetData").item(0);
  let current = rowsOf(xml);
  const model = getRow(xml, templateRowNumber) || current.at(-1);
  if (!model) return;
  for (let n = (current.at(-1) ? Number(current.at(-1).getAttribute("r")) : 0) + 1; n <= lastRow; n++) {
    const row = model.cloneNode(true);
    row.setAttribute("r", String(n));
    for (const cell of [...row.children].filter((x2) => x2.localName === "c")) {
      cell.setAttribute("r", `${colOf(cell.getAttribute("r") || "A1")}${n}`);
      clearContent(cell);
    }
    data.appendChild(row);
  }
}
function dataFor(month) {
  const rows = read(`volunteer-journal:operations:${month}`, []), extra = read(`volunteer-journal:operations-details:${month}`, { programRows: [], linkageRows: [] });
  const groups = read("volunteer-journal:centers", {}), centers = [...document.querySelectorAll('[aria-label="\uC74D\uBA74\uB3D9"] option')].map((o) => o.value).filter((v, i, a) => v && v !== "\uACF5\uB3D9" && a.indexOf(v) === i);
  const groupList = (row) => [.../* @__PURE__ */ new Set([...row.selectedGroups || [], ...String(row.extraGroups || row.groupNames || "").split(/[\n,，;；]+/).map(clean).filter(Boolean)])];
  const townIndex = (town) => {
    const i = centers.indexOf(town);
    return i < 0 ? centers.length + 1 : i;
  };
  const active = [...rows].filter((r) => r.town || r.category || r.activities || r.participants || r.participationCount || groupList(r).length).sort((a, b) => townIndex(a.town) - townIndex(b.town));
  const sum = (key) => active.reduce((total, row) => total + int(row[key]), 0);
  const expense = active.reduce((total, row) => total + ["operatingExpense", "materialExpense", "mealExpense", "otherExpense"].reduce((part, key) => part + int(row[key]), 0), 0);
  const notes = (row) => [["\uC6B4\uC601\uBE44", row.operatingExpense], ["\uC7AC\uB8CC\uBE44", row.materialExpense], ["\uAE09\uC2DD\uBE44", row.mealExpense], ["\uAE30\uD0C0", row.otherExpense]].filter(([, v]) => v).map(([label, v]) => `${label}: ${v}`).join("\n");
  const activityRows = active.flatMap((row) => String(row.activities || "").split(/\n+/).map(clean).filter(Boolean).map((text) => [row.town, text]));
  const roster = centers.flatMap((town) => (Array.isArray(groups[town]) ? groups[town] : []).map((name, index) => [index === 0 ? town : "", name]));
  return { month, centers, active, extra, groups, groupList, sum, expense, notes, activityRows, roster };
}
function populateMain(xml, data) {
  const titleRow = getRow(xml, 2);
  if (titleRow) writeCell(xml, 2, "A", `${Number(data.month.slice(5))}\uC6D4 \uC790\uC6D0\uBD09\uC0AC \uC74D\uBA74\uB3D9 \uC6B4\uC601 \uD604\uD669`, { styleRow: 2 });
  const formulaRow = getRow(xml, 5);
  if (formulaRow) {
    writeCell(xml, 5, "B", "\uACC4", { styleRow: 5 });
    writeCell(xml, 5, "D", data.active.reduce((s, r) => s + data.groupList(r).length, 0), { styleRow: 5, keepFormula: true });
    writeCell(xml, 5, "F", data.sum("participants"), { styleRow: 5, keepFormula: true });
    writeCell(xml, 5, "G", data.sum("participationCount"), { styleRow: 5, keepFormula: true });
    writeCell(xml, 5, "I", `\uCD1D \uC0AC\uC6A9\uC561: ${data.expense.toLocaleString("ko-KR")}`, { styleRow: 5 });
  }
  const template = getRow(xml, 6);
  if (!template) throw new Error("\uC5D1\uC140 \uC74D\uBA74\uB3D9 \uD45C\uC758 \uC785\uB825 \uD589\uC744 \uCC3E\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.");
  const last = Math.max(rowsOf(xml).reduce((n, row) => Math.max(n, Number(row.getAttribute("r"))), 0), data.active.length + 5);
  ensureRows(xml, last, 6);
  clearRows(xml, 6, last);
  for (const [i, row] of data.active.entries()) {
    const rn2 = i + 6, names = data.groupList(row);
    [["A", row.category], ["B", i === 0 ? "\uB17C\uC0B0\uC2DC" : ""], ["C", row.town], ["D", names.length], ["E", names.join("\n")], ["F", int(row.participants)], ["G", int(row.participationCount)], ["H", row.activities], ["I", data.notes(row)]].forEach(([col, value]) => writeCell(xml, rn2, col, value, { styleRow: 6 }));
  }
  const ws = xml.getElementsByTagNameNS(MAIN, "worksheet").item(0);
  setDimension(xml, last, "J");
  return ws;
}
function populateActivities(xml, data) {
  const last = Math.max(rowsOf(xml).reduce((n, row) => Math.max(n, Number(row.getAttribute("r"))), 0), data.activityRows.length + 1);
  ensureRows(xml, last, 2);
  clearRows(xml, 2, last);
  data.activityRows.forEach(([town, activity], i) => {
    const rn2 = i + 2;
    writeCell(xml, rn2, "A", town, { styleRow: 2 });
    writeCell(xml, rn2, "B", activity, { styleRow: 2 });
  });
  setDimension(xml, last, "B");
}
function populateMatrix(xml, data) {
  const header = getRow(xml, 1);
  if (!header) throw new Error("\uC5D1\uC140 \uCC38\uC5EC\uC778\uC6D0 \uD45C\uC758 \uC81C\uBAA9 \uD589\uC744 \uCC3E\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.");
  const headerValue = (col) => {
    const cell = getCell(header, col);
    return cell ? cellText(cell) : "";
  };
  const left = ["B", "C", "D", "E", "F", "G", "H"].map(headerValue), right = ["J", "K", "L", "M", "N", "O", "P"].map(headerValue), towns = [...left, ...right];
  const record = (town) => data.active.find((row) => row.town === town) || {};
  writeCell(xml, 2, "A", "\uCC38\uC5EC\uC778\uC6D0\u2192", { styleRow: 2 });
  writeCell(xml, 3, "A", "\uD504\uB85C\uADF8\uB7A8\n\uCC38\uC5EC\uD69F\uC218", { styleRow: 3 });
  for (const [i, col] of ["B", "C", "D", "E", "F", "G", "H", "J", "K", "L", "M", "N", "O", "P"].entries()) {
    const row = record(towns[i]);
    writeCell(xml, 2, col, int(row.participants), { styleRow: 2 });
    writeCell(xml, 3, col, int(row.participationCount), { styleRow: 3 });
  }
  writeCell(xml, 2, "Q", data.sum("participants"), { styleRow: 2, keepFormula: true });
  writeCell(xml, 3, "Q", data.sum("participationCount"), { styleRow: 3, keepFormula: true });
  const groupRows = towns.map((town) => Array.isArray(data.groups[town]) ? data.groups[town] : []), max = Math.max(1, ...groupRows.map((v) => v.length)), last = Math.max(rowsOf(xml).reduce((n, row) => Math.max(n, Number(row.getAttribute("r"))), 0), max + 3);
  ensureRows(xml, last, 4);
  clearRows(xml, 4, last);
  for (let i = 0; i < max; i++) {
    const rn2 = i + 4;
    writeCell(xml, rn2, "A", i + 1, { styleRow: 4 });
    writeCell(xml, rn2, "I", i + 1, { styleRow: 4 });
    left.forEach((town, j2) => writeCell(xml, rn2, colLetters(j2 + 2), groupRows[j2]?.[i] || "", { styleRow: 4 }));
    right.forEach((town, j2) => writeCell(xml, rn2, colLetters(j2 + 10), groupRows[j2 + 7]?.[i] || "", { styleRow: 4 }));
  }
  setDimension(xml, last, "Q");
}
function populateRoster(xml, data) {
  const last = Math.max(1 + data.roster.length + data.centers.length, rowsOf(xml).reduce((n, row) => Math.max(n, Number(row.getAttribute("r"))), 0));
  ensureRows(xml, last, 2);
  clearRows(xml, 2, last);
  let r = 2;
  for (const town of data.centers) {
    const names = Array.isArray(data.groups[town]) ? data.groups[town] : [];
    for (const [i, name] of names.entries()) {
      writeCell(xml, r, "A", i === 0 ? town : "", { styleRow: 2 });
      writeCell(xml, r, "B", name, { styleRow: 2 });
      r++;
    }
    r++;
  }
  setDimension(xml, last, "B");
}
async function buildCenterOperationsExcel() {
  const month = monthInput();
  if (!/^20\d{2}-(0[1-9]|1[0-2])$/.test(month)) throw new Error("\uBA3C\uC800 \uC6B4\uC601\uD604\uD669 \uBCF4\uACE0 \uC6D4\uC744 \uC120\uD0DD\uD574 \uC8FC\uC138\uC694.");
  const response = await fetch(new URL("../assets/center-operations-excel-template.xlsx", import.meta.url));
  if (!response.ok) throw new Error("\uC5D1\uC140 \uC6D0\uBCF8 \uC11C\uC2DD \uD30C\uC77C\uC744 \uBD88\uB7EC\uC624\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.");
  const files = un(new Uint8Array(await response.arrayBuffer()));
  const data = dataFor(month), sheets = worksheetNames(files);
  const update = (name, fn2) => {
    const sheet = sheets.find((s) => s.name === name);
    if (!sheet || !files[sheet.path]) throw new Error(`\uC5D1\uC140 \uC6D0\uBCF8\uC758 ${name} \uC2DC\uD2B8\uB97C \uCC3E\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.`);
    const xml = parseXml(files[sheet.path]);
    fn2(xml);
    files[sheet.path] = serialize(xml);
  };
  update("11\uC6D4", (xml) => populateMain(xml, data));
  update("\uBD09\uC0AC\uB0B4\uC6A9", (xml) => populateActivities(xml, data));
  update("\uCC38\uC5EC\uC778\uC6D0 \uBC0F \uCC38\uC5EC\uD69F\uC218", (xml) => populateMatrix(xml, data));
  update("\uB2E8\uCCB4", (xml) => populateRoster(xml, data));
  const book = parseXml(files["xl/workbook.xml"]);
  const monthlySheet = [...book.getElementsByTagNameNS(MAIN, "sheet")].find((s) => s.getAttribute("name") === "11\uC6D4");
  if (monthlySheet) monthlySheet.setAttribute("name", `${Number(month.slice(5))}\uC6D4`);
  const names = book.getElementsByTagNameNS(MAIN, "definedName");
  for (const item of names) {
    const text = item.textContent || "";
    if (text.includes("!$A$1:$I$90")) item.textContent = text.replace("11\uC6D4", "" + Number(month.slice(5)) + "\uC6D4").replace("$I$90", "$I$" + Math.max(6, data.active.length + 5));
  }
  files["xl/workbook.xml"] = serialize(book);
  const archive = hn(Object.fromEntries(Object.entries(files).map(([name, bytes]) => [name, [bytes, { level: 6 }]])));
  return new Blob([archive], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}
async function download() {
  const blob = await buildCenterOperationsExcel(), month = monthInput(), url = URL.createObjectURL(blob), a = document.createElement("a");
  a.href = url;
  a.download = `${month}_\uC790\uC6D0\uBD09\uC0AC_\uC74D\uBA74\uB3D9_\uC6B4\uC601\uD604\uD669.xlsx`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
window.centerOperationsBuildExcelPreview = buildCenterOperationsExcel;
document.addEventListener("click", (event) => {
  const origin = event.target, button = origin instanceof Element ? origin.closest("button") : null;
  if (!button || !button.textContent.trim().includes("\uC74D\uBA74\uB3D9\uC6B4\uC601\uD604\uD669 \uC5D1\uC140\uC800\uC7A5")) return;
  event.preventDefault();
  event.stopPropagation();
  event.stopImmediatePropagation();
  download().catch((error) => {
    console.error("\uC5D1\uC140 \uC6B4\uC601\uD604\uD669 \uB0B4\uBCF4\uB0B4\uAE30 \uC624\uB958:", error);
    window.alert(error instanceof Error ? error.message : "\uC5D1\uC140 \uD30C\uC77C\uC744 \uB9CC\uB4E4\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.");
  });
}, true);
export {
  buildCenterOperationsExcel
};
