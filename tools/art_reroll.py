import subprocess, sys, time, os
os.chdir('/workspace/work/mumyeongnok')
sys.path.insert(0,'tools')
import art_v2

STYLE = art_v2.STYLE
CUSTOM = {
'lr_archeon': (
 "A single colossal ancient figure dominates the frame: the first nameless archivist of all things, a tall slender being in an enormous flowing robe of black paper layered like torn book pages, its hood empty and its face a smooth dark void crossed by one thin vertical seam of white light, long thin arms, one raised hand holding up a slowly turning huge ring of prismatic rainbow holographic light, iridescent star charts and folded constellations unfolding out of the ring, the robe hem dissolving into long ribbons of star-dust and galaxies, smaller worlds orbiting the ring like beads. Low angle from far below so the being towers beyond the frame. Background: a vertical rift torn through deep space, pure white and rainbow light pouring out of the tear, layered papercut nebulas in violet, cyan and rose spiralling around it, no ground, no landscape. Sacred, terrifying, unreadable, beyond every ordinary rank."),
'ur_zerathion': (
 "An immense regal dragon fills the frame from a low angle: a four-legged sky dragon with a very long serpentine neck, a crowned horned reptilian head with a crown-like crest of swept horns, pale ivory and storm-grey scales, enormous membrane wings spread wide behind it, a long tail curling around the broken stone throne, luminous pale patterns along the wing bones, cold glowing eyes, no human features at all, pure dragon. It stands on a broken cloud-carved stone throne high above an endless sea of clouds, layered papercut cloud banks rolling below, a pale sun disc far behind its wings. Pale ivory, storm grey and soft cold white, majestic restrained light, overwhelming scale, the clouds small beneath it."),
}
for cid, body in CUSTOM.items():
    if cid != 'ur_zerathion': continue
    p = f"{STYLE} {body} One single creature only, no text, no letters, no watermark, no frame, no border."
    for attempt in range(4):
        t=time.time()
        r = subprocess.run(['images', p, '--out', f'work/mumyeongnok/tools/art_new/{cid}.png'], capture_output=True, text=True)
        dst=f'tools/art_new/{cid}.png'
        if os.path.exists(dst) and os.path.getsize(dst)>50000:
            print(f'{cid}: OK {time.time()-t:.0f}s', flush=True); break
        print(f'{cid}: retry {(r.stdout+r.stderr)[:120]}', flush=True); time.sleep(20)
    time.sleep(3)
