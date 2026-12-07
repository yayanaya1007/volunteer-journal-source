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

// .github-sync/scripts/center-operations-hwpx-export.js
var HP = "http://www.hancom.co.kr/hwpml/2011/paragraph";
var monthInput = () => document.querySelector('input[aria-label="\uC6B4\uC601\uD604\uD669 \uBCF4\uACE0 \uC6D4"]')?.value || "";
var text = (value) => String(value ?? "").replace(/\u00a0/g, " ").trim();
var integer = (value) => Math.max(0, Number.parseInt(String(value ?? "").replace(/,/g, ""), 10) || 0);
var centers = ["\uAC15\uACBD\uC74D", "\uC5F0\uBB34\uC74D", "\uC131\uB3D9\uBA74", "\uAD11\uC11D\uBA74", "\uB178\uC131\uBA74", "\uC0C1\uC6D4\uBA74", "\uBD80\uC801\uBA74", "\uC5F0\uC0B0\uBA74", "\uC591\uCD0C\uBA74", "\uAC00\uC57C\uACE1\uBA74", "\uC740\uC9C4\uBA74", "\uCC44\uC6B4\uBA74", "\uCDE8\uC554\uB3D9", "\uBD80\uCC3D\uB3D9"];
function readJson(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "null");
    return value ?? fallback;
  } catch {
    return fallback;
  }
}
function dataForMonth(month) {
  const rows2 = readJson(`volunteer-journal:operations:${month}`, []);
  const extras = readJson(`volunteer-journal:operations-details:${month}`, {});
  const links = (Array.isArray(extras.linkageRows) ? extras.linkageRows : []).filter(
    (row) => text(row.town) || text(row.recipientCategory) || text(row.recipient) || text(row.recipientAddress) || text(row.providerAddress) || text(row.date) || text(row.participants) || text(row.hours) || text(row.activity) || Array.isArray(row.selectedGroups) && row.selectedGroups.length || text(row.extraGroups)
  );
  const normalizeActivity = (value) => text(value).normalize("NFKC").replace(/[\s·•,，.。()（）\-_/]/g, "");
  const dayKey = (value) => {
    const raw = text(value);
    const iso = raw.match(/^\d{4}-(\d{1,2})-(\d{1,2})$/);
    if (iso) return `${Number(iso[1])}-${Number(iso[2])}`;
    const short = raw.match(/(\d{1,2})\s*[./월-]\s*(\d{1,2})/);
    return short ? `${Number(short[1])}-${Number(short[2])}` : normalizeActivity(raw);
  };
  const hasTownHub = (row) => {
    const town = text(row.town);
    const root = town.replace(/[읍면동]$/, "");
    if (!root || town === "공동") return false;
    const names = [
      ...(Array.isArray(row.selectedGroups) ? row.selectedGroups.map((name) => groupLabel(town, text(name))) : []),
      ...String(row.extraGroups || "").split(/\r?\n/).map((name) => name.replace(/^\s*[•·-*]\s*/, "").trim())
    ];
    return names.some((name) => [root + "거점", root + "거점캠프", town + "거점", town + "거점캠프"].includes(normalizeActivity(name)));
  };
  const usedPrograms = new Set();
  const programs = [];
  for (const link of links.filter(hasTownHub)) {
    const town = text(link.town), activity = text(link.activity);
    if (!activity) continue;
    const source = (Array.isArray(extras.programRows) ? extras.programRows : []).find((row) => {
      if (usedPrograms.has(row.id) || text(row.center) !== town || !activity || normalizeActivity(row.content) !== normalizeActivity(activity)) return false;
      if (text(row.date) && text(link.date) && dayKey(row.date) !== dayKey(link.date)) return false;
      if (text(row.participants) && text(link.participants) && integer(row.participants) !== integer(link.participants)) return false;
      return true;
    });
    if (source) usedPrograms.add(source.id);
    programs.push({
      id: `hub-${text(link.id)}`,
      center: town,
      program: source ? text(source.program) : activity,
      content: activity,
      participants: text(link.participants) || text(source && source.participants),
      date: text(link.date) || text(source && source.date)
    });
  }
  const activeRows = (Array.isArray(rows2) ? rows2 : []).filter(
    (row) => text(row.category) || text(row.activities) || text(row.participants) || text(row.participationCount) || text(row.operatingExpense) || text(row.materialExpense) || text(row.mealExpense) || text(row.otherExpense) || Array.isArray(row.selectedGroups) && row.selectedGroups.length || text(row.extraGroups)
  );
  const townOrder = (town) => {
    const index = centers.indexOf(town);
    return index < 0 ? town === "\uACF5\uB3D9" ? centers.length : centers.length + 1 : index;
  };
  programs.sort((a, b) => townOrder(text(a.center)) - townOrder(text(b.center)));
  links.sort((a, b) => townOrder(text(a.town)) - townOrder(text(b.town)));
  const townCount = new Set([
    ...activeRows.map((row) => text(row.town)),
    ...programs.map((row) => text(row.center)),
    ...links.map((row) => text(row.town))
  ].filter(Boolean)).size;
  const groups = /* @__PURE__ */ new Map();
  for (const row of links) {
    const town = text(row.town) || "\uACF5\uB3D9";
    if (!groups.has(town)) groups.set(town, []);
    groups.get(town).push(row);
  }
  return {
    month,
    extras,
    programs,
    links,
    groups: [...groups.entries()].sort((a, b) => townOrder(a[0]) - townOrder(b[0])),
    townshipCount: townCount || integer(extras.townshipCount),
    campCount: integer(extras.campCount),
    newCampCount: integer(extras.newCampCount),
    programPeople: programs.reduce((sum, row) => sum + integer(row.participants), 0),
    linkagePeople: links.reduce((sum, row) => sum + integer(row.participants), 0)
  };
}
function allTables(root) {
  return Array.from(root.getElementsByTagNameNS(HP, "tbl"));
}
function rows(table) {
  return Array.from(table.children).filter((child) => child.namespaceURI === HP && child.localName === "tr");
}
function cells(row) {
  return Array.from(row.children).filter((child) => child.namespaceURI === HP && child.localName === "tc");
}
function rowTexts(row) {
  return cells(row).map((cell) => Array.from(cell.getElementsByTagNameNS(HP, "t")).map((node) => node.textContent || "").join(""));
}
function setCellText(cell, value) {
  for (const paragraph of Array.from(cell.getElementsByTagNameNS(HP, "p"))) {
    for (const child of Array.from(paragraph.children)) {
      if (child.namespaceURI === HP && child.localName === "linesegarray") paragraph.removeChild(child);
    }
  }
  let nodes = Array.from(cell.getElementsByTagNameNS(HP, "t"));
  if (!nodes.length) {
    if (String(value ?? "") === "") return;
    const run = cell.getElementsByTagNameNS(HP, "run").item(0);
    if (!run) throw new Error("\uC6D0\uBCF8 \uC11C\uC2DD\uC758 \uD45C \uC140\uC744 \uCC3E\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.");
    const node = cell.ownerDocument.createElementNS(HP, "hp:t");
    run.appendChild(node);
    nodes = [node];
  }
  nodes[0].textContent = String(value ?? "").replace(/\r?\n/g, " ");
  for (const node of nodes.slice(1)) node.textContent = "";
}
function setRowAddress(row, rowIndex) {
  for (const cell of cells(row)) {
    const address = cell.getElementsByTagNameNS(HP, "cellAddr").item(0);
    if (address) address.setAttribute("rowAddr", String(rowIndex));
  }
}
function replaceRows(table, nextRows) {
  for (const row of rows(table)) table.removeChild(row);
  for (const row of nextRows) table.appendChild(row);
  table.setAttribute("rowCnt", String(nextRows.length));
}
function setTableCellValues(row, values) {
  const tableCells = cells(row);
  if (tableCells.length !== values.length) throw new Error("\uC6D0\uBCF8 \uC11C\uC2DD\uC758 \uD45C \uC5F4 \uAD6C\uC131\uC774 \uC608\uC0C1\uACFC \uB2E4\uB985\uB2C8\uB2E4.");
  tableCells.forEach((cell, index) => setCellText(cell, values[index]));
}
function programDate(value, month) {
  const raw = text(value);
  let match = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) {
    const short = raw.match(/(?:^|\D)(\d{1,2})\s*[./월-]\s*(\d{1,2})/);
    if (!short) return raw;
    match = [raw, month.slice(0, 4), String(Number(short[1])).padStart(2, "0"), String(Number(short[2])).padStart(2, "0")];
  }
  const year = Number(match[1]), m = Number(match[2]), day = Number(match[3]);
  if (!year || m < 1 || m > 12 || day < 1 || day > 31) return raw;
  const weekday = ["\uC77C", "\uC6D4", "\uD654", "\uC218", "\uBAA9", "\uAE08", "\uD1A0"][new Date(year, m - 1, day).getDay()];
  return `${m}.${day}.(${weekday})`;
}
function linkageDate(value) {
  const raw = text(value);
  const iso = raw.match(/^\d{4}-(\d{2})-(\d{2})$/);
  return iso ? `${Number(iso[1])}.${Number(iso[2])}.` : raw;
}
function groupLabel(town, name) {
  if (town === "\uC5F0\uBB34\uC74D" && name === "\uC5F0\uBB34\uC74D \uC5EC\uC131\uC758\uC6A9\uC18C\uBC29\uB300") return "\uC5F0\uBB34\uC5EC\uC131 \uC758\uC6A9\uC18C\uBC29\uB300";
  if (name === `${town} \uAC70\uC810\uCEA0\uD504`) return `${town.replace(/[읍면동]$/, "")}\uAC70\uC810`;
  return name.startsWith(`${town} `) ? name.slice(town.length + 1) : name;
}
function supplierNames(row) {
  const selected = (Array.isArray(row.selectedGroups) ? row.selectedGroups : []).map((name) => groupLabel(text(row.town), text(name)));
  const extras = String(row.extraGroups || "").split(/\r?\n/).map((name) => name.replace(/^\s*[•·\-*]\s*/, "").trim()).filter(Boolean);
  return [.../* @__PURE__ */ new Set([...selected, ...extras])].join(", ");
}
function linkagePeopleCell(row) {
  const people = integer(row.participants);
  const hours = text(row.hours).replace(/\s*시간\s*$/, "");
  return `${people}\uBA85${hours ? `(${hours}\uC2DC\uAC04)` : ""}`;
}
function updateTitle(root, month) {
  const title = Array.from(root.children).find((child) => child.namespaceURI === HP && child.localName === "p");
  const nodes = title ? Array.from(title.getElementsByTagNameNS(HP, "t")) : [];
  if (nodes.length < 3) throw new Error("\uC6D0\uBCF8 \uC11C\uC2DD\uC758 \uC81C\uBAA9\uC744 \uCC3E\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.");
  nodes[0].textContent = `${month.slice(0, 4)}\uB144`;
  nodes[1].textContent = ` ${Number(month.slice(5))}\uC6D4 `;
}
function updateSummary(table, data) {
  const tableRows = rows(table);
  if (tableRows.length < 2 || cells(tableRows[1]).length !== 5) throw new Error("\uC6D0\uBCF8 \uC11C\uC2DD\uC758 \uCD1D\uAD04\uD45C\uB97C \uCC3E\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.");
  setTableCellValues(tableRows[1], [
    data.townshipCount,
    data.campCount,
    data.newCampCount,
    `${data.programs.length}\uAC74 / ${data.programPeople.toLocaleString("ko-KR")}\uBA85`,
    `${data.links.length}\uAC74 / ${data.linkagePeople.toLocaleString("ko-KR")}\uBA85`
  ]);
}
function updatePrograms(table, data) {
  const sourceRows = rows(table);
  if (sourceRows.length < 3) throw new Error("\uC6D0\uBCF8 \uC11C\uC2DD\uC758 \uD504\uB85C\uADF8\uB7A8 \uD45C\uB97C \uCC3E\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.");
  const header = sourceRows[0].cloneNode(true);
  const rowPrototype = sourceRows[1];
  const totalPrototype = sourceRows[sourceRows.length - 1];
  const nextRows = [header];
  for (const [index, item] of data.programs.entries()) {
    const row = rowPrototype.cloneNode(true);
    setTableCellValues(row, [text(item.center), text(item.program), text(item.content), integer(item.participants), programDate(item.date, data.month)]);
    setRowAddress(row, index + 1);
    nextRows.push(row);
  }
  const total = totalPrototype.cloneNode(true);
  const totalCells = cells(total);
  if (totalCells.length !== 2) throw new Error("\uC6D0\uBCF8 \uC11C\uC2DD\uC758 \uD504\uB85C\uADF8\uB7A8 \uD569\uACC4 \uC904\uC744 \uCC3E\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.");
  setTableCellValues(total, ["\uD569   \uACC4", `${data.programs.length}\uAC74  /  ${data.programPeople.toLocaleString("ko-KR")}\uBA85`]);
  setRowAddress(total, nextRows.length);
  nextRows.push(total);
  replaceRows(table, nextRows);
}
function makeLinkageTable(baseTable, totalPrototype, groups, appendTotal, data) {
  const sourceRows = rows(baseTable);
  if (sourceRows.length < 4) throw new Error("\uC6D0\uBCF8 \uC11C\uC2DD\uC758 \uC74D\uBA74\uB3D9\uBCC4 \uC5F0\uACC4 \uD45C\uB97C \uCC3E\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.");
  const headerRows = [sourceRows[0].cloneNode(true), sourceRows[1].cloneNode(true)];
  const nextRows = [...headerRows];
  for (const [town, items] of groups) {
    items.forEach((item) => {
      const row = sourceRows[2].cloneNode(true);
      const values = [town, text(item.recipientCategory), text(item.recipient), text(item.recipientAddress), supplierNames(item), text(item.providerAddress), linkageDate(item.date), linkagePeopleCell(item), text(item.activity), text(item.registered)];
      setTableCellValues(row, values);
      const townCellSize = cells(row)[0].getElementsByTagNameNS(HP, "cellSz").item(0);
      const detailCellSize = cells(sourceRows[3])[0].getElementsByTagNameNS(HP, "cellSz").item(0);
      if (townCellSize && detailCellSize) townCellSize.setAttribute("height", detailCellSize.getAttribute("height"));
      setRowAddress(row, nextRows.length);
      nextRows.push(row);
    });
  }
  if (appendTotal) {
    const total = totalPrototype.cloneNode(true);
    const totalCells = cells(total);
    if (totalCells.length !== 3) throw new Error("\uC6D0\uBCF8 \uC11C\uC2DD\uC758 \uC5F0\uACC4 \uD569\uACC4 \uC904\uC744 \uCC3E\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.");
    setTableCellValues(total, ["\uD569\uACC4", `${data.links.length}\uAC74 / ${data.linkagePeople.toLocaleString("ko-KR")}\uBA85`, ""]);
    setRowAddress(total, nextRows.length);
    nextRows.push(total);
  }
  replaceRows(baseTable, nextRows);
  return baseTable;
}
function updateLinkages(root, tables, data, onlyLinkage = false) {
  if (tables.length < 4) throw new Error("\uC6D0\uBCF8 \uC11C\uC2DD\uC758 \uC74D\uBA74\uB3D9\uBCC4 \uC5F0\uACC4\uC2E4\uC801 \uD45C\uB97C \uCC3E\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.");
  const linkHeading = Array.from(root.children).find(
    (paragraph2) => paragraph2.namespaceURI === HP && paragraph2.localName === "p" && Array.from(paragraph2.getElementsByTagNameNS(HP, "t")).map((node) => node.textContent || "").join("").includes("\uC218\uC694\uACF5\uAE09 \uC5F0\uACC4\uC2E4\uC801")
  );
  if (!linkHeading) throw new Error("\uC6D0\uBCF8 \uC11C\uC2DD\uC758 \uC5F0\uACC4\uC2E4\uC801 \uC81C\uBAA9\uC744 \uCC3E\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.");
  const pageSetup = root.getElementsByTagNameNS(HP, "secPr").item(0);
  const headingRun = linkHeading.getElementsByTagNameNS(HP, "run").item(0);
  if (!pageSetup || !headingRun) throw new Error("\uC6D0\uBCF8 \uC11C\uC2DD\uC758 \uCABD \uC124\uC815\uC744 \uCC3E\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.");
  headingRun.insertBefore(pageSetup.cloneNode(true), headingRun.firstChild);
  linkHeading.setAttribute("pageBreak", "0");
  const linkParagraphs = Array.from(root.children).filter((paragraph2) => {
    if (paragraph2.namespaceURI !== HP || paragraph2.localName !== "p") return false;
    const table2 = paragraph2.getElementsByTagNameNS(HP, "tbl").item(0);
    return table2 && rowTexts(rows(table2)[0]).some((value) => /읍면/.test(value)) && rowTexts(rows(table2)[0]).some((value) => /수요자/.test(value));
  });
  if (linkParagraphs.length < 2) throw new Error("\uC6D0\uBCF8 \uC11C\uC2DD\uC758 \uC74D\uBA74\uB3D9 \uD45C \uD2C0\uC744 \uCC3E\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.");
  const baseTable = linkParagraphs[0].getElementsByTagNameNS(HP, "tbl").item(0);
  const totalTable = linkParagraphs[linkParagraphs.length - 1].getElementsByTagNameNS(HP, "tbl").item(0);
  const totalPrototype = rows(totalTable).at(-1).cloneNode(true);
  const insertionPoint = linkParagraphs[linkParagraphs.length - 1].nextSibling;
  let nextTableId = Math.max(...tables.map((table2) => integer(table2.getAttribute("id")))) + 1;
  for (const paragraph2 of linkParagraphs) root.removeChild(paragraph2);
  const paragraph = linkParagraphs[0].cloneNode(true);
  const table = paragraph.getElementsByTagNameNS(HP, "tbl").item(0);
  table.setAttribute("id", String(nextTableId++));
  makeLinkageTable(table, totalPrototype, data.groups, data.links.length > 0, data);
  root.insertBefore(paragraph, insertionPoint);
  if (onlyLinkage) {
    const keptParagraphs = /* @__PURE__ */ new Set([linkHeading, paragraph]);
    for (const child of Array.from(root.children)) {
      if (child.namespaceURI === HP && child.localName === "p" && !keptParagraphs.has(child)) root.removeChild(child);
    }
  }
}
function removeLinkageSection(root) {
  const heading = Array.from(root.children).find((child) => child.namespaceURI === HP && child.localName === "p" && Array.from(child.getElementsByTagNameNS(HP, "t")).map((node) => node.textContent || "").join("").includes("수요공급 연계실적"));
  if (heading) root.removeChild(heading);
  for (const paragraph of Array.from(root.children)) {
    if (paragraph.namespaceURI !== HP || paragraph.localName !== "p") continue;
    const table = paragraph.getElementsByTagNameNS(HP, "tbl").item(0);
    if (table && rowTexts(rows(table)[0]).some((value) => /읍면/.test(value)) && rowTexts(rows(table)[0]).some((value) => /수요자/.test(value))) root.removeChild(paragraph);
  }
}
async function buildReport(mode = "combined") {
  const month = monthInput();
  if (!/^20\d{2}-(0[1-9]|1[0-2])$/.test(month)) throw new Error("\uBA3C\uC800 \uC6B4\uC601\uD604\uD669 \uBCF4\uACE0 \uC6D4\uC744 \uC120\uD0DD\uD574 \uC8FC\uC138\uC694.");
  const data = dataForMonth(month);
  if (mode === "camp") {
    data.links = [];
    data.groups = [];
    data.linkagePeople = 0;
  }
  if (mode === "linkage") data.programs = [];
  const response = await fetch(new URL("./center-operations-template.hwpx", import.meta.url));
  if (!response.ok) throw new Error("\uC6D0\uBCF8 \uC6B4\uC601\uD604\uD669 \uC11C\uC2DD \uD30C\uC77C\uC744 \uBD88\uB7EC\uC624\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.");
  const source = new Uint8Array(await response.arrayBuffer());
  const files = un(source);
  const section = files["Contents/section0.xml"];
  if (!section) throw new Error("\uC6D0\uBCF8 \uC6B4\uC601\uD604\uD669 \uBCF8\uBB38\uC744 \uCC3E\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.");
  const xml = new DOMParser().parseFromString(Rr(section), "application/xml");
  if (xml.querySelector("parsererror")) throw new Error("\uC6D0\uBCF8 \uC6B4\uC601\uD604\uD669 \uC11C\uC2DD\uC744 \uC77D\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.");
  const root = xml.documentElement;
  const tables = allTables(root);
  if (tables.length < 4) throw new Error("\uC6D0\uBCF8 \uC6B4\uC601\uD604\uD669\uC758 \uD45C \uC11C\uC2DD\uC774 \uBD80\uC871\uD569\uB2C8\uB2E4.");
  updateTitle(root, month);
  if (mode !== "linkage") {
    updateSummary(tables[0], data);
    updatePrograms(tables[1], data);
  }
  if (mode === "camp") removeLinkageSection(root);
  else updateLinkages(root, tables, data, mode === "linkage");
  files["Contents/section0.xml"] = Ur(new XMLSerializer().serializeToString(xml));
  const previewTitle = mode === "linkage" ? "수요공급 연계실적" : mode === "camp" ? "거점캠프 운영현황" : "거점캠프 운영현황 및 수요공급 연계실적";
  files["Preview/PrvText.txt"] = Ur(`${month} 논산시 ${previewTitle}`);
  const entries = Object.fromEntries(Object.entries(files).map(([name, bytes]) => [name, [bytes, { level: name === "mimetype" ? 0 : 6 }]]));
  const archive = hn(entries);
  return new Blob([archive], { type: "application/haansofthwpx" });
}
async function exportReport(mode = "combined") {
  const blob = await buildReport(mode);
  const month = monthInput();
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  const suffix = mode === "linkage" ? "수요공급연계실적" : mode === "camp" ? "거점캠프운영현황" : "거점캠프운영현황_수요공급연계실적";
  anchor.download = `${month}_논산시_${suffix}.hwpx`;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
window.centerOperationsBuildHwpxPreview = buildReport;
window.centerOperationsBuildHwpx = async (mode = "combined") => {
  const blob = await buildReport(mode);
  return blob;
};
window.centerOperationsDownloadHwpx = (mode = "combined") => exportReport(mode).catch((error) => {
    console.error("\uD55C\uAE00 \uC6B4\uC601\uD604\uD669 \uB0B4\uBCF4\uB0B4\uAE30 \uC624\uB958:", error);
    window.alert(error instanceof Error ? error.message : "\uD55C\uAE00 \uC6B4\uC601\uD604\uD669\uC744 \uB9CC\uB4E4\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.");
  });
