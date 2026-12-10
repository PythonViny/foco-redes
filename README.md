# Foco Redes

Extensão para Chrome que esconde o feed infinito e deixa só o que você precisa nas redes sociais.

| Rede | O que some | O que fica |
| --- | --- | --- |
| LinkedIn | Feed, notícias e anúncios | Botão de criar publicação |
| Instagram | Feed e sugestões da home, Explorar e Reels | Criar publicação e Meu perfil |
| Facebook | Feed, colunas laterais e vídeos | Marketplace e Gerenciador de Anúncios |
| WhatsApp Web | Lista de conversas, Status, Canais, Comunidades, Grupos e Meta AI | Só as conversas que você pesquisar |

Cada rede tem um interruptor no ícone da extensão, então você liga só onde quiser.

## Instalar (manual)

1. Baixe este repositório (botão **Code → Download ZIP**) e descompacte.
2. Abra `chrome://extensions` e ligue o **Modo do desenvolvedor**.
3. Clique em **Carregar sem compactação** e escolha a pasta.
4. Recarregue as abas do LinkedIn, Instagram, Facebook e WhatsApp Web.

## Como funciona

Cada rede tem um script (`linkedin.js`, `instagram.js`, `facebook.js`, `whatsapp.js`) e um CSS que escondem partes da página. Não há servidor, análise de uso nem requisições externas. As escolhas de liga/desliga ficam em `chrome.storage`.

## Aviso

As redes mudam o layout o tempo todo, então a extensão pode quebrar de vez em quando. Se algo voltar a aparecer, abra uma issue contando qual rede e o que apareceu.

## Privacidade

A extensão não coleta nem envia nenhum dado. Veja [PRIVACIDADE.md](PRIVACIDADE.md).

## Licença

[MIT](LICENSE)
