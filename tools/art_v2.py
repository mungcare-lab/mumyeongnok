#!/usr/bin/env python3
"""무명록 카드 일러스트 v2 — 가시성/배경 다양화/등급 차별화 재생성 파이프라인.

- 프롬프트: 캐릭터 묘사(v1 유지) + 캐릭터별 고유 배경 + 등급별 스케일 + 조명/가독성 규칙
- 생성: `images` 내장 명령 (유료 호출 0회)
- 후처리: PIL로 720x1080 크롭/리사이즈 → WebP(품질 82) → public/art/{id}.webp

usage:
  python3 tools/art_v2.py prompt <id> ...      # 프롬프트 출력(확인용)
  python3 tools/art_v2.py gen <id> ...         # tools/art_new/{id}.png 로 생성(있으면 skip)
  python3 tools/art_v2.py pack <id> ...        # public/art/{id}.webp 로 변환
  python3 tools/art_v2.py packall              # tools/art_new 전체 변환
"""
import json, os, subprocess, sys, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))   # work/mumyeongnok
NEW = os.path.join(ROOT, 'tools', 'art_new')                          # work/mumyeongnok/tools/art_new
OUT = os.path.join(ROOT, 'public', 'art')

STYLE = (
    "Storybook dark fantasy character illustration, hand-painted gouache with layered papercut collage texture, "
    "paper grain, soft painterly edges, the warm lantern-lit fairytale mood of a firefly library. "
    "Clear readable lighting: the figure is backlit and rim-lit so its outline glows, and the space right behind it "
    "is filled with luminous haze, mist, glow or pale sky that is clearly lighter than the dark figure, so the "
    "silhouette, face and weapon read at a glance even at thumbnail size. One strong focal light behind the character, "
    "clean uncluttered shapes around the head and shoulders, no busy detail near the face. "
    "One single character only, full body, centered, large in the frame, head in the upper third, "
    "vertical 2:3 portrait composition, no text, no letters, no watermark, no frame, no border."
)

GRADE = {
    'N': "Scale of an ordinary wanderer of a small story: humble, grounded, nothing divine, surrounded by a quiet everyday landscape.",
    'R': "Presence of a seasoned veteran of some renown: confident stance, richer costume detail, a faint aura of power in the air.",
    'SR': "Presence of a legendary figure of the age: imposing, magic visibly stirring in the air and light around them.",
    'SSR': "Presence of a mythic being: towering scale, radiant aura, the weather and landscape bending around them.",
    'UR': "Presence of a godlike sovereign seen from a low angle: colossal scale that dwarfs the landscape, sacred light breaking out behind them, the whole sky answering them, awe and stillness.",
    'LR': "A primordial being beyond every other grade: the frame can barely contain them, landscapes read as small beneath them, rings of stars and folded dimensions turn around them, awe bordering on fear, unlike any ordinary character.",
}

