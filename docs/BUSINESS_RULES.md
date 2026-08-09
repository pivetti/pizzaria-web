# Regras de negócio

## Pedido por WhatsApp

- O pedido desta versão termina na abertura do WhatsApp com uma mensagem estruturada.
- Abrir o WhatsApp não equivale a enviar, receber ou confirmar o pedido.
- A Chefia confirma manualmente disponibilidade, prazo, entrega e valor final.
- Não gerar número de pedido, status, protocolo ou animação de processamento falsos.
- Não mostrar linguagem como “pedido recebido”, “pagamento aprovado” ou “em preparo”.
- O total no navegador é estimativo e deve ser rotulado dessa forma.

## Cardápio e preço

- Produtos, variantes, sabores, adicionais e preços exibidos devem vir exclusivamente de dados reais confirmados.
- Não inventar itens para preencher telas vazias.
- Produtos não confirmados devem ficar fora da fonte pública de produção.
- Preços não devem ser duplicados em componentes.
- BRL deve ser formatado com locale `pt-BR`.
- Antes de gerar a mensagem, recalcular o total a partir dos itens atuais do carrinho.

## Atendimento

- Retirada só aparece quando configurada como disponível.
- Delivery só aparece quando configurado; sem região/taxa confirmada, não inferir cobertura nem cobrar frete.
- Horários, prazo, pedido mínimo e formas de pagamento ausentes devem ser ocultados.
- O WhatsApp oficial atual é `(46) 99930-4047` / `5546999304047`.

## Dados do cliente

- Solicitar apenas o necessário para o atendimento escolhido.
- Nome é necessário para identificar a solicitação.
- Endereço só é solicitado para delivery configurado.
- E-mail não é necessário nesta versão.
- Dados devem ser usados no navegador para montar a mensagem; o site não afirma armazená-los em servidor.

## Reservas

- A reserva é uma solicitação enviada pelo WhatsApp.
- Data, horário, quantidade de pessoas e nome devem compor a mensagem.
- A interface deve informar que a equipe confirmará a reserva.
- Não gerar confirmação automática ou disponibilidade fictícia.

## Conteúdo institucional

- Endereço confirmado: Av. Nossa Sra. da Luz, 994 — Centro, Clevelândia — PR, 85530-000.
- Não inventar história, horários, Instagram, promoções, avaliações, fotografias ou dados de entrega.
- Seção sem dados confirmados deve ser ocultada ou usar estado vazio honesto.

## Admin

- `/admin` permanece demonstrativo e desacoplado da vitrine.
- Não criar autenticação fake.
- Não apresentar dados do admin como pedidos reais.
- Não expor link para o admin em páginas públicas.
