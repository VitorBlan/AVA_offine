# Camada visual Fluent 2

A camada aplica temas claro e escuro à exportação estática do AVA. O botão de tema usa o ícone Dark Theme Regular de 24 px do [Microsoft Fluent UI System Icons](https://github.com/microsoft/fluentui-system-icons), distribuído sob a [licença MIT](FLUENT_ICONS_LICENSE.txt). O tema inicial segue a preferência do sistema. A escolha manual é salva quando o navegador permite armazenamento local e acompanha os links entre páginas da interface para funcionar também via `file://`.

## Integração com a exportação

O README do projeto informa que a exportação é atualizada semanalmente com ajuda do REA. O repositório contém a saída estática e um utilitário de logotipo. A rotina de exportação do REA é mantida externamente.

1. Gere a exportação com o REA e execute as etapas atuais de ajuste dos links e scripts offline. A raiz da exportação deve conter `Abrir AVA.html`, as pastas `*_offline` e os recursos compartilhados.
2. Após essas etapas e antes de publicar, execute com Python 3:

   ```sh
   python3 fluent2/aplicar.py /caminho/exportacao-rea /caminho/ava-publicavel
   ```

   Use um destino novo, fora da origem, com diretório pai existente. Mantenha `fluent2/` no checkout usado na publicação semanal. O script copia a exportação para um diretório temporário e move o resultado ao destino somente após processar as páginas.
3. Abra `Abrir AVA.html` no destino com a rede desativada. Verifique a navegação, a abertura de materiais e seções, a alternância de tema e uma atividade. Publique a saída validada com a rotina habitual do projeto.

O script trata os HTMLs na raiz de cada pasta `*_offline` e na sua subpasta `paginas/`. Copia os recursos Fluent para `_recursos_AVA/fluent2/`, substitui a folha do tema anterior nessas páginas e gera o inventário de rotas locais. A porta de entrada, os anexos, as imagens e os scripts offline são copiados diretamente. As páginas geradas permanecem fora deste diff.

As atividades são identificadas pelo ID Moodle no corpo da página ou pelo prefixo `assign_`. A transformação retira os blocos de entrega e feedback e preserva as instruções, os materiais e as linhas reconhecidas de prazo. Se o REA mudar a estrutura da atividade e o script rejeitar a exportação, revise os seletores em `atividades.py` antes de publicar.

## Evidências

Capturas produzidas no Brave a partir de páginas fictícias.

- [Tema claro em desktop](evidencias/claro-desktop.png)
- [Tema escuro em tela móvel e atividade para consulta](evidencias/escuro-movel.png)
