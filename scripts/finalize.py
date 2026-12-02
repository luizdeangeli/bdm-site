#!/usr/bin/env python3
"""Ajustes finais no site estatico: nav links, paginas especiais."""

import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def fix_nav_links(content: str, filepath: Path) -> str:
    depth = len(filepath.relative_to(ROOT).parts) - 1
    prefix = '../' * depth if depth else './'

    content = content.replace('https://page.bdmperformance.com.br/remap/', prefix + 'servicos/chip-de-potencia/')
    content = content.replace(
        'href="https://page.bdmperformance.com.br/remap/"',
        f'href="{prefix}servicos/chip-de-potencia/"',
    )
    content = content.replace('href="../servicos/chip-de-potencia/"', f'href="{prefix}servicos/chip-de-potencia/"')
    content = content.replace(
        'href="https://page.bdmperformance.com.br/autorizados/?utm_source=site&utm_medium=link_site&utm_campaign=link_site" class="nav--link">Seja um revendedor',
        f'href="{prefix}seja-um-revendedor/" class="nav--link">Seja um revendedor',
    )
    return content


def build_contato_sucesso() -> None:
    base = (ROOT / 'seja-um-revendedor' / 'index.html').read_text(encoding='utf-8', errors='replace')
    main = """
  <main class="main-content background__black">
    <div class="top-background__whereWeAre">
      <div class="container align-wrapper">
        <h1 class="title--primary title__large title__light">Contato recebido</h1>
        <div class="divider__dotted divider__margin"></div>
        <h2 class="top-page--caption">Obrigado por entrar em contato com a BDM Performance</h2>
      </div>
    </div>
    <section class="background__black padding__double">
      <div class="container">
        <div class="container-rep-cards hide">
          <p class="title--secondary__small title__light text__center rep-title-principal">Dados do representante</p>
          <div id="divCards">
            <div class="row background__black-ultra rep-card">
              <div class="col s12">
                <p class="title--secondary__small title__light text__center rep-card-title">{NOME}</p>
              </div>
              <div class="col s12 rep-card-dados title__light">
                <div class="row">
                  <div class="col s12 m12 l12 rep-card-dados-item">
                    <div class="text__center rep-dados-item-local">{NOME_PAIS}, {NOME_CIDADE}, {NOME_ESTADO}</div>
                    <div class="text__center rep-dados-item-email"><a class="social-medias" href="{URL_EMAIL}">{EMAIL}</a></div>
                  </div>
                  <div class="col s12 m12 l12 rep-card-dados-item">
                    <div class="rep-border-icon text__center"><i class="fa fa-phone" aria-hidden="true"></i></div>
                    <div class="text__center">WhatsApp: </div>
                    <div class="text__center rep-dados-item-phone"><a href="{URL_WHATSAPP1}" target="_blank" class="social-medias">{NUMERO_WHATSAPP1}</a></div>
                  </div>
                  <div class="col s12 m6 l6 rep-card-dados-item">
                    <a href="{URL_WHATSAPP1}" target="_blank" class="btn--primary__normal margin__auto"><strong>Falar com Representante</strong></a>
                  </div>
                  <div class="col s12 m6 l6 rep-card-dados-item">
                    <a href="{URL_LIGAR_WHATSAPP1}" class="btn--secondary__normal margin__auto"><strong>Ligar para Representante</strong></a>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="col s12">
            <a href="../onde-estamos/contato/" class="btn--secondary__normal margin__auto"><strong>Nova Busca</strong></a>
          </div>
        </div>
        <div class="loading--msg">
          <p class="title--primary title__dark text__center">Aguarde</p>
          <p class="caption__uppercase text__center margin__top">Carregando...</p>
        </div>
      </div>
    </section>
  </main>
"""
    html = re.sub(r'<main class="main-content.*?</main>', main, base, count=1, flags=re.DOTALL)
    html = re.sub(r'<title>.*?</title>', '<title>Contato - BDM Performance</title>', html, count=1)
    html = re.sub(
        r'<script src="../assets/js/main.js"></script>\s*',
        '<script src="../assets/js/main.js"></script>\n  <link rel="stylesheet" href="../Lib/css/form.css">\n  <script src="../Lib/Js/sucesso.js"></script>\n',
        html,
        count=1,
    )
    dest = ROOT / 'contato-sucesso' / 'index.html'
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(html, encoding='utf-8')


def build_instagram() -> None:
    base = (ROOT / 'quem-somos' / 'index.html').read_text(encoding='utf-8', errors='replace')
    main = """
  <main class="main-content background__black">
    <div class="top-background__whereWeAre">
      <div class="container align-wrapper">
        <h1 class="title--primary title__large title__light">Instagram</h1>
        <div class="divider__dotted divider__margin"></div>
        <h2 class="top-page--caption">Acompanhe a BDM Performance no Instagram</h2>
      </div>
    </div>
    <section class="background__black padding__double">
      <div class="container text__center">
        <iframe src="https://www.instagram.com/bdmperformance/embed" width="400" height="480" frameborder="0" scrolling="no" allowtransparency="true" style="max-width:100%;border:1px solid #333;background:#000;"></iframe>
        <p class="title__light margin__top">
          <a href="https://www.instagram.com/bdmperformance/" target="_blank" class="social-medias">@bdmperformance</a>
        </p>
      </div>
    </section>
  </main>
"""
    html = re.sub(r'<main class="main-content.*?</main>', main, base, count=1, flags=re.DOTALL)
    html = re.sub(r'<title>.*?</title>', '<title>Instagram - BDM Performance</title>', html, count=1)
    dest = ROOT / 'instagram' / 'index.html'
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(html, encoding='utf-8')


def patch_contato_page() -> None:
    path = ROOT / 'contato' / 'index.html'
    if not path.exists():
        return
    html = path.read_text(encoding='utf-8', errors='replace')
    html = html.replace('../../', '../')
    html = re.sub(r'<title>.*?</title>', '<title>Contato - BDM Performance</title>', html, count=1)
    html = re.sub(
        r'<h1 class="title--primary title__large title__light">\s*Onde estamos\s*</h1>',
        '<h1 class="title--primary title__large title__light">Contato</h1>',
        html,
        count=1,
    )
    html = re.sub(
        r'<h2 class="top-page--caption">\s*Conheça as regiões onde estamos presente\s*</h2>',
        '<h2 class="top-page--caption">Entre em contato com a BDM Performance</h2>',
        html,
        count=1,
    )
    html = html.replace('../../contato-sucesso/', '../contato-sucesso/')
    path.write_text(html, encoding='utf-8')


def main() -> None:
    for path in ROOT.rglob('*.html'):
        content = path.read_text(encoding='utf-8', errors='replace')
        fixed = fix_nav_links(content, path)
        if fixed != content:
            path.write_text(fixed, encoding='utf-8')

    build_contato_sucesso()
    build_instagram()
    patch_contato_page()
    print('Ajustes finais aplicados.')


if __name__ == '__main__':
    main()
