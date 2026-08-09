# Produto — Chefia Pizzaria

## O que é a Chefia

A Chefia Pizzaria é uma pizzaria localizada na Av. Nossa Sra. da Luz, 994, Centro, Clevelândia — PR, CEP 85530-000. O site apresenta a marca, seus canais de contato e, quando houver cardápio confirmado cadastrado, permite montar uma solicitação de pedido para envio pelo WhatsApp oficial `(46) 99930-4047`.

## Objetivo desta versão

Entregar uma vitrine comercial confiável, responsiva e pronta para produção com esta jornada:

1. conhecer a Chefia;
2. consultar categorias e produtos confirmados;
3. personalizar itens disponíveis;
4. informar os dados mínimos necessários;
5. escolher retirada ou delivery somente quando configurados;
6. revisar um total estimado;
7. abrir o WhatsApp com a mensagem estruturada.

O site não envia o pedido sozinho. A solicitação só segue quando a pessoa confirma o envio no WhatsApp, e a pizzaria ainda precisa confirmar disponibilidade, prazo, entrega e valor final.

## Público

- Pessoas de Clevelândia e região interessadas em conhecer a Chefia.
- Clientes que desejam consultar o cardápio confirmado.
- Clientes que preferem organizar o pedido antes de iniciar o atendimento no WhatsApp.
- Pessoas que desejam solicitar uma reserva pelo canal de atendimento.

## Jornadas principais

### Conhecer e localizar

Home → Sobre/Contato → endereço real → “Como chegar” no Google Maps.

### Montar pedido

Home/Cardápio → Pedido → produtos disponíveis → personalização → dados mínimos → retirada/delivery configurado → resumo → WhatsApp.

### Solicitar reserva

Reservas → preencher informações → abrir WhatsApp com solicitação → aguardar confirmação humana da Chefia.

## Dentro de escopo

- Site institucional.
- Cardápio baseado exclusivamente em dados confirmados.
- Montador e cálculo estimativo no navegador.
- Mensagens estruturadas para WhatsApp.
- Endereço e Google Maps.
- Páginas de contato, reserva, privacidade e termos.
- SEO técnico com dados reais.
- Testes unitários, E2E e regressão visual.

## Fora de escopo

- Banco de dados e API transacional.
- Pagamento online, PIX automático ou processamento de cartão.
- Criação, confirmação ou número real de pedido.
- Estoque e disponibilidade em tempo real.
- Autenticação de cliente ou funcionário.
- Rastreamento de entrega.
- Confirmação automática de reserva.
- Cálculo real de frete sem regras comerciais fornecidas.

## Painel administrativo

O código de `/admin` é um protótipo demonstrativo alimentado por mocks. Ele não representa a operação real, não persiste alterações e não deve ser divulgado ou ligado pelo site público. A evolução para um painel operacional pertence a uma fase futura com autenticação, autorização e backend reais.

## Dados ainda pendentes

O repositório ainda não recebeu cardápio/preços confirmados, horários, Instagram, regras de retirada, região/taxa de delivery, pedido mínimo, formas de pagamento, história oficial ou fotografias reais. A produção deve ocultar essas informações em vez de inventá-las.
