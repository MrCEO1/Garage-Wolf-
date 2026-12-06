// Ed25519 signature check (RFC 8032), pure JavaScript. Used to check Pack HQ license keys offline.
(function () {
  const p = 2n ** 255n - 19n;
  const q = 2n ** 252n + 27742317777372353535851937790883648493n;
  const mod = (a, m = p) => ((a % m) + m) % m;
  const pow = (b, e, m = p) => { let r = 1n; b = mod(b, m); while (e > 0n) { if (e & 1n) r = r * b % m; b = b * b % m; e >>= 1n; } return r; };
  const inv = (x) => pow(x, p - 2n);
  const d = mod(-121665n * inv(121666n));
  const SQRT_M1 = pow(2n, (p - 1n) / 4n);

  function add(P, Q) {
    const A = mod((P[1] - P[0]) * (Q[1] - Q[0])), B = mod((P[1] + P[0]) * (Q[1] + Q[0]));
    const C = mod(2n * P[3] * Q[3] * d), D = mod(2n * P[2] * Q[2]);
    const E = B - A, F = D - C, G = D + C, H = B + A;
    return [mod(E * F), mod(G * H), mod(F * G), mod(E * H)];
  }
  function mul(s, P) { let Q = [0n, 1n, 1n, 0n]; while (s > 0n) { if (s & 1n) Q = add(Q, P); P = add(P, P); s >>= 1n; } return Q; }
  function equal(P, Q) { return mod(P[0] * Q[2] - Q[0] * P[2]) === 0n && mod(P[1] * Q[2] - Q[1] * P[2]) === 0n; }
  function recoverX(y, sign) {
    if (y >= p) return null;
    const x2 = mod((y * y - 1n) * inv(d * y * y + 1n));
    if (x2 === 0n) return sign ? null : 0n;
    let x = pow(x2, (p + 3n) / 8n);
    if (mod(x * x - x2) !== 0n) x = mod(x * SQRT_M1);
    if (mod(x * x - x2) !== 0n) return null;
    if (Number(x & 1n) !== sign) x = p - x;
    return x;
  }
  const gy = mod(4n * inv(5n)), gx = recoverX(gy, 0);
  const G = [gx, gy, 1n, mod(gx * gy)];
  const le = (bytes) => { let n = 0n; for (let i = bytes.length - 1; i >= 0; i--) n = (n << 8n) + BigInt(bytes[i]); return n; };
  function decompress(b) {
    if (b.length !== 32) return null;
    let y = le(b); const sign = Number(y >> 255n); y &= (1n << 255n) - 1n;
    const x = recoverX(y, sign);
    return x === null ? null : [x, y, 1n, mod(x * y)];
  }
  async function sha512(...parts) {
    const len = parts.reduce((a, b) => a + b.length, 0), all = new Uint8Array(len);
    let o = 0; for (const x of parts) { all.set(x, o); o += x.length; }
    return new Uint8Array(await crypto.subtle.digest("SHA-512", all));
  }
  async function verify(pub, msg, sig) {
    if (pub.length !== 32 || sig.length !== 64) return false;
    const A = decompress(pub), R = decompress(sig.slice(0, 32));
    if (!A || !R) return false;
    const s = le(sig.slice(32)); if (s >= q) return false;
    const h = mod(le(await sha512(sig.slice(0, 32), pub, msg)), q);
    return equal(mul(s, G), add(R, mul(h, A)));
  }
  window.Ed25519 = { verify };
})();
