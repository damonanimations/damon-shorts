"""Shared shots.js builder: gen.build(project, kit, looks, sets, people, reset, body, intro). Helpers come from lid/src/shots.js."""
import re
def build(proj, kit, looks, sets, people, reset, body, intro):
    s=open('/root/faceless-shorts/lid/src/shots.js').read()
    h=s[s.index("import * as THREE"):s.index("  // ── sets ──")].replace("./core/lid.js",f"./core/{kit}.js")
    i0=h.index("  suit: {"); i1=h.index("\n};\nconst mouth"); h=h[:i0]+looks.rstrip()+h[i1:]
    W="  const W = (t, bg, fg, sz) => ST.word(t, bg, fg, sz), Y = '#F6E27A', R = '#D8233A', I = '#1F1C33', GR = '#7BD389', BL = '#8FC0FF', OR = '#FFB072';\n"
    ppl=s[s.index("  const PPL = []"):].split('\n',1)[0]+'\n'
    mid=s[s.index("  const RIM = "):s.index("  const reset = ")]
    rs="  const reset = () => { OVL.length = 0; "+reset+"\n"+s[s.index("    PPL.forEach((p) => { p.group.visible = false;"):s.index("  const brush = ")]
    ph=s[s.index("  const phone = "):s.index("  const RP = ")]
    out=intro+h+"  // ── sets ──\n"+sets+W+ppl+people+mid+rs+ph+body+"\n  window.CAMS = {};\n  return { shots: S, cues: CUES };\n}\n"
    open(f'/root/faceless-shorts/{proj}/src/shots.js','w').write(out)