# id: (캐릭터 묘사, 고유 배경, 팔레트)
CHAR = {
'n_harpion': (
 "a young human spearman of the firefly library garrison, plain riveted half-armor over a patched tabard, round wooden shield on one arm, short spear held upright, alert open face with a small scar on the chin, dusty boots planted wide",
 "the long reading hall of the ancient library at dusk, towering shelves of leather books receding into gold-lit haze, tall arched windows pouring pale amber light and floating dust behind him, a brass reading lamp on a chain",
 "amber, warm brown, faded brass and deep teal shadow"),
'n_grathos': (
 "a lean scarred grey wolf beastfolk pursuer, thick wind-torn fur frosted on the shoulders, ears pressed back, one cloudy eye, long muzzle lifted in a silent howl, thin silver mist breath, cracked snow underfoot",
 "a moonlit snow ridge with a wide pale aurora ribbon and drifting snow, dark pine tops far below, the sky luminous behind him",
 "cold silver-green, slate blue and pale aurora green"),
'n_trakhan': (
 "a muscular lizardfolk warrior of a desert volcano tribe, ochre and charcoal scaled hide, ridged crest and frill, blunt reptilian snout, bare chest with ritual scar brands, bone-studded club and broken obsidian spear, ember cracks glowing under the scales",
 "the lip of an erupting volcano at night, rivers of glowing lava and floating ember sparks behind him, heat haze twisting the air",
 "rust red, burnt umber and dull ember orange"),
'n_nasera': (
 "a slim young human woman thief in a ragged dark hood and short cloak, her face lit warm by the candle she carries so both eyes and cheekbone read, a thin dagger glinting in her hand, a long brass candle snuffer and small brass keys at her belt, caught mid-step as if about to vanish",
 "a candlelit palace corridor at night, a tall arched window of cold moonlight and drifting dust behind her, three snuffed brass sconces trailing thin smoke, sheer curtains and a receding pale colonnade",
 "deep indigo, cold violet and warm amber rim light"),
'n_dorkhan': (
 "a huge orc warrior who left his tribe for a human mercenary company, heavy sloping shoulders, green-grey skin, jutting lower tusks, cropped black hair and a braided beard ring, patchwork iron armor over hide straps, a broad chipped cleaver axe on his shoulder, tired steady eyes",
 "a mercenary camp at dawn, rows of patched tents and faded company banners, misty pale gold sky and campfire smoke behind him",
 "moss green, iron grey and dull ochre"),
'n_minor': (
 "a small humble stone golem guardian woken in an abandoned mine, body of stacked rough granite and river stones, moss and lichen in the seams, one arm bigger than the other, faint pale runes on its chest, small glowing eyes, stubby stone fingers curled around a rusted miner's pick",
 "a collapsed mine shaft with a shaft of pale daylight falling from a hole above, floating dust, timber beams and a rail track behind him",
 "grey stone, lichen green and faint amber"),
'n_belkia': (
 "a drowsy owl-like beastfolk scout with broad dark feathered wings folded like a cloak, round tufted head, half-closed heavy amber eyes, small hooked beak, leather map case and coiled rope across the chest, one wing lifted as if just waking at nightfall",
 "the top of a night forest canopy under an enormous pale full moon, layered papercut treetops and drifting moth-light behind her",
 "charcoal, dusky blue and pale silver"),
'n_kervan': (
 "a towering bull beastfolk gladiator, broad horned head, ring in one nostril, scarred rust-brown hide, heavy gold-ringed arm bands and a torn arena champion's sash, thick fists wrapped in worn leather, a great notched mace planted in the ground, patient searching eyes",
 "the sand floor of a ruined arena at golden hour, tiers of broken stone seats and a torn awning, dust and warm sunlight streaming behind him",
 "warm umber, dusty clay and worn brass"),
'n_gardion': (
 "a young human shield bearer standing alone at a ruined gate, simple riveted helmet, scuffed mail and torn cloak, a tall rectangular tower shield bearing a faded royal crest half worn away, a short sword at his hip, quiet determined face",
 "a smashed city gate at pale dawn, broken timber and smoke, a wide luminous sky and empty road behind him",
 "desaturated steel blue and faded ivory"),
'n_mihora': (
 "a nimble fox beastfolk rogue with large pointed ears and a bushy white-tipped tail, sly grin, patched dark leathers and a long scarf, crouching low, one paw holding a small glass jar with a captured blue lightning spark inside, thin electric arcs from the lid, singed whiskers",
 "a rain-slick harbour dock at night, crates and mooring ropes, sheets of rain lit by a pale lightning flash and distant ship lights",
 "violet blue, indigo and electric cyan"),
'n_tirvan': (
 "a stocky dwarf miner from three thousand meters underground, broad and short with a huge dusty braided beard, thick leather apron, worn mining helmet with a small lamp, a heavy pickaxe over one shoulder, a cage of raw ore crystals at his belt, goggles pushed up, squinting shyly",
 "a deep mine cavern glittering with veins of pale ore crystals, wooden scaffolds and a pale blue glow from a shaft behind him",
 "warm coal brown, rust and dim amber"),
'n_torian': (
 "a forgotten skeleton soldier spearman in rusted dark armor, bare skull with a cracked jaw, tattered remains of a faded war banner over one shoulder, long pitted spear held upright, torn surcoat with an unreadable emblem, standing rigid at attention",
 "a misty battlefield at dawn, pale golden fog, broken spears and a leaning standard behind him, the rising sun a soft disc in the haze",
 "cold bone ivory, rust brown and deep indigo"),
'n_bastia': (
 "an enormous venom spider in a forest mine shaft, high arched legs in dusty chitin, many small eyes catching lantern light, dark green and brown markings, several small silk-wrapped doll figures hanging from the web behind her, tiny glass beads sewn into them",
 "a net of glistening webs strung across a forest ravine, warm lantern glow and green mist filling the spaces between the silk",
 "moss green, dusty brown and faint amber"),
'n_irank': (
 "a sun-scorched human archer of a desert caravan, weathered dark skin, close-shaved head, a red scarf over the mouth, layered sand-coloured robes, a recurve bow in one hand, a quiver with a burning pitch-soaked arrow, half-lit face, distrustful eyes",
 "vast rippling desert dunes at dusk with a burning caravan far behind, smoke and a low amber sun in a pale sky",
 "sand ochre, deep red and ash grey"),
'n_nateon': (
 "a young scruffy human mage, an academy dropout with messy hair and soot on one cheek, scorched patched robe with a burned hem, oversized sleeves, a crackling blue lightning orb above his open palm, singed eyebrows, awkward half-grin",
 "a harbour rooftop under a breaking storm, wet tiles and weather vanes, a huge pale gap of sky and distant lightning behind him",
 "slate blue, soot grey and pale electric blue"),
'n_backrus': (
 "a massive boar beast of the glacier, shaggy frost-white and grey fur, huge curved tusks, small angry eyes, ice crusted along the spine, thick mist breath, cracked ice under the hooves",
 "a blue glacier plain under a pale overcast sky, pressure ridges of ice and drifting snow behind him",
 "glacier blue, pale grey and frost white"),
'n_hynkar': (
 "an immense ancient rock turtle a thousand years old, shell of layered dark stone slabs carved with rows of glyphs, moss and small plants in the seams, wrinkled stone-grey neck and calm heavy-lidded eyes, slow huge legs, small pale lantern glow under the shell edge",
 "a misty stone circle on a moss plateau, standing stones and pale morning fog behind him",
 "stone grey, moss green and faint ochre"),
'n_korbi': (
 "a tiny baby stone golem, round body of only five or six smooth pebbles, stubby arms, two soft glowing eyes, a single pale flower sprouting from the top of its head, holding one small shiny river pebble in both palms like a treasure, standing in a puddle that reflects warm lantern light",
 "a cosy mossy cottage garden at night, a warm lit window and a hanging lantern, round bushes and fireflies behind it",
 "grey stone, moss green and soft honey amber, gentle and cute"),
'r_merdia': (
 "an elegant sea spirit summoner woman with long wet dark hair and pale blue skin, a crown of coral and shell, flowing robes of sea-green gauze, a floating sphere of seawater with small glowing fish between her hands, thin strands of water circling her feet",
 "a glowing coral reef hall underwater, branching coral and drifting jellyfish, pale light shafts falling through turquoise water",
 "deep teal, sea green and pearl"),
'r_herkas': (
 "a powerful white tiger beastfolk chieftain of the snow mountain clan, thick white fur with black stripes, heavy feline head, fur mantle and bone shoulder guard, ritual paint stripes on the muzzle, short hunting bow in one hand, curved knife at the belt, narrow golden eyes",
 "a snowbound mountain pass at night with a pale violet aurora and blowing snow, dark peaks behind",
 "snow white, pale grey and cold blue"),
'r_apollion': (
 "a gaunt human dark mage, last librarian of a forbidden archive, hollow cheeks and unkempt grey-streaked hair, long layered black robes with paper talismans sewn into the hem, several half-burned books floating open around him, a black flame in his palm, ashes drifting",
 "a colossal library burning behind him, tall shelves of fire and drifting ash, a blinding wall of orange flame and pale smoke that makes his black silhouette cut sharp",
 "black, ash grey and dull violet against fierce ember light"),
'r_horka': (
 "a great griffin with storm-grey eagle head and dark tawny lion body, rain-slick feathers, sharp hooked beak, wings spread wide with ragged lightning-burned tips, blue lightning arcing between the talons, fierce proud eyes",
 "a storm cliff over a rough sea, dark clouds split by a huge pale lightning bolt behind him",
 "storm blue, charcoal and pale electric cyan"),
'r_setharon': (
 "a walking ancient tree spirit, colossal gnarled trunk split into a slow solemn face in the bark, long root legs, branch arms, small amber lantern-fruits hanging from the twigs like glowing berries, an owl and a moth on the shoulders, bark cracked with age",
 "a mossy forest shrine ringed by ferns and standing stones, pale shafts of light through a high canopy behind him",
 "dark bark brown, moss green and warm amber"),
'r_sekria': (
 "a dark elf archer woman with ash-grey skin and short cropped hair, both ears deliberately cropped short, cold amber eyes, close-fitting black scale armour and a violet cloak, a tall black longbow held low, dark wooden arrows at her belt",
 "a pale misty birch grove at night, slender silver trunks and a huge pale moon, cold fog glowing behind her",
 "indigo, black and muted violet with pale cold light"),
'r_helia': (
 "a human woman swordswoman with short tied dark hair, burn scars on one arm, layered leather and cloth armour, a long greatsword in both hands, a small iron brazier of glowing coals strapped to her back instead of a scabbard, drifting embers",
 "the ruins of a burning town at night, a broken stone arch and collapsing rooftops wreathed in fire and pale smoke behind her",
 "ember orange, rust red and ash black"),
'r_indron': (
 "an ancient mechanical guardian automaton dug from ruins, tall segmented body of tarnished brass and grey stone plates, one large round glowing blue eye and a sealed dark second socket, exposed copper cables and gear joints at the elbows, a heavy halberd in both hands, faint lightning in the seams",
 "a vast ruined machine hall, broken brass gears and pipes, pale blue light spilling from a shaft above and drifting dust",
 "tarnished brass, iron grey and electric cyan"),
'r_iseria': (
 "a pale ice mage woman from the northern tower, long white-blonde hair and frost-covered lashes, a delicate crown of ice shards, layered grey-blue robes with fur trim, a staff topped with a slowly turning shard of clear ice, cold mist at her feet, distant unreadable expression",
 "a hall of the northern ice tower, soaring frost-covered columns and a dome of pale green aurora sky behind her",
 "glacier blue, pale grey and pearl white"),
'r_lokian': (
 "a slender human assassin in close dark leathers, his face covered by a smooth blank porcelain mask with a single faint crack, loose dark hair, a thin curved blade held backward, wisps of dark violet smoke dissolving from his shoulders, one gloved hand raised",
 "a moonlit mirror gallery, tall arched windows and pale silver reflections, cold lavender haze glowing behind him so his black shape and white mask cut sharp",
 "black, charcoal and dull violet against pale silver light"),
'r_pipi': (
 "a tiny seed fairy born from a dandelion seed, minute body in a pale green dress of leaf and fluff, translucent wings, riding a single floating dandelion seed with its white parachute fluff, wild hair, delighted wide eyes, small gusts of wind lifting leaves around her",
 "a sunlit meadow of dandelion clocks in warm morning light, soft green hills and floating seeds in a bright cream sky",
 "pale green, cream and soft gold, small and whimsical"),
'sr_atheria': (
 "a human woman knight of a ruined kingdom under moonlight, silver-blue plate armour with a tattered white mantle, long dark hair, a faint crescent emblem on the breastplate, a glowing moonlit longsword held point down, two separate shadows stretched behind her, calm resolute face",
 "the flooded nave of a ruined cathedral open to a huge full moon, broken pillars and pale mist, cold silver light pouring in",
 "silver blue, faded ivory and cold moonlight"),
'sr_anukas': (
 "an undead judge of the dead, tall skeletal figure in layered black judicial robes with tarnished silver chain trim, a high collar, dry parchment skin on the skull, a sealed book of law chained to the chest, a long iron gavel in one hand, scales hanging at the waist, hollow eye sockets",
 "an immense court of the dead, endless pale grey pillars and a floor of mist, tall shafts of cold white light falling behind him",
 "black, bone ivory and cold grey"),
'sr_orsion': (
 "a golden lion beastfolk lord, massive mane, proud scarred face with a torn ear and a long scar over one eye, a band of braided gold thread in the mane instead of a crown, heavy ceremonial armour of bronze and dark leather over a crimson mantle, a great curved sword at his side",
 "his own war hall, hanging crimson banners, a long hearth of coals and tall dark windows behind him",
 "gold amber, deep crimson and bronze, muted not shiny"),
'sr_cheonmurang': (
 "an eastern swordsman warrior from a distant land, long black hair tied back, calm narrow eyes, layered flowing ash-grey and deep teal robes with wide sleeves moving in the wind, a sheathed long sword held horizontally in one hand and never drawn, drifting leaves and thin wind trails, perfectly still posture",
 "a cliff edge in mountain mist under a pale moon, drifting leaves and pine silhouettes far behind",
 "ash grey, deep teal and ivory"),
'sr_penras': (
 "a colossal frost wolf guardian of the glacier, enormous shaggy white and pale blue fur, thick ice crystals grown along the back and shoulders, glowing pale blue eyes, snow drifting from the pelt, standing on blue glacial ice beside a dark ice wall",
 "a frozen lake at night with a green-violet aurora above and dark ice cliffs behind",
 "glacier white, pale blue and deep navy"),
'sr_yorkain': (
 "a serpentine venom dragon sleeping in the deep sea, long coiling body with dark green-black scales and pale underbelly, frilled spines along the neck, narrow slitted eyes, toxic green vapour curling from the nostrils and dissolving in the water, broken ship ribs and a snapped mast behind him",
 "a deep sea wreck field with pale green light from above filtering through black water, silt and floating debris",
 "deep sea green, black and sickly toxic green"),
'sr_kalion': (
 "a desert contract witch of demon blood, tall and thin with short curved dark horns, deep brown skin, heavy kohl-lined eyes, layered black and sand-coloured veils, a long scroll of contracts unrolling from one hand, small brass seals and inked sigils floating around her, sand blowing at her feet",
 "a night desert bazaar, strings of warm hanging lanterns and low tents under a pale violet sky, sand drifting",
 "sand ochre, black and dull violet"),
'ssr_levias': (
 "an ancient sea dragon dwelling ten thousand metres deep, vast serpentine body of deep blue-black scales with bioluminescent pale cyan patterns along the flanks, a long horned head with old blind milky eyes, translucent fins, drifting sediment and tiny glowing creatures around him",
 "a lightless abyssal trench with drifting bioluminescent clouds and pressure-crushed stone ruins below",
 "deep indigo, black and pale bioluminescent cyan"),
'ssr_necras': (
 "the skeleton king of a kingdom fallen a thousand years ago, a tall crowned skull with a cracked black iron crown, remnants of a royal mantle reduced to strips, armoured ribs and a tarnished sceptre, seated on a half-collapsed stone throne overgrown with pale roots, dust and faint motes",
 "the collapsed throne hall of his dead kingdom, roots and rubble, wide broken windows letting pale violet light pour in",
 "black, bone ivory and cold violet"),
'ssr_voltran': (
 "a transcendent executor of the storm, a tall faceless armoured figure in layered dark plate and pale cloth, no face only a narrow band of white light, arcs of lightning crawling over the armour and gathering into a broken ring behind the head like a halo, one hand raised in judgement",
 "a cracked stone platform floating in a storm sky, black clouds and a single vast white lightning column behind him",
 "charcoal, storm violet and electric white-blue"),
'ssr_arbiel': (
 "a six-winged guardian angel descended to earth, androgynous calm face with lowered eyes, long pale hair, layered ivory and pale grey robes with tattered hems, six large feathered wings in muted cream and soft grey, a faint dim halo, a slender spear held loosely, drifting white feathers",
 "the sky opening above a ruined cathedral, a vast luminous cloud break and pale light falling through broken arches",
 "ivory, soft grey and muted pale gold, gentle restrained glow"),
'ur_zerathion': (
 "the absolute dragon lord who rules the sky, an immense regal dragon of pale ivory and storm-grey scales with long swept horns and a crown-like crest, luminous patterns along the wings, eyes of pale cold light, standing on a broken cloud-carved stone throne high above the clouds, papercut cloud banks layered below",
 "a boundless sea of clouds at the edge of dawn, towering cloud towers, a sun disc low on the horizon and vast empty sky behind him",
 "pale ivory, storm grey and soft cold white, majestic restrained light not golden"),
'ur_balkar': (
 "a demon prophet who has read the finished future, tall horned figure with dark red-brown skin, a blindfold of black cloth over his eyes with faint glowing sigils, layered black and deep violet torn robes, thin hands folded, leaning on a staff crowned with a small dark flame, sand and ash drifting",
 "an endless ash desert beneath a shattered violet sky, a colossal pale eclipse ring burning behind him, drifting ash and floating broken stones",
 "black, deep violet and dull ember red against a pale burning ring"),
'ur_kaiveron': (
 "a transcendent god of rebirth at the first dawn after ruin, a serene androgynous figure in flowing layered pale robes, long white hair, faint cracks of light across the skin like a shell breaking, one hand holding a small glowing green sprout growing from broken stone, papercut ruined pillars far below",
 "a vast dawn horizon above a drowned ruin, a colossal deep rose sun cresting the world, pale golden clouds and light breaking through everything behind him",
 "pale dawn rose, ivory, soft green and muted gold"),
'ur_solaris': (
 "a solar deity of the last daylight, tall and serene, androgynous sun-god face, long hair of pale gold light, layered white and amber robes with a sun-disc mantle, a slender staff tipped with a small blazing sun, faint rays and solar flares rising from the shoulders, barefoot on air",
 "a colossal golden sun disc hanging in a pale sky directly behind the god, orbiting rings of ancient temple stone and drifting clouds below",
 "gold white, warm ivory and faint rose, radiant but not garish"),
'lr_archeon': (
 "the nameless first archivist of everything, an immense faceless hooded figure of black paper and star-dust with a thin glowing seam where a face would be, robe hem unravelling into long ribbons of constellations, one enormous hand turning a slowly rotating holographic wheel of rainbow prismatic light and galaxies, smaller worlds orbiting the wheel",
 "a rift through the middle of the cosmos, a vertical tear of white and prismatic light, layered papercut nebulas, galaxies and folded dimensions spiralling around it, no ground at all",
 "void black against prismatic rainbow hologram, iridescent violet, cyan and pale gold"),
}

