"""shots.js builder (self-contained: helpers live in _tmpl/head.js + mid.js). gen2.build(project, kit, looks, sets, people, reset, body, intro)"""
import os
D=os.path.dirname(os.path.abspath(__file__))
def build(proj, kit, looks, sets, people, reset, body, intro):
    h=open(D+'/head.js').read().replace('KIT.js',kit+'.js').replace('LOOKS',looks); m=open(D+'/mid.js').read().replace('RESET',reset)
    W="  const W = (t, bg, fg, sz) => ST.word(t, bg, fg, sz), Y = '#F6E27A', R = '#D8233A', I = '#1F1C33', GR = '#7BD389', BL = '#8FC0FF', OR = '#FFB072';\n"
    P="  const PPL = []; const mk = (look, h, name, sc) => { const t = markToon(new Toon({ ...look, extra: [...(look.extra || [])] }, { height: h }), { ground: 0 }); t.qaName = name; sc.add(t.group); t.group.visible = false; PPL.push(t); return t; };\n"
    open(f'{D}/../{proj}/src/shots.js','w').write(intro+h+sets+W+P+people+m+body+"\n  return { shots: S, cues: CUES };\n}\n")
