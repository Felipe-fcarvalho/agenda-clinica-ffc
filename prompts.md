Regra de acesso das páginas de admin:

Sem login → vai para /entrar.
Logado como cliente → vai para /.
Logado como administrador → abre normalmente.
2. Roteiro de testes, na ordem
A. Sem login (janela anônima)
[ ] Abrir /, /entrar, /cadastrar e /profissionais: todas carregam, sem 404.
[ ] Abrir /admin/servicos, /admin/servicos/novo, /admin/profissionais e /admin/profissionais/1: todas levam a /entrar. Se alguma mostrar conteúdo, há uma página sem requireAdmin().
[ ] Abrir /api/auth/get-session: aparece null.
B. Cadastro e login (testa o Better Auth)

Em /cadastrar:

[ ] Enviar vazio: aparecem mensagens de erro em português nos campos.
[ ] Senha com menos de 8 caracteres: erro de senha curta.
[ ] Senhas diferentes: erro "As senhas não conferem".
[ ] E-mail inválido (maria@): erro de e-mail.
[ ] Cadastro válido (o e-mail +cliente): a conta é criada e você cai em /, já logado.
[ ] Tentar cadastrar o mesmo e-mail de novo: uma mensagem de erro (não pode criar duplicado).

Em /entrar:

[ ] Senha errada: "E-mail ou senha incorretos."
[ ] Dados certos: vai para /admin/servicos. Como essa conta é de cliente, o próximo passo a redireciona para / (isso é o esperado).

Menu do usuário:

[ ] Logado, aparece o seu nome e o botão "Sair" (você o vê no menu do admin).
[ ] "Sair" encerra a sessão: depois disso, /admin/servicos leva a /entrar de novo.
C. Segurança com a conta de cliente
[ ] Logado como cliente, abrir /admin/servicos, /admin/servicos/novo, /admin/profissionais e /admin/profissionais/1: todas levam a /. Nenhuma pode mostrar dados.
D. Promover a administrador

Na janela normal, crie/entre na sua conta principal em /cadastrar e promova-a:

powershell
'UPDATE "user" SET role = ''admin'' WHERE email = ''felipefcarvalho7@gmail.com'';' | docker compose exec -T db psql -U agenda -d agenda

Deve responder UPDATE 1. Saia e entre de novo para a sessão carregar o novo perfil.

E. Serviços (como administrador)
[ ] /admin/servicos lista "Consulta" (30 min) e "Retorno" (20 min), em ordem alfabética.
[ ] "Novo serviço" com campos válidos (por exemplo, "Exame", 45 min, R$ 120): volta para a lista com o serviço novo, o valor formatado em reais.
[ ] "Novo serviço" inválido: nome com 1 letra, duração 3, valor negativo, duração vazia: cada um mostra o erro em português, e nada é salvo.
[ ] "Editar" abre o formulário preenchido; alterar e salvar atualiza a lista.
[ ] "Desativar" faz o serviço sumir da lista.
F. Profissionais (como administrador)
[ ] /admin/profissionais lista os dois profissionais com o link "Serviços e horários".
[ ] Na página de um profissional, os serviços aparecem como checkboxes. Marque ou desmarque, clique em "Salvar serviços" e recarregue a página (F5): o estado se mantém. O serviço desativado no passo E não aparece.
[ ] Os horários mostram segunda a sexta com 09:00–12:00 e 14:00–18:00, e "Sem atendimento" no sábado e no domingo.
[ ] Adicionar sábado 09:00 às 12:00: aparece na lista.
[ ] Adicionar de novo segunda 09:00 às 12:00: erro de sobreposição.
[ ] Adicionar segunda 12:00 às 14:00: passa (as faixas só se encostam, como a regra diz).
[ ] Término antes do início (por exemplo, 15:00 às 10:00): erro de validação.
[ ] "Remover" apaga a faixa.
3. Conferir no banco (confirma que a tela não mente)
powershell
'SELECT name, email, role FROM "user";' | docker compose exec -T db psql -U agenda -d agenda
'SELECT name, duration_minutes, price_cents, active FROM services ORDER BY name;' | docker compose exec -T db psql -U agenda -d agenda
'SELECT p.name, w.weekday, w.start_minute, w.end_minute FROM working_hours w JOIN professionals p ON p.id = w.professional_id ORDER BY p.name, w.weekday, w.start_minute;' | docker compose exec -T db psql -U agenda -d agenda

Esperado: o seu usuário como admin e o de cliente como client; o serviço desativado com active = f (a linha continua no banco, de propósito); as faixas que você adicionou e removeu refletidas. Para ver a estrutura geral: '\dt' | docker compose exec -T db psql -U agenda -d agenda deve listar nove tabelas (as cinco do projeto mais user, session, account e verification).

4. Verificar o projeto como um todo
powershell
npm run lint
npm run typecheck
npm test
npm run build
npx prisma migration status
git status
lint, typecheck e test sem nenhum erro.
build termina e mostra a lista de rotas. Se aparecer algum erro de página dinâmica, é o caso do connection().
migration status não deve apontar migrações pendentes.
git status mostra só o que você mudou de propósito, sem o .env.
Teste a versão de produção: com o build feito, rode npm start e repita rapidamente os testes A e C. Isso pega problemas que só aparecem fora do modo de desenvolvimento.
No GitHub, a aba Actions com o último commit verde.