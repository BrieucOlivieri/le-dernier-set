// Version de Noël : s'active toute seule du 1er décembre au 6 janvier (heure de Paris).
// Aperçu hors saison : ajouter ?noel à l'adresse ; ?noel=0 la coupe. Tout est dessiné, sans emoji.
(() => {
    'use strict';

    const params = new URLSearchParams(location.search);
    const paris = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Paris' }));
    const inSeason = paris.getMonth() === 11 || (paris.getMonth() === 0 && paris.getDate() <= 6);
    const forced = params.get('noel');
    if (forced === '0' || (!inSeason && forced === null)) return;

    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const rand = (min, max) => min + Math.random() * (max - min);
    const $ = (selector) => document.querySelector(selector);
    const SVG = 'http://www.w3.org/2000/svg';

    function span(className, html = '') {
        const node = document.createElement('span');
        node.className = className;
        node.setAttribute('aria-hidden', 'true');
        node.innerHTML = html;
        return node;
    }

    document.documentElement.classList.add('is-xmas');

    // Le vin chaud remplace le verre, le temps des fêtes.
    const headerTitle = $('.header-note-title');
    if (headerTitle) headerTitle.innerHTML = 'Le vin chaud <em>d’après.</em>';

    // Guirlande lumineuse en haut de la page.
    const garland = span('xmas-garland');
    document.body.prepend(garland);
    const COLORS = ['#ff5a5a', '#ffd54a', '#4ade80', '#60a5fa', '#f472b6'];
    function hangBulbs() {
        const step = innerWidth < 500 ? 38 : 46;
        const count = Math.ceil(innerWidth / step);
        garland.style.setProperty('--step', step + 'px');
        garland.replaceChildren(...Array.from({ length: count }, (_, i) => {
            const bulb = document.createElement('i');
            bulb.style.left = i * step + step / 2 + 'px';
            bulb.style.setProperty('--c', COLORS[i % COLORS.length]);
            bulb.style.animationDelay = (i % 4) * -0.6 + 's';
            return bulb;
        }));
    }
    hangBulbs();
    let resizeTimer = 0;
    addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(hangBulbs, 200); });

    // Bonnet de père Noël posé sur le logo : la pointe retombe sur la gauche, fourrure bien moelleuse.
    const furBumps = [[15, 29.5, 4.2], [22, 28.6, 4.8], [30, 29.8, 4], [37, 28.8, 4.6], [45, 29.6, 4.3], [52, 28.9, 4.7], [58.5, 30.5, 3.8], [17, 38, 4.4], [25, 38.8, 4], [33, 38.2, 4.6], [41, 38.9, 4.1], [49, 38.1, 4.5], [57, 37.6, 4]]
        .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('');
    $('.brandicon')?.append(span('xmas-hat', `<svg viewBox="0 0 64 46">
        <defs><linearGradient id="xmas-hat-red" x1="0.2" y1="0" x2="0.8" y2="1"><stop offset="0" stop-color="#f2554d"/><stop offset="0.6" stop-color="#d0302c"/><stop offset="1" stop-color="#a41d1f"/></linearGradient>
        <radialGradient id="xmas-hat-fur" cx="0.4" cy="0.3" r="0.8"><stop offset="0" stop-color="#fff"/><stop offset="0.7" stop-color="#f3f6f9"/><stop offset="1" stop-color="#d3dce6"/></radialGradient></defs>
        <path d="M16 32 Q16 19 26 12 Q18 11.5 12.5 16.5 Q9.5 19.5 8 24 Q7.5 13 17 7 Q28 1 40 3.5 Q53 6.5 57 19 Q59 26 58.5 32 Z" fill="url(#xmas-hat-red)"/>
        <path d="M26 12 Q18 11.5 12.5 16.5 Q9.5 19.5 8 24 Q11.5 16.5 19 14.5 Q23 13.5 26 12Z" fill="#8f1719"/>
        <path d="M41 7 Q51 10 54 22" fill="none" stroke="#ff8a80" stroke-width="1.6" stroke-linecap="round" opacity="0.55"/>
        <path d="M24 30 Q30 22 40 20" fill="none" stroke="#a41d1f" stroke-width="1.4" stroke-linecap="round" opacity="0.5"/>
        <g fill="url(#xmas-hat-fur)"><rect x="11" y="28" width="52" height="12" rx="6"/>${furBumps}
        <circle cx="8" cy="25.5" r="5.6"/><circle cx="4.6" cy="23.5" r="2.6"/><circle cx="10.8" cy="21.8" r="2.4"/><circle cx="6" cy="29.4" r="2.6"/></g></svg>`));

    // Neige posée sur le haut des cartes : un bourrelet bombé, blanc dessus et bleuté dessous,
    // avec quelques stalactites. Redessiné à chaque largeur.
    function capShape(width) {
        const n = Math.max(3, Math.round(width / rand(46, 60)));
        const top = Array.from({ length: n + 1 }, (_, i) => ({
            x: 4 + (i / n) * (width - 8),
            y: i === 0 || i === n ? 12 : rand(3, 8),
            lift: rand(4, 9),
        }));
        const segs = [];
        let x = width - 6;
        while (x > 12) {
            const next = Math.max(6, x - rand(24, 54));
            const ices = [];
            if (x < width - 24 && next > 24 && Math.random() < 0.32) {
                let ix = x - rand(5, 9);
                const count = 1 + Math.floor(rand(0, 3));
                for (let k = 0; k < count; k++) {
                    const w = rand(3, 5);
                    if (ix - w / 2 < next + 3) break;
                    ices.push({ x: ix, w, len: k === 0 ? rand(9, 14) : rand(5, 10) });
                    ix -= w + rand(1, 3);
                }
            }
            segs.push({ x, next, depth: Math.random() < 0.45 ? rand(3, 6) : rand(0.5, 1.6), ices });
            x = next;
        }
        return { width, top, segs };
    }
    // lift : la couche blanche est remontée pour laisser voir la bande bleutée dessous.
    function capPath({ width, top, segs }, lift, iceScale) {
        const base = 25 - lift;
        const first = top[0];
        const lastTop = top[top.length - 1];
        let d = `M6 ${base} Q0 ${base - 1} 1 ${base - 4} Q2 ${first.y + 1} ${first.x} ${first.y}`;
        for (let i = 1; i < top.length; i++) {
            const a = top[i - 1];
            const b = top[i];
            d += ` Q${(a.x + b.x) / 2} ${Math.min(a.y, b.y) - b.lift} ${b.x} ${b.y}`;
        }
        d += ` Q${width - 2} ${lastTop.y + 1} ${width - 1} ${base - 4} Q${width} ${base - 1} ${width - 6} ${base}`;
        for (const s of segs) {
            for (const ice of s.ices) {
                d += ` L${ice.x + ice.w / 2} ${base} L${ice.x} ${base + ice.len * iceScale} L${ice.x - ice.w / 2} ${base}`;
            }
            d += ` Q${(s.x + s.next) / 2} ${base + s.depth * (lift ? 1.2 : 2)} ${s.next} ${base}`;
        }
        return d + ` L6 ${base} Z`;
    }
    function capWith(element) {
        const cap = span('xmas-cap');
        const svg = document.createElementNS(SVG, 'svg');
        svg.setAttribute('preserveAspectRatio', 'none');
        const shade = document.createElementNS(SVG, 'path');
        shade.setAttribute('fill', '#c3d6eb');
        const light = document.createElementNS(SVG, 'path');
        light.setAttribute('fill', 'url(#xmas-snow-shade)');
        svg.append(shade, light);
        cap.append(svg);
        element.prepend(cap);
        let lastWidth = 0;
        const draw = () => {
            const width = Math.round(cap.clientWidth);
            if (!width || width === lastWidth) return;
            lastWidth = width;
            const shape = capShape(width);
            svg.setAttribute('viewBox', `0 0 ${width} 42`);
            shade.setAttribute('d', capPath(shape, 0, 1));
            light.setAttribute('d', capPath(shape, 5, 0.5));
        };
        draw();
        new ResizeObserver(draw).observe(cap);
    }
    // Dégradés communs définis une seule fois.
    const defs = span('xmas-defs', `<svg width="0" height="0"><defs>
        <linearGradient id="xmas-snow-shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="0.7" stop-color="#fbfdff"/><stop offset="1" stop-color="#e6eef7"/></linearGradient>
        <linearGradient id="xmas-pine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2b6b58"/><stop offset="1" stop-color="#113a2e"/></linearGradient>
        </defs></svg>`);
    document.body.append(defs);
    document.querySelectorAll('.layout > .card, .poster').forEach(capWith);

    // Le bas de page : un paysage d'hiver bleuté et des sapins chargés de neige.
    function pine(height) {
        let tiers = '';
        let shade = '';
        let snow = '';
        const puff = (x, y, r) => {
            shade += `<circle cx="${x.toFixed(1)}" cy="${(y + r * 0.35).toFixed(1)}" r="${r.toFixed(1)}"/>`;
            snow += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}"/>`;
        };
        for (let i = 0; i < 5; i++) {
            const t = 3 + i * 15;
            const b = 30 + i * 16;
            const w = 9 + i * 5.2;
            tiers += `<path d="M30 ${t} L${30 - w * 0.5} ${b - 8} L${30 - w * 0.36} ${b - 8.5} L${30 - w} ${b} Q30 ${b - 3} ${30 + w} ${b} L${30 + w * 0.36} ${b - 8.5} L${30 + w * 0.5} ${b - 8} Z"/>`;
            // Un gros paquet de neige posé sur chaque étage : une rangée le long du bord, plus une plus haute au centre.
            const count = 3 + Math.round(i * 0.8);
            for (let k = 0; k < count; k++) {
                const f = (k / (count - 1)) * 2 - 1;
                const x = 30 + f * w * 0.78 + rand(-1, 1);
                const y = b - 4 - (1 - Math.abs(f)) * 3 + rand(-0.6, 0.6);
                puff(x, y, (2.6 + i * 0.75) * (1 - Math.abs(f) * 0.3) * rand(0.92, 1.1));
            }
            for (let k = 0; k < 2; k++) puff(30 + (k ? 1 : -1) * w * rand(0.12, 0.25), b - 9.5 + rand(-1, 1), 2.2 + i * 0.5);
        }
        puff(30, 5.5, 3.4);
        return `<svg class="xmas-pine" viewBox="0 0 60 106" style="height:${height}px">
            <rect x="27" y="90" width="6" height="14" rx="1" fill="#5b3a24"/>
            <g fill="url(#xmas-pine)">${tiers}</g><g fill="#a9c1dc">${shade}</g><g fill="#fff">${snow}</g></svg>`;
    }
    // Petit arbre tout blanc de neige, comme une boule de coton.
    function bush(height) {
        const puffs = [[20, 14, 9], [12, 21, 7.5], [28, 21, 8], [20, 25, 8], [9, 13, 5.5], [31, 12, 6], [20, 5, 6]];
        const circles = (dy) => puffs.map(([x, y, r]) => `<circle cx="${x}" cy="${y + dy}" r="${r}"/>`).join('');
        return `<svg class="xmas-pine" viewBox="0 0 40 64" style="height:${height}px">
            <path d="M20 62 V24 M20 40 L13 30 M20 34 L27 27" fill="none" stroke="#6b4a33" stroke-width="2.6" stroke-linecap="round"/>
            <g fill="#a9c1dc">${circles(1.6)}</g><g fill="#fff">${circles(0)}</g></svg>`;
    }
    // Fond du paysage (montagnes, forêt lointaine, collines), dessiné à la taille réelle du bas de page.
    function landscape(w, h) {
        const hills = (y0, yPeak, yValley, minW, maxW) => {
            let d = `M0 ${h * y0}`;
            let x = 0;
            while (x < w) {
                const span = rand(minW, maxW);
                d += ` Q${x + span * rand(0.35, 0.65)} ${h * rand(yPeak - 0.1, yPeak + 0.08)} ${x + span} ${h * rand(yValley - 0.04, yValley + 0.04)}`;
                x += span;
            }
            return d + ` L${x} ${h} L0 ${h} Z`;
        };
        const edge = h * 0.64;
        let forest = '';
        for (let x = -8; x < w + 8; x += rand(8, 15)) {
            const base = edge + Math.sin(x / 90) * 3;
            const th = rand(16, 34) * (h / 240);
            const tw = th * 0.5;
            forest += `M${x} ${base} L${x + tw * 0.32} ${base - th * 0.45} L${x + tw * 0.22} ${base - th * 0.45} L${x + tw / 2} ${base - th} L${x + tw * 0.78} ${base - th * 0.45} L${x + tw * 0.68} ${base - th * 0.45} L${x + tw} ${base} Z `;
        }
        const drift = (y, amp) => {
            let d = `M0 ${y}`;
            const step = Math.max(120, w / 4);
            for (let x = 0; x < w; x += step) d += ` Q${x + step / 2} ${y + rand(-amp, amp)} ${x + step} ${y + rand(-amp / 2, amp / 2)}`;
            return d + ` L${w} ${h} L0 ${h} Z`;
        };
        let shadows = '';
        for (let i = 0; i < Math.max(3, Math.round(w / 260)); i++) {
            const x = rand(0, w - 120);
            const y = h * rand(0.88, 0.95);
            const len = rand(90, 220);
            shadows += `M${x} ${y} Q${x + len / 2} ${y - rand(5, 9)} ${x + len} ${y} Q${x + len / 2} ${y - 2} ${x} ${y}Z `;
        }
        return `<path d="${hills(0.4, 0.14, 0.42, 140, 320)}" fill="#c9dbef"/>
            <path d="${hills(0.56, 0.38, 0.55, 90, 200)}" fill="#b1c9e5"/>
            <path d="${forest}" fill="#8aaad2"/><rect x="0" y="${edge - 1}" width="${w}" height="${h}" fill="#8aaad2"/>
            <path d="${drift(h * 0.7, 9)}" fill="#e3ecf6"/>
            <path d="${drift(h * 0.8, 10)}" fill="#fff"/>
            <path d="${shadows}" fill="#dbe6f3"/>`;
    }
    // Le père Noël et son traîneau, garés en bas de page. Un tap dessus : « Ho ho ho ! »
    // Un renne debout, tourné vers la gauche. Celui de tête a le nez rouge.
    const deer = (x, nose) => `<g transform="translate(${x} 16)">
        <path d="M12.5 4 Q11 -2 14 -8 M12.6 -0.5 L8.5 -3.5 M13.3 -4.5 L17.5 -6.5 M15 4 Q16.5 -1.5 21 -4.5 M17.6 -1.2 L21 0.6" fill="none" stroke="#5a3a22" stroke-width="1.6" stroke-linecap="round"/>
        <rect x="45" y="30" width="3.6" height="19" rx="1.6" fill="#6b4329"/><rect x="21" y="30" width="3.6" height="19" rx="1.6" fill="#6b4329"/>
        <path d="M60 19 L64.5 16.5 L62 22.5Z" fill="#e9d3b4"/>
        <path d="M15 23 Q16 15 27 15.5 L48 15.5 Q59 15.5 60.5 23 Q61.5 31 53 33.5 L24 33.5 Q15 32 15 23Z" fill="#94613d"/>
        <path d="M23 31 Q37 35.5 53 31 Q50 34.5 45 34.5 L29 34.5 Q25 34 23 31Z" fill="#d4ab7f"/>
        <path d="M16 25 Q10 18 9.5 9 L16.5 7.5 Q18 15 23 19.5Z" fill="#94613d"/>
        <path d="M3 5.5 Q8.5 2 15 4 Q17.5 8 14 11 Q8.5 13.5 2 11.5 Q-0.5 8.5 3 5.5Z" fill="#a46d45"/>
        <path d="M13.5 3.5 L18.5 0.5 L16.5 6.5Z" fill="#7a4d2f"/>
        <circle cx="9.5" cy="6.6" r="1" fill="#24160e"/>
        <circle cx="1.8" cy="8.6" r="${nose ? 2.3 : 1.7}" fill="${nose ? '#e2332f' : '#3a261a'}"/>
        <rect x="17" y="30" width="3.6" height="19" rx="1.6" fill="#7a4d2f"/><rect x="50" y="30" width="3.6" height="19" rx="1.6" fill="#7a4d2f"/>
        <path d="M17 48.5 h3.6 v2 h-3.6Z M50 48.5 h3.6 v2 h-3.6Z M21 48.5 h3.6 v2 h-3.6Z M45 48.5 h3.6 v2 h-3.6Z" fill="#2e2018"/>
        <path d="M18 16.5 Q22.5 24.5 19.5 33" fill="none" stroke="#c8312d" stroke-width="2.8"/>
        <circle cx="21" cy="22" r="1.7" fill="#f2c14e"/><circle cx="21" cy="27.5" r="1.7" fill="#f2c14e"/></g>`;
    const SLEIGH = `<svg viewBox="0 -4 226 74" class="xmas-sleigh-art">
        <path d="M33 33 L86 33 M99 33 L160 21" fill="none" stroke="#7a2a22" stroke-width="1"/>
        ${deer(0, true)}${deer(68, false)}
        <g transform="translate(138 4)">
            <path d="M58 32 Q55 13 64 8 Q61 2.5 66.5 1.5 Q71.5 3 69 8 Q80 13 77 32Z" fill="#9a6a3c"/>
            <path d="M62.5 8.5 Q66 10.5 70 8" fill="none" stroke="#6e4a29" stroke-width="1.4"/>
            <rect x="69" y="-3" width="8" height="8" rx="1" fill="#3c8a5c" transform="rotate(14 73 1)"/>
            <path d="M73 -3.5 V5 M69 1 H77" stroke="#e8b84a" stroke-width="1.5" transform="rotate(14 73 1)"/>
            <path d="M36 36 Q34 18 47 16 Q61 16 61 33Z" fill="#d23a33"/>
            <path d="M41 17.5 Q47 21 46.5 34" fill="none" stroke="#fff" stroke-width="3.2"/>
            <path d="M43 25 Q31 22 26.5 23.5" fill="none" stroke="#d23a33" stroke-width="4.6" stroke-linecap="round"/>
            <circle cx="25.5" cy="23.5" r="2.9" fill="#2f6b4c"/>
            <circle cx="48" cy="9.5" r="6.4" fill="#f4c9a6"/>
            <path d="M40.5 11 Q41 22 48 23.5 Q55.5 22 55.5 11 Q52.5 15 48 15 Q43.5 15 40.5 11Z" fill="#fff"/>
            <path d="M42 13.5 Q44.5 11.5 47.5 13.2 Q44.5 15.5 42 13.5Z" fill="#eef2f6"/>
            <circle cx="44.5" cy="11" r="1.5" fill="#e8907c"/>
            <circle cx="45.5" cy="8.2" r="0.9" fill="#2b1d16"/>
            <path d="M41 6.5 Q42.5 -4.5 53 -4 Q60 -3 60.5 4.5 Q57 0.5 53 2 Q55 4.5 56 6.5Z" fill="#d23a33"/>
            <rect x="40" y="4.6" width="16.5" height="4" rx="2" fill="#fff"/><circle cx="60.5" cy="5" r="2.6" fill="#fff"/>
            <path d="M2 27 Q0 17 8 18 Q14 19 12 26 Q11 32 16 35 L66 35 Q73 35 77 25 L83 25 Q85 43 71 51 L18 51 Q8 51 5 43 Q3 35 2 27Z" fill="#c22c2b"/>
            <path d="M5 43 Q8 51 18 51 L71 51 Q80 46 83 37 Q78 45 70 46 L18 46 Q10 46 5 43Z" fill="#951c1f"/>
            <path d="M14 40.5 H72" fill="none" stroke="#e8b84a" stroke-width="1.8" stroke-linecap="round"/>
            <path d="M8 22 Q7 19.5 9.5 20 Q11.5 21.5 9.5 24" fill="none" stroke="#e8b84a" stroke-width="1.6" stroke-linecap="round"/>
            <path d="M84 63 H11 Q1 63 0.5 56 Q0.5 51 5.5 52" fill="none" stroke="#d4a537" stroke-width="2.8" stroke-linecap="round"/>
            <path d="M22 63 V51 M66 63 V51" fill="none" stroke="#d4a537" stroke-width="2.4"/>
        </g></svg>`;
    const ground = span('xmas-ground', `<svg class="xmas-land" preserveAspectRatio="none"></svg>
        <span class="xmas-pines-left">${pine(150)}${bush(64)}${pine(104)}${pine(124)}</span>
        <span class="xmas-pines-right">${pine(92)}${bush(56)}${pine(140)}</span>`);
    const santa = document.createElement('button');
    santa.type = 'button';
    santa.className = 'xmas-santa';
    santa.setAttribute('aria-label', 'Le traîneau du père Noël');
    santa.innerHTML = SLEIGH;
    santa.addEventListener('click', () => {
        if (santa.querySelector('.xmas-hoho')) return;
        const words = span('xmas-hoho');
        words.textContent = 'Ho ho ho ! La tournée, c’est pas moi.';
        santa.append(words);
        setTimeout(() => words.remove(), 3500);
    });
    ground.append(santa);
    document.body.append(ground);
    const land = ground.querySelector('.xmas-land');
    let landSize = '';
    const drawLand = () => {
        const w = Math.round(ground.clientWidth);
        const h = Math.round(ground.clientHeight);
        if (!w || `${w}x${h}` === landSize) return;
        landSize = `${w}x${h}`;
        land.setAttribute('viewBox', `0 0 ${w} ${h}`);
        land.innerHTML = landscape(w, h);
    };
    drawLand();
    new ResizeObserver(drawLand).observe(ground);

    if (reduceMotion) return; // pas de neige qui tombe : le décor reste fixe

    // La neige qui tombe : des flocons flous sur trois plans, poussés par un léger vent.
    const canvas = document.createElement('canvas');
    canvas.className = 'xmas-snow';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.append(canvas);
    const ctx = canvas.getContext('2d');
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 32;
    const sctx = sprite.getContext('2d');
    const glow = sctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    glow.addColorStop(0, 'rgba(255,255,255,1)');
    glow.addColorStop(0.42, 'rgba(255,255,255,0.95)');
    glow.addColorStop(0.62, 'rgba(140,162,186,0.5)');
    glow.addColorStop(1, 'rgba(140,162,186,0)');
    sctx.fillStyle = glow;
    sctx.fillRect(0, 0, 32, 32);

    let flakes = [];
    let W = 0;
    let H = 0;
    function sizeCanvas() {
        const ratio = Math.min(devicePixelRatio || 1, 2);
        W = innerWidth;
        H = innerHeight;
        canvas.width = W * ratio;
        canvas.height = H * ratio;
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        const count = Math.round(Math.min(110, Math.max(45, (W * H) / 12000)));
        flakes = Array.from({ length: count }, () => {
            const depth = Math.random() ** 1.6; // beaucoup de petits flocons au loin, peu de gros devant
            return {
                x: rand(0, W), y: rand(-H, H),
                size: 2 + depth * 7,
                fall: 18 + depth * 46,
                sway: rand(6, 22) * (0.4 + depth),
                phase: rand(0, Math.PI * 2),
                alpha: 0.45 + depth * 0.5,
            };
        });
    }
    sizeCanvas();
    addEventListener('resize', () => { clearTimeout(sizeCanvas.timer); sizeCanvas.timer = setTimeout(sizeCanvas, 200); });
    let last = performance.now();
    function tick(now) {
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        const wind = Math.sin(now / 5200) * 14;
        ctx.clearRect(0, 0, W, H);
        for (const f of flakes) {
            f.y += f.fall * dt;
            f.phase += dt * 0.9;
            f.x += (wind * (f.size / 9) + Math.cos(f.phase) * f.sway * 0.35) * dt;
            if (f.y > H + 10) { f.y = -10; f.x = rand(0, W); }
            if (f.x > W + 10) f.x = -10;
            if (f.x < -10) f.x = W + 10;
            ctx.globalAlpha = f.alpha;
            ctx.drawImage(sprite, f.x - f.size / 2, f.y - f.size / 2, f.size, f.size);
        }
        requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
})();