def build(cid):
    desc, bg, pal = CHAR[cid]
    grade = cid.split('_')[0].upper() if cid.split('_')[0] in ('ur', 'sr', 'ssr', 'lr') else ('SSR' if cid.startswith('ssr') else cid.split('_')[0].upper())
    grade = {'SSR': 'SSR'}.get(grade, grade)
    clause = GRADE.get(grade, GRADE['N'])
    return f"{STYLE} {clause} The character: {desc}. Background: {bg}. Colour palette: {pal}."


def gen(cids):
    os.makedirs(NEW, exist_ok=True)
    for cid in cids:
        dst = os.path.join(NEW, f'{cid}.png')
        if os.path.exists(dst) and os.path.getsize(dst) > 50000:
            print(f'skip {cid}', flush=True); continue
        t = time.time()
        for attempt in range(5):
            r = subprocess.run(['images', build(cid), '--out', f'work/mumyeongnok/tools/art_new/{cid}.png'],
                               capture_output=True, text=True, cwd='/workspace/work/mumyeongnok')
            ok = os.path.exists(dst) and os.path.getsize(dst) > 50000
            if ok:
                print(f'{cid}: OK {time.time()-t:.0f}s', flush=True); break
            msg = (r.stdout + r.stderr).strip()[:160]
            print(f'{cid}: retry {attempt+1} {msg}', flush=True)
            time.sleep(25)
        else:
            print(f'{cid}: FAIL', flush=True)
        time.sleep(3)


