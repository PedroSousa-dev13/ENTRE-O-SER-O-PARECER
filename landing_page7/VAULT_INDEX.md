# 🗂️ Índice do Vault Obsidian — Projeto "Entre o Ser e o Parecer"

Este ficheiro é a ponte obrigatória entre o projeto Next.js e o seu vault de documentação no Obsidian.

## Vault

- **Caminho:** `C:\Users\pedri\Music\Codigo\Filosofia`
- **Nota de entrada:** `_Índice do Cofre.md`
- **Aplicação:** Obsidian (abrir este diretório como vault)

## Como a IA deve se alimentar deste vault

Sempre que iniciar trabalho neste projeto, **leia primeiro as notas do vault** antes de alterar código. O vault é a fonte da verdade para:

1. Documentação técnica e decisões de design
2. Dados dos 10 filósofos (citações, linhas profundas, cores, camadas)
3. Stack, comandos e problemas conhecidos
4. Organização, pendências e roadmap

## Notas principais (ler nesta ordem)

| Nota | Caminho no vault | Função |
|------|------------------|--------|
| Índice do Cofre | `Projeto Landing/_Índice do Cofre.md` | Mapa de todas as notas |
| Visão Geral do Projeto | `Projeto Landing/Visão Geral do Projeto.md` | O que é, stack, comandos, avisos críticos |
| Stack Técnica e Comandos | `Projeto Landing/Stack Técnica e Comandos.md` | Dependências, config, scripts, problemas |
| Estrutura de Pastas | `Projeto Landing/Estrutura de Pastas.md` | Árvore completa do repositório |
| Design System | `Projeto Landing/Design System.md` | Cores, tipografia, animações, breakpoints |
| Componentes React | `Projeto Landing/Componentes React.md` | Todos os componentes e responsabilidades |
| Dados dos Filósofos | `Projeto Landing/Dados dos Filósofos.md` | Ficha dos 10 filósofos |
| Constelações e Significados | `Projeto Landing/Constelações e Significados.md` | Mapeamento filósofo → estrela |
| Sistema de Parallax | `Projeto Landing/Sistema de Parallax.md` | 8 camadas, técnica ninja |
| Atmosfera e Céu Estrelado | `Projeto Landing/Atmosfera e Céu Estrelado.md` | Canvas de fundo |
| Flashlight e Retratos | `Projeto Landing/Flashlight e Retratos.md` | Efeito de círculo, imagens |
| Navegação por Teclado | `Projeto Landing/Navegação por Teclado.md` | Setas, travel entre páginas |
| Acessibilidade e Reduced Motion | `Projeto Landing/Acessibilidade e Reduced Motion.md` | ARIA, prefers-reduced-motion |
| Regras Globais | `Projeto Landing/Regras Globais.md` | Regras gerais do projeto interpretadas |
| MCP e Ferramentas | `Projeto Landing/MCP e Ferramentas.md` | Servidores MCP, setup |
| Testes e Scripts | `Projeto Landing/Testes e Scripts.md` | Pasta tests/, .gitignore |
| Assets e Imagens | `Projeto Landing/Assets e Imagens.md` | Catálogo de fotos e SVGs |
| Planejamento e Pendências | `Projeto Landing/Planejamento e Pendências.md` | Status, roadmap, o que falta |

## Wikilinks do Obsidian

Todas as notas usam `[[Nome da Nota]]` para ligações internas. No Obsidian, abra o vault e use o grafo visual para navegar entre notas.

## Regras de ouro

- **Nunca** altere dependências sem autorização explícita.
- **Nunca** rode múltiplos `npm run dev` ao mesmo tempo (corrompem `.next/`).
- **Nunca** use `process.kill` / `taskkill` em dev servers — pergunte ao usuário.
- **Git no Windows:** usar `/c/Program Files/Git/cmd/git`, não `/ucrt64/bin/git`.
- Respeite sempre `prefers-reduced-motion` em animações.

## Sincronização

Se criar ou alterar algo no código que afete documentação (novos componentes, novos filósofos, novas cores), **atualize a nota correspondente no vault** para manter os dois lados sincronizados.

---
Vault: `C:\Users\pedri\Music\Codigo\Filosofia`  
Projeto: `C:\Users\pedri\Desktop\codigo\landing_page7`
