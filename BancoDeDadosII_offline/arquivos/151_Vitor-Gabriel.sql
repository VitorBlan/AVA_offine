/* Prova A  */


/*questão 1*/
create view vw_protudos_vendedores_inner as
select 
p.NOME_DO_PRODUTO,
p.TAMANHO,
p.SABOR,
p.PRECO_DE_LISTA,
v.NOME,
v.DATA_ADMISSAO
from tabela_de_produtos p
inner join itens_notas_fiscais itf on p.CODIGO_DO_PRODUTO = itf.CODIGO_DO_PRODUTO
inner join notas_fiscais nf on nf.NUMERO = itf.NUMERO
inner join tabela_de_vendedores v on v.MATRICULA = nf.MATRICULA
order by DATA_VENDA;


/*questão 2*/

create view vw_protudo_clientes_sub as
select 
c.NOME,
c.CPF,
(select count(nf.NUMERO)from notas_fiscais nf
where nf.CPF = c.CPF 
) as 'Quantidade de notas_fiscais'
from tabela_de_clientes c
order by c.NOME
 
 
 /*Questão 3*/
 
 delimiter $$
 create procedure pc_insere_protudo (in ps_CODIGO_DO_PRODUTO varchar(10),
									 in ps_NOME_DO_PRODUTO varchar(50),
									 in ps_EMBALAGEM varchar(20), 
									 in ps_TAMANHO varchar(10), 
									 in ps_SABOR varchar(20), 
									 in pf_PRECO_DE_LISTA float,
									 out ps_msg varchar(100)
 
 )
 begin
 
set ps_msg = '';
 
	if exists (select 1 from tabela_de_produtos where CODIGO_DO_PRODUTO = ps_CODIGO_DO_PRODUTO) then
	set ps_msg = 'Protudo já cadastrado';
	
	elseif (ps_CODIGO_DO_PRODUTO is null or trim(ps_CODIGO_DO_PRODUTO)='') then
	set ps_msg = 'Insira um Codigo do Produto';
 	
	elseif (ps_NOME_DO_PRODUTO is null or trim(ps_NOME_DO_PRODUTO)='') then
	set ps_msg = 'Insira o Nome do Protudo';
 
	elseif (pf_PRECO_DE_LISTA is null or trim(pf_PRECO_DE_LISTA)='') then
	set ps_msg = 'Insira o Preço do Protudo';
 
	else 
    insert into tabela_de_produtos(CODIGO_DO_PRODUTO, NOME_DO_PRODUTO, EMBALAGEM, TAMANHO, SABOR, PRECO_DE_LISTA)
				values (ps_CODIGO_DO_PRODUTO, ps_NOME_DO_PRODUTO, ps_EMBALAGEM, ps_TAMANHO, ps_SABOR, pf_PRECO_DE_LISTA);
        
        set ps_msg = 'Protudo Cadastrado com sucesso';
 
end if; 
end$$
delimiter ;

call pc_insere_protudo(1000889, 'Sabor da Montanha - 700 ml - Uva', 'Garrafa', '700 ml', 'Uva', 6.309,@msg);
select @msg; /*Protudo já cadastrado*/

call pc_insere_protudo(null, 'Sabor da Montanha - 700 ml - Uva', 'Garrafa', '700 ml', 'Uva', 6.309,@msg);
select @msg; /*Insira um codigo do Protudo*/

call pc_insere_protudo(1002889, null, 'Garrafa', '700 ml', 'Uva', 6.309,@msg);
select @msg; /*Insira o Nome do Protudo*/

call pc_insere_protudo(1000859, 'Sabor da Montanha - 700 ml - Uva', 'Garrafa', '700 ml', 'Uva', null,@msg);
select @msg; /*insira o Preco do Protudo*/

call pc_insere_protudo(100100, 'suquinho gostoso', 'Garrafinha', '700 ml', 'laran', 7.00,@msg);
select @msg; /*Protudo Cadastrado com sucesso colque valores */


/*questão 4*/
create table log_protudo like tabela_de_produtos;

delimiter $$
create trigger tg_produto_pos_insert after insert
on tabela_de_produtos
for each row
begin 
 
 insert into log_protudo(CODIGO_DO_PRODUTO, NOME_DO_PRODUTO, EMBALAGEM, TAMANHO, SABOR, PRECO_DE_LISTA)
				values (new.CODIGO_DO_PRODUTO, new.NOME_DO_PRODUTO, new.EMBALAGEM, new.TAMANHO, new.SABOR, new.PRECO_DE_LISTA);
 
end$$
delimiter ;
 
 insert into tabela_de_produtos values (11141111, 'Sabor da Montanha - 700 ml - Uva', 'Garrafa', '700 ml', 'Uva', 6.309);

 
/*questão 5*/
 
delimiter $$
create function fn_calcular_preco_total_protudos (ps_CODIGO_DO_PRODUTO varchar(10))
returns decimal (15,2)
reads sql data
begin
 
 declare vn_soma decimal(15,2) default 0;
 
 select round(sum(QUANTIDADE*QUANTIDADE),2) into vn_soma 
 from itens_notas_fiscais
 where CODIGO_DO_PRODUTO = ps_CODIGO_DO_PRODUTO;

return vn_soma;

end$$
delimiter ;
 
 select fn_calcular_preco_total_protudos (1000889);
 
 
 
 
 
 
 
 
 