"""Camera solver for 9:16 shots: place groups of world points inside pixel boxes (e.g. faces ABOVE the caption band,
props below it), keep the camera inside a room box, and make the primary group as big as its box allows.
usage: python tools/camsolve.py spec.json   (spec: {shot: {fov, cam0, tgt0, groups: [{pts, box, fill?}], room?, avoid?}})
prints  shot: pos [x,y,z] tgt [x,y,z]  plus each group's resulting pixel bbox."""
import json, sys
import numpy as np
from scipy.optimize import minimize

W, H = 1080, 1920

def project(pos, tgt, fov, P):
    f = tgt - pos; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f)
    d = P - pos; xc, yc, zc = d @ r, d @ u, d @ f
    th = np.tan(np.radians(fov) / 2)
    nx = xc / (np.maximum(zc, 1e-3) * th * W / H); ny = yc / (np.maximum(zc, 1e-3) * th)
    return np.stack([(nx + 1) / 2 * W, (1 - ny) / 2 * H], 1), zc

def solve(spec):
    fov = spec['fov']; groups = [(np.array(g['pts'], float), np.array(g['box'], float), g.get('fill', 0)) for g in spec['groups']]
    room = np.array(spec.get('room', [[-3.0, 0.5, -2.4], [3.0, 2.0, 3.3]]), float); avoid = [np.array(a, float) for a in spec.get('avoid', [])]
    def cost(v):
        pos, tgt = v[:3], v[3:]; c = 0.0
        for P, (x0, y0, x1, y1), fill in groups:
            px, zc = project(pos, tgt, fov, P)
            c += np.sum(np.minimum(zc - 0.2, 0) ** 2) * 1e6
            vx = np.maximum(x0 - px[:, 0], 0) + np.maximum(px[:, 0] - x1, 0); vy = np.maximum(y0 - px[:, 1], 0) + np.maximum(px[:, 1] - y1, 0)
            c += np.sum(vx ** 2 + vy ** 2)
            if fill:
                bw = (px[:, 0].max() - px[:, 0].min()) / (x1 - x0); bh = (px[:, 1].max() - px[:, 1].min()) / (y1 - y0)
                c += fill * 1e5 * (1 - max(bw, bh)) ** 2
        f = tgt - pos; pitch = np.degrees(np.arcsin(f[1] / np.linalg.norm(f))); pmin, pmax = spec.get('pitch', [-22, 12])
        c += (max(pmin - pitch, 0) ** 2 + max(pitch - pmax, 0) ** 2) * 1e5 + max(0.6 - np.linalg.norm(f), 0) * 1e6
        lo, hi = room; c += np.sum(np.maximum(lo - pos, 0) ** 2 + np.maximum(pos - hi, 0) ** 2) * 1e7
        for a in avoid:
            lo2, hi2 = a[0] - 0.08, a[1] + 0.08
            inside = np.all(pos > lo2) and np.all(pos < hi2)
            if inside: c += 1e7 * np.min(np.minimum(pos - lo2, hi2 - pos)) ** 2 + 1e5
        return c
    v0 = np.array(spec['cam0'] + spec['tgt0'], float); best = None
    for k in range(12):
        x0 = v0 + (np.random.RandomState(k).randn(6) * 0.15 if k else 0)
        res = minimize(cost, x0, method='Nelder-Mead', options={'maxiter': 6000, 'xatol': 1e-4, 'fatol': 1e-3})
        if best is None or res.fun < best.fun: best = res
    pos, tgt = best.x[:3], best.x[3:]; tgt = pos + (tgt - pos) / np.linalg.norm(tgt - pos) * 2
    out = {'pos': [round(x, 3) for x in pos], 'tgt': [round(x, 3) for x in tgt], 'cost': round(float(best.fun), 1), 'boxes': []}
    for P, box, _ in groups:
        px, _ = project(pos, tgt, fov, P); out['boxes'].append([int(px[:, 0].min()), int(px[:, 1].min()), int(px[:, 0].max()), int(px[:, 1].max())])
    return out

if __name__ == '__main__':
    S = json.load(open(sys.argv[1])); out = {}
    for k, spec in S.items():
        if len(sys.argv) > 3 and k not in sys.argv[3:]: continue
        out[k] = solve(spec); print(k, json.dumps(out[k]))
    if len(sys.argv) > 2: open(sys.argv[2], 'w').write('export const CAMS = ' + json.dumps({k: {'pos': v['pos'], 'tgt': v['tgt'], 'fov': S[k]['fov']} for k, v in out.items()}) + ';\n')
