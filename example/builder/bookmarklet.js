/**
 * Tour Builder Bookmarklet
 * Injeta o Tour Builder em qualquer página
 *
 * Para usar como bookmarklet, minifique este código e adicione prefixo javascript:
 *
 * Bookmarklet:
 * javascript:(function(){if(window._tourBuilderLoaded){window._tourBuilder&&window._tourBuilder.destroy();window._tourBuilderLoaded=false;return}var b='https://SEU-SERVIDOR.com/builder/';var l=function(u,t){return new Promise(function(r,j){var e=document.createElement(t==='css'?'link':'script');if(t==='css'){e.rel='stylesheet';e.href=u}else{e.src=u}e.onload=r;e.onerror=j;document[t==='css'?'head':'body'].appendChild(e)})};(async function(){try{await l('https://unpkg.com/intro.js/minified/introjs.min.css','css');await l(b+'tour-builder.css','css');if(!window.introJs)await l('https://unpkg.com/intro.js/minified/intro.min.js','js');await l(b+'tour-builder.js','js');window._tourBuilder=new TourBuilder();window._tourBuilderLoaded=true}catch(e){console.error('[TourBuilder]',e);alert('Erro ao carregar Tour Builder')}})()})();
 */
(function() {
    'use strict';

    // Toggle: se já carregado, destruir
    if (window._tourBuilderLoaded) {
        if (window._tourBuilder) {
            window._tourBuilder.destroy();
        }
        window._tourBuilderLoaded = false;
        console.log('[TourBuilder] Desativado');
        return;
    }

    // Detectar URL base dos assets
    const BASE_URL = (function() {
        // Tentar detectar do script atual
        const scripts = document.getElementsByTagName('script');
        for (let i = scripts.length - 1; i >= 0; i--) {
            const src = scripts[i].src;
            if (src && src.includes('bookmarklet.js')) {
                return src.replace(/bookmarklet\.js.*$/, '');
            }
        }

        // Fallback: tentar detectar de link CSS
        const links = document.getElementsByTagName('link');
        for (let i = links.length - 1; i >= 0; i--) {
            const href = links[i].href;
            if (href && href.includes('tour-builder.css')) {
                return href.replace('tour-builder.css', '');
            }
        }

        // Fallback para desenvolvimento local
        return './';
    })();

    // Carregar CSS
    function loadCSS(url) {
        return new Promise((resolve, reject) => {
            // Verificar se já existe
            const existing = document.querySelector(`link[href="${url}"]`);
            if (existing) {
                resolve();
                return;
            }

            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = url;
            link.onload = resolve;
            link.onerror = () => reject(new Error(`Falha ao carregar CSS: ${url}`));
            document.head.appendChild(link);
        });
    }

    // Carregar JS
    function loadJS(url) {
        return new Promise((resolve, reject) => {
            // Verificar se já existe
            const existing = document.querySelector(`script[src="${url}"]`);
            if (existing) {
                resolve();
                return;
            }

            const script = document.createElement('script');
            script.src = url;
            script.onload = resolve;
            script.onerror = () => reject(new Error(`Falha ao carregar JS: ${url}`));
            document.body.appendChild(script);
        });
    }

    // Mostrar loading
    function showLoading() {
        const loader = document.createElement('div');
        loader.id = 'tour-builder-loader';
        loader.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.7);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 99999999;
        `;
        loader.innerHTML = `
            <div style="
                background: #1a1a2e;
                padding: 2rem 3rem;
                border-radius: 16px;
                color: #fff;
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                text-align: center;
                box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
            ">
                <div style="font-size: 3rem; margin-bottom: 1rem; animation: pulse 1s infinite;">🎯</div>
                <div style="font-size: 1.1rem; font-weight: 500;">Carregando Tour Builder...</div>
                <div style="font-size: 0.85rem; color: rgba(255,255,255,0.6); margin-top: 0.5rem;">Aguarde um momento</div>
            </div>
            <style>
                @keyframes pulse {
                    0%, 100% { transform: scale(1); }
                    50% { transform: scale(1.1); }
                }
            </style>
        `;
        document.body.appendChild(loader);
        return loader;
    }

    // Inicializar
    async function init() {
        const loader = showLoading();

        try {
            console.log('[TourBuilder] Carregando dependências...');
            console.log('[TourBuilder] Base URL:', BASE_URL);

            // 1. CSS do intro.js
            await loadCSS('https://unpkg.com/intro.js/minified/introjs.min.css');
            console.log('[TourBuilder] ✓ introjs.css');

            // 2. CSS do tour builder
            await loadCSS(BASE_URL + 'tour-builder.css');
            console.log('[TourBuilder] ✓ tour-builder.css');

            // 3. intro.js (se não existir)
            if (!window.introJs) {
                await loadJS('https://unpkg.com/intro.js/minified/intro.min.js');
                console.log('[TourBuilder] ✓ intro.js');
            } else {
                console.log('[TourBuilder] ✓ intro.js (já carregado)');
            }

            // 4. IntroTour lib (opcional)
            if (!window.IntroTour) {
                try {
                    // Tentar carregar do mesmo diretório pai
                    const introTourUrl = BASE_URL.replace('/builder/', '/') + 'dist/intro-tour.umd.js';
                    await loadJS(introTourUrl);
                    console.log('[TourBuilder] ✓ IntroTour');
                } catch (e) {
                    // Tentar CDN ou caminho alternativo
                    try {
                        await loadJS(BASE_URL + '../dist/intro-tour.umd.js');
                        console.log('[TourBuilder] ✓ IntroTour (alt path)');
                    } catch (e2) {
                        console.warn('[TourBuilder] IntroTour não carregado, usando intro.js puro');
                    }
                }
            } else {
                console.log('[TourBuilder] ✓ IntroTour (já carregado)');
            }

            // 5. Tour Builder
            if (!window.TourBuilder) {
                await loadJS(BASE_URL + 'tour-builder.js');
                console.log('[TourBuilder] ✓ tour-builder.js');
            }

            // Remover loader
            loader.remove();

            // Aguardar um pouco para garantir que scripts foram executados
            await new Promise(resolve => setTimeout(resolve, 100));

            // Verificar se TourBuilder está disponível
            if (typeof window.TourBuilder !== 'function') {
                throw new Error('TourBuilder class not found');
            }

            // Inicializar
            console.log('[TourBuilder] Iniciando...');
            window._tourBuilder = new window.TourBuilder();
            window._tourBuilderLoaded = true;

            console.log('[TourBuilder] ✓ Pronto!');

        } catch (error) {
            loader.remove();
            console.error('[TourBuilder] Erro ao carregar:', error);
            alert('Erro ao carregar Tour Builder.\n\nVerifique o console para detalhes.\n\nErro: ' + error.message);
        }
    }

    init();
})();
