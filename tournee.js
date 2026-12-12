// Qui paie la tournée ? Un ticket de caisse tire au sort parmi les « Je viens ».
// Rien n'est enregistré : le résultat reste sur l'écran de celui qui lance le tirage.
(() => {
    'use strict';

    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pick = (list) => list[Math.floor(Math.random() * list.length)];
    const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

    const FIRST_LINES = [
        'Allez, sors la CB.',
        'Pas de bol, c’est ta tournée.',
        'On te remercie d’avance.',
        'T’avais qu’à rentrer.',
        'La prochaine fois, vote « Je rentre ».',
    ];
    const REJECTED_LINES = ['Bien tenté.', 'Contestation rejetée, sors la CB.', 'Le ticket a toujours raison.'];

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    function billLine(label, value) {
        const line = el('div', 'tab-line');
        line.append(el('span', '', label), el('i'), el('span', '', value));
        return line;
    }

    function rainCoins(layer) {
        if (reduceMotion) return;
        const height = layer.clientHeight;
        for (let i = 0; i < 12; i++) {
            const coin = el('img', 'tab-coin');
            coin.src = 'assets/emoji/money.svg';
            coin.alt = '';
            coin.style.left = Math.random() * 92 + '%';
            layer.append(coin);
            coin.animate(
                [
                    { transform: 'translateY(-60px) rotate(0deg)', opacity: 1 },
                    { transform: `translateY(${height + 60}px) rotate(${(Math.random() - 0.5) * 540}deg)`, opacity: 0.9 },
                ],
                { duration: 1300 + Math.random() * 700, delay: Math.random() * 350, easing: 'ease-in', fill: 'both' },
            ).finished.finally(() => coin.remove());
        }
    }

    function start(list) {
        const names = [...new Set(list)];
        if (names.length < 2 || document.querySelector('.tab')) return;

        const layer = el('dialog', 'tab');
        layer.setAttribute('aria-label', 'Qui paie la tournée ?');
        const machine = el('div', 'tab-machine');
        machine.setAttribute('aria-hidden', 'true');
        const receipt = el('div', 'tab-receipt');
        const head = el('div', 'tab-head');
        head.append(el('strong', '', 'LE DERNIER SET'), el('span', '', 'Addition du jeudi soir'));
        const reel = el('div', 'tab-reel');
        reel.setAttribute('aria-hidden', 'true');
        const strip = el('div', 'tab-strip');
        reel.append(strip);
        const result = el('div', 'tab-result');
        result.setAttribute('role', 'status');
        result.hidden = true;
        receipt.append(head, reel, result);

        const actions = el('div', 'tab-actions');
        const contest = el('button', 'tab-contest', 'Je conteste');
        contest.type = 'button';
        const done = el('button', 'tab-done', 'C’est réglé');
        done.type = 'button';
        actions.append(contest, done);
        layer.append(machine, receipt, actions);
        document.body.append(layer);

        let winner = null;
        let contests = 0;
        let alive = true;
        layer.addEventListener('close', () => { alive = false; layer.remove(); });
        done.addEventListener('click', () => layer.close());

        function fillStrip(target) {
            const rows = [];
            const differentFrom = (name) => pick(names.filter((other) => other !== name));
            let previous = differentFrom(target);
            rows.push(previous);
            for (let i = 0; i < 26; i++) {
                previous = differentFrom(previous);
                rows.push(previous);
            }
            if (rows.at(-1) === target) rows.push(differentFrom(target));
            rows.push(target);
            const index = rows.length - 1;
            // Deux lignes après le vrai nom : le rouleau peut le dépasser puis revenir.
            const after = differentFrom(target);
            rows.push(after, differentFrom(after));
            strip.replaceChildren(...rows.map((name) => el('div', 'tab-row', name)));
            return index;
        }

        // La fin change à chaque tirage : le nom sur lequel le rouleau s'arrête peut être le bon.
        function pickStops(index) {
            const luck = Math.random();
            if (luck < 0.3) return { stops: [index], feint: true }; // fait mine de repartir, puis reste
            if (luck < 0.6) return { stops: [index - 1, index] }; // saute au suivant
            if (luck < 0.8) return { stops: [index + 1, index] }; // revient en arrière
            return { stops: [index - 2, index - 1, index] }; // deux sauts
        }

        async function roll(target, duration) {
            const index = fillStrip(target);
            const rowHeight = strip.firstElementChild.offsetHeight;
            const at = (row) => `translateY(${-(row - 1) * rowHeight}px)`;
            if (reduceMotion) {
                strip.style.transform = at(index);
                return;
            }
            const { stops, feint } = pickStops(index);
            const hesitate = async () => {
                reel.classList.add('is-hesitating');
                await wait(380 + Math.random() * 520); // durée variable : le temps d'attente ne trahit rien
                reel.classList.remove('is-hesitating');
            };
            const spin = strip.animate([{ transform: at(1) }, { transform: at(stops[0]) }],
                { duration, easing: 'cubic-bezier(0.08, 0.72, 0.18, 1)', fill: 'forwards' });
            await spin.finished;
            strip.style.transform = at(stops[0]);
            spin.cancel();
            for (let i = 1; i < stops.length; i++) {
                if (!alive) return;
                await hesitate();
                if (!alive) return;
                const hop = strip.animate([{ transform: at(stops[i - 1]) }, { transform: at(stops[i]) }],
                    { duration: 320, easing: 'cubic-bezier(0.3, 1.5, 0.5, 1)', fill: 'forwards' });
                await hop.finished;
                strip.style.transform = at(stops[i]);
                hop.cancel();
            }
            if (!alive) return;
            if (feint) {
                await hesitate();
                if (!alive) return;
                const nudge = index + (Math.random() < 0.5 ? 0.45 : -0.45);
                await strip.animate([{ transform: at(index) }, { transform: at(nudge) }, { transform: at(index) }],
                    { duration: 460, easing: 'ease-in-out' }).finished;
                if (!alive) return;
            }
            strip.children[index].classList.add('is-winner');
            await wait(420);
        }

        function showBill(previous) {
            const same = contests > 0 && previous === winner;
            const title = same ? `${winner} régale quand même !` : `${winner} régale !`; // le « ! » ne part pas seul à la ligne
            const line = !contests
                ? pick(FIRST_LINES)
                : same ? pick(REJECTED_LINES) : `Contestation acceptée, ${previous} s’en sort.`;
            const bill = el('div', 'tab-bill');
            bill.append(billLine(`Pintes × ${names.length}`, 'à ta charge'), billLine('Cacahuètes', 'à ta charge'),
                billLine('Pourboire', 'obligatoire'));
            if (contests) bill.append(billLine(`Contestation × ${contests}`, same ? 'rejetée' : 'acceptée'));
            const total = billLine('TOTAL', 'aïe');
            total.classList.add('is-total');
            bill.append(total);
            result.replaceChildren(el('h2', 'tab-title', title), el('p', 'tab-joke', line), bill, el('span', 'tab-stamp', 'À payer'));
            reel.hidden = true;
            result.hidden = false;
            if (!reduceMotion) {
                receipt.animate(
                    [{ translate: '0 0' }, { translate: '-5px 3px' }, { translate: '5px -2px' }, { translate: '-2px 1px' }, { translate: '0 0' }],
                    { duration: 300, delay: 330 },
                );
                rainCoins(layer);
            }
            actions.classList.add('is-shown');
            contest.disabled = false;
        }

        async function draw(target, duration) {
            const previous = winner;
            contest.disabled = true;
            actions.classList.remove('is-shown');
            result.hidden = true;
            reel.hidden = false;
            await roll(target, duration);
            if (!alive) return;
            winner = target;
            showBill(previous);
        }

        // Une chance sur deux de retomber sur la même personne.
        contest.addEventListener('click', () => {
            contests++;
            draw(Math.random() < 0.5 ? winner : pick(names.filter((name) => name !== winner)), 2300);
        });

        layer.showModal();
        draw(pick(names), 3200);
    }

    window.leDernierSetTournee = { start };
})();
