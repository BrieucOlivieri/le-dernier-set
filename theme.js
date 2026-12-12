// Mode sombre : suit le réglage du téléphone, sauf si on a choisi avec l'interrupteur jour / nuit (choix mémorisé).
// Chargé dans <head> sans « defer » pour poser la classe avant le premier affichage (pas de flash clair).
(() => {
    'use strict';

    const root = document.documentElement;
    const media = matchMedia('(prefers-color-scheme: dark)');
    const KEY = 'le-dernier-set-theme';
    const saved = () => {
        try { return localStorage.getItem(KEY); } catch { return null; }
    };

    function apply() {
        const dark = (saved() ?? (media.matches ? 'dark' : 'light')) === 'dark';
        root.classList.toggle('is-dark', dark);
        document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#121b17' : '#f5f2e9');
        const button = document.getElementById('theme-toggle');
        if (button) {
            button.setAttribute('aria-checked', String(dark));
        }
        return dark;
    }

    apply();
    media.addEventListener('change', apply);
    document.addEventListener('DOMContentLoaded', () => {
        const button = document.getElementById('theme-toggle');
        if (!button) return;
        apply();
        button.addEventListener('click', () => {
            const next = root.classList.contains('is-dark') ? 'light' : 'dark';
            try { localStorage.setItem(KEY, next); } catch { /* navigation privée : le choix vaut pour cette page */ }
            root.classList.add('theme-switching');
            apply();
            setTimeout(() => root.classList.remove('theme-switching'), 450);
        });
    });
})();
