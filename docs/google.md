# Google: o que falta fazer

Passos que só o responsável pela Temovida pode fazer, com a conta Google da empresa.
Faça-os **depois** de o sítio estar a funcionar em <https://www.temovida.pt>.

## 1. Search Console (aparecer na pesquisa)

- [ ] Entrar em <https://search.google.com/search-console> com a conta Google da empresa.
- [ ] Adicionar uma propriedade do tipo **Domínio** e escrever `temovida.pt`.
- [ ] Copiar o registo TXT indicado pela Google (começa por `google-site-verification=`).
- [ ] No painel do alojamento, abrir a zona DNS de `temovida.pt` e **acrescentar** esse registo TXT.
      Não apague nem altere o TXT que começa por `v=spf1`: é necessário para o email.
- [ ] Voltar ao Search Console e clicar em **Verificar**. Se falhar, tentar novamente no dia seguinte.
- [ ] Manter o registo TXT para sempre; sem ele perde-se a verificação.

Se não tiver acesso ao DNS, escolha o tipo **Prefixo do URL** com `https://www.temovida.pt` e o método
**Ficheiro HTML**, e envie o ficheiro a quem mantém o sítio: basta guardá-lo na pasta `public/` e publicar.

## 2. Enviar o mapa do sítio

- [ ] No Search Console, abrir **Sitemaps**, escrever `https://www.temovida.pt/sitemap.xml` e enviar.
- [ ] Em **Inspeção de URL**, pedir a indexação da página inicial e de duas ou três áreas clínicas.
- [ ] Passadas algumas semanas, ver em **Páginas** se há páginas por indexar e porquê.

## 3. Perfil da Empresa no Google (mapa e pesquisa local)

- [ ] Entrar em <https://business.google.com> e procurar «Temovida». O perfil já existe no Google Maps:
      peça a propriedade desse perfil, se ainda não a tiver, em vez de criar outro.
- [ ] **Nome:** apenas `Temovida`, sem acrescentar serviços nem localidades.
- [ ] **Categoria principal:** `Fisioterapeuta`. Evite categorias com a palavra «clínica», que as unidades de
      fisioterapia não podem usar (Portaria n.º 88/2024/1). Pode acrescentar categorias de Pilates e de Yoga.
- [ ] **Morada e telefone:** iguais aos do sítio.
- [ ] **Horário:** igual ao do sítio. Acrescente os feriados e as férias em «Horário especial».
- [ ] **Serviços:** os mesmos do sítio, com as mesmas descrições. Não prometa resultados e refira que o
      tratamento depende de avaliação prévia: as regras da publicidade em saúde também se aplicam aqui.
- [ ] **Fotografias:** fachada, entrada, receção, gabinetes, sala de aulas e equipa. Só com autorização de quem
      aparece; nunca de utentes sem consentimento escrito.
- [ ] **Sítio Web:** `https://www.temovida.pt/`
- [ ] **Ligação para marcações:** `https://www.temovida.pt/#contactos`
- [ ] **Avaliações:** responda com cortesia, sem confirmar que a pessoa é utente nem referir dados de saúde.
      Não ofereça nada em troca de avaliações.

## 4. Estatísticas

O sítio não usa Google Analytics nem outras ferramentas de medição, e a Política de Cookies diz isso mesmo.
O Search Console mostra as pesquisas e os cliques sem instalar nada no sítio. Antes de acrescentar qualquer
ferramenta de estatísticas é preciso alterar a Política de Cookies e pedir o consentimento dos visitantes.
