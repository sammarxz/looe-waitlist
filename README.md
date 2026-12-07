# Looe · Lista de espera

Landing de lista de espera da Looe, contada no scroll. São seis cenas, e o "oo" da marca é o fio condutor: ele estica até virar distância, vira moeda e, no fim, olhos.

## Rodar

Requer Node 20.19+ (veja `.nvmrc`).

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # checa tipos e gera dist/
npm run preview      # serve o build
```

Qualidade:

```bash
npm run typecheck
npm run lint
npm run format       # ou format:check no CI
```

Deploy na Vercel: o `vercel.json` já aponta para o Vite. A função `api/geo.ts` só roda lá.

## Stack

| Peça                              | Para quê                                       |
| --------------------------------- | ---------------------------------------------- |
| Vite + React 19 + TypeScript      | base do projeto                                |
| GSAP 3 (ScrollTrigger, SplitText) | cenas fixadas com scrub e entradas de texto    |
| Lenis                             | scroll suave, sincronizado com o ScrollTrigger |
| Matter.js                         | física das moedas                              |
| @fontsource-variable/manrope      | fonte da marca servida pelo próprio site       |
| ESLint + Prettier                 | padrão de código                               |

## Estrutura

```
src/
  main.tsx                 entrada: fontes, estilos globais e <App />
  app/App.tsx              ordem das cenas, preloader, cursor e atalho flutuante
  styles/                  tokens da marca, reset e utilitários
  lib/
    motion/                GSAP, curvas, Lenis, reveals e timeline fixada (pinnedTimeline)
    geo/                   cidade de quem acessa, destino e distância
    email.ts               validação e memória do e-mail na sessão
    format.ts, assets.ts, sections.ts
  hooks/usePlace.ts        cidade com palpite imediato, refinada pelo IP
  components/              peças reutilizáveis (Logo, Flags, EmailForm, Mascot, Footer…)
  sections/                uma pasta por cena, com componente, CSS, dados e hooks próprios
    intro/                 1 · "Seu teto não é o Brasil." + 2 · travelling por "looonge"
    currencies/            3 · moedas com física
    payout/                4 · "180 dias" riscado + linha do tempo do repasse
    secrets/               5 · "Tudo à vista. Quase tudo." + raspadinha
    invite/                6 · "Fica de oolho." + formulário
api/geo.ts                 Vercel Edge: cidade pelo IP (cabeçalhos x-vercel-ip-*)
```

Convenções:

- Cada cena separa **marcação** (`*.tsx`), **conteúdo** (`*.data.ts`) e **comportamento** (`use*.ts`).
- Cada seção é um card (`.panel`): margem até a borda da tela e cantos arredondados, sobre a moldura `--ink`.
- Classes em BEM (`bloco__elemento--modificador`); estados com `is-*`.
- Animação só em `transform` e `opacity`. Quem pede menos movimento (`prefers-reduced-motion`) vê o conteúdo sem coreografia.
- Efeitos de hover só com mouse de verdade (`hover: hover` e `pointer: fine`).

## As cenas

1. **Abertura.** A cortina azul sobe (só na primeira visita da sessão) e o título entra palavra por palavra.
2. **Distância.** A cena fica fixa, o fundo vira azul e o scroll percorre "looonge" do "l" ao "nge". Enquanto isso, a rota se desenha: "De [cidade]…", "…até o seu próximo cliente em [destino]." e, com o contador de km completo, "Pra Looe, é logo ali."
3. **Moedas.** US$, €, R$ e ₮ caem quando a cena aparece, rolam, batem e voltam a ficar de pé, como um joão-bobo. A moeda arrastada é puxada até o dedo (empurra as outras) e, ao soltar, segue com o embalo. Passar o mouse rápido dá um empurrão. No celular, deslizar rola a página e segurar pega a moeda. A física roda em passo fixo, na mesma velocidade em telas de 60 ou 120 Hz.
4. **Sem trava.** Um contador sobe de 0 a 180 dias e é riscado. Depois a linha desce pela timeline e acende cada etapa do repasse.
5. **Quase tudo.** Três recursos e uma raspadinha. Com cerca de 42% raspado, a película some e o Loo comemora. Cada visita sorteia um de três segredos.
6. **Convite.** Fica preso no fundo, atrás das outras seções (sticky reveal), e aparece quando elas sobem. Os "oo" viram olhos que seguem o mouse e, parados, olham o campo de e-mail. Se o convite não couber na altura da tela, ele rola normalmente.

## Cidade e destino (cena 2)

Cidade de origem, em ordem de tentativa:

1. `?cidade=caruaru` ou `#caruaru`, para apresentações (inclui `lisboa` e `porto`, para testar o caso abaixo).
2. `/api/geo`, pelo IP (na Vercel).
3. Fuso horário do navegador.
4. Sem pista nenhuma: "Daqui do Brasil…", com a distância a partir de Brasília.

O destino é Lisboa, desde que a rota tenha pelo menos 3.000 km. Quem acessa de Portugal, da Espanha ou de outro lugar perto (inclusive por VPN) vê a rota até Miami. A regra fica em `src/lib/geo/destination.ts`.

## Observação

Protótipo: textos, números e prazos são ilustrativos. O formulário ainda não envia para nenhum serviço.
