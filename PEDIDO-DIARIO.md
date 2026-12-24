> **PAUSADO em 24/12/2026 (pedido do andre). Não criar, renderizar nem agendar vídeo novo, em nenhum lugar, até ele mandar.**
> A tarefa agendada diária foi desativada. O que já estava agendado segue. Formato novo e próximos passos: `config/projeto/WORKFLOW-SERIE.md`.

# Pedido diário: um Short no molde

História: **[IDEIA DA HISTÓRIA, ou "você escolhe"]**

Faça um Short usando o molde em `video/molde/`. Trabalhe sem parar para me perguntar e fale comigo em português.

1. Leia só `molde/LEIAME.md` e `molde/LICOES.md`. Leia `molde/CATALOGO.md` quando for escrever a história.
2. Escreva `roteiro.txt` em inglês seguindo as regras do roteiro resumidas no LEIAME (gancho, "You see", escalada, pergunta, explicação com analogia, virada; 55–70 s). Cheque os fatos e anote as fontes em `projects/<nome>/fontes.md`. Se eu escrevi "você escolhe", escolha uma história real, surpreendente e visual.
3. Em `molde/`, rode na ordem: `npm run novo <nome>`, `npm run voz <nome>`, escreva `historia.ts` (≤150 linhas), `npm run validar <nome>`, `npm run checar <nome>`, `npm run stills <nome>` e `npm run final <nome>`.
4. Olhe só as folhas (`relatorios/stills.jpg`, `folha-marcas.jpg`, `folha-geral.jpg`) e os números de `relatorios/checar.txt`. Corrija mexendo **só na história**. Mexa no motor apenas quando faltar uma peça (lugar, objeto, expressão, som), do jeito descrito no LEIAME. Nesse caso, rode `npm run testar` e anote em `LICOES.md`.
5. Entregue em `projects/<nome>/`: `final.mp4` e uma nota curta `NOTA.md` em português, com o que foi feito, o tempo de cada etapa e o que melhorar. Copie também o `final.mp4` para `video/videos-prontos/` com o nome `AAAA-MM-DD Título.mp4` (a pasta junta todos os vídeos prontos).
6. Não poste em nenhuma rede.