def pack(cids):
    from PIL import Image, ImageEnhance
    TW, TH = 720, 1080
    for cid in cids:
        src = os.path.join(NEW, f'{cid}.png')
        im = Image.open(src).convert('RGB')
        w, h = im.size
        ta = TW / TH
        if w / h > ta:
            nw = int(h * ta); im = im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
        else:
            nh = int(w / ta); top = int((h - nh) * 0.10); im = im.crop((0, top, w, top + nh))
        im = im.resize((TW, TH), Image.LANCZOS)
        extra = {'ur_zerathion': 1.10, 'n_gardion': 1.04, 'ur_kaiveron': 1.08}.get(cid, 1.0)
        im = ImageEnhance.Contrast(im).enhance(1.05 * extra)
        im = ImageEnhance.Color(im).enhance(1.04)
        dst = os.path.join(OUT, f'{cid}.webp')
        cap = 132 if cid.split('_')[0] in ('ur', 'lr') else 96
        q = 80
        while True:
            im.save(dst, 'WEBP', quality=q, method=6)
            kb = os.path.getsize(dst) / 1024
            if kb <= cap or q <= 58:
                break
            q -= 4
        print(f'{cid}: {kb:.0f}KB q{q}', flush=True)


if __name__ == '__main__':
    cmd, ids = sys.argv[1], sys.argv[2:]
    if cmd == 'prompt':
        for i in ids: print(f'--- {i}\n{build(i)}\n')
    elif cmd == 'gen':
        gen(ids)
    elif cmd == 'pack':
        pack(ids)
    elif cmd == 'packall':
        pack(sorted(CHAR.keys()))
