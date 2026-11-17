+---------------------------------------------------------------------------------+
| Aula Gatilhos (Triggers) - Parte I                                              |
----------------------------------------------------------------------------------+
|                           Triggers criadas na aula                              |
+---------------------------------------------------------------------------------+
-----------------------------------------------------------------------------------

-- ## Prática --------------------------------------------------------------------

CREATE TABLE copia_categoria (
  `copi_cate_id` int(11) NOT NULL,
  `copi_cate_descricao` varchar(45) NOT NULL,
  `copi_cate_perc_desconto` int(11) DEFAULT '0'
) ;

SELECT * FROM exercicio_procedure.copia_categoria;

-- ## Evento INSERT ---------------------------------------------------------------
DELIMITER $$
DROP TRIGGER IF EXISTS tg_categoria_copia_pos_ins$$
CREATE TRIGGER tg_categoria_copia_pos_ins AFTER INSERT
ON categoria
FOR EACH ROW
BEGIN
/*
Data:
Autor: 
Objetivo: Trigger para INCLUIR novo registro tabela copia de categoria
*/

-- INSERE REGISTRO
INSERT INTO copia_categoria (copi_cate_id,copi_cate_descricao,copi_cate_perc_desconto) 
VALUES (NEW.cate_id, NEW.cate_descricao, NEW.cate_perc_desconto);

END $$
DELIMITER ;

-- TESTES
INSERT INTO categoria (cate_descricao,cate_perc_desconto) VALUES ('JARDINAGEM',15);
INSERT INTO categoria (cate_descricao,cate_perc_desconto) VALUES ('VESTUÁRIO',20);

-- ## Evento UPDATE SEM validação ---------------------------------------------------------------

DELIMITER $$
DROP TRIGGER IF EXISTS tg_categoria_copia_pre_upd$$
CREATE TRIGGER tg_categoria_copia_pre_upd BEFORE UPDATE
ON categoria
FOR EACH ROW
BEGIN
/*
Data: 
Autor: 
Objetivo: Trigger para atualizar registro na tabela copia de categoria 
*/

-- ALTERA REGISTRO
UPDATE  copia_categoria 
   SET  copi_cate_id = NEW.cate_id,
        copi_cate_descricao = NEW.cate_descricao,
        copi_cate_perc_desconto= NEW.cate_perc_desconto
WHERE copi_cate_id =  NEW.cate_id;

END $$
DELIMITER ;

-- TESTES
UPDATE categoria SET cate_perc_desconto = 30 WHERE cate_id = 4;

-- ## Evento UPDATE COM validação ---------------------------------------------------------------

DELIMITER $$
DROP TRIGGER IF EXISTS tg_categoria_copia_pre_upd$$
CREATE TRIGGER tg_categoria_copia_pre_upd BEFORE UPDATE
ON categoria
FOR EACH ROW
BEGIN
/*
Data: 
Autor: 
Objetivo: Trigger para atualizar registro na tabela copia de categoria 
*/

-- VALIDAÇÃO
IF NEW.cate_perc_desconto < 0 THEN
   SET NEW.cate_perc_desconto = 0;
ELSEIF NEW.cate_perc_desconto > 40 THEN
   SET NEW.cate_perc_desconto = 40;
END IF;


-- ALTERA REGISTRO
UPDATE  copia_categoria 
   SET  copi_cate_id = NEW.cate_id,
        copi_cate_descricao = NEW.cate_descricao,
        copi_cate_perc_desconto= NEW.cate_perc_desconto
WHERE copi_cate_id =  NEW.cate_id;

END $$
DELIMITER ;

-- TESTES
UPDATE categoria SET cate_perc_desconto = 60 WHERE cate_id = 4;

-- ## Evento DELETE ---------------------------------------------------------------

DELIMITER $$
DROP TRIGGER IF EXISTS tg_categoria_copia_pos_del$$
CREATE TRIGGER tg_categoria_copia_pre_del AFTER DELETE
ON categoria
FOR EACH ROW
BEGIN
/*
Data: 
Autor: 
Objetivo: Trigger para remover registro da tabela CÓPIA de categoria
*/

-- REMOVE REGISTRO
DELETE FROM  copia_categoria WHERE copi_cate_id = OLD.cate_id;

END $$
DELIMITER ;

-- TESTE
DELETE FROM categoria WHERE cate_id = 5;

-- ATIVIDADE REALIZADA NA AULA ---------------------------------------------------------------

CREATE TABLE categoria (
  cate_id int(11) NOT NULL AUTO_INCREMENT,
  cate_descricao varchar(45) NOT NULL,
  cate_perc_desconto int(11) DEFAULT 0,
  PRIMARY KEY pk_categoria (cate_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

insert into categoria (cate_descricao, cate_perc_desconto) 
values ( 'ELETRODOMÉSTICOS',10),('INFORMÁTICA',15),('CELULARES',20);

CREATE TABLE produto (
  prod_cod int(11) NOT NULL AUTO_INCREMENT,
  prod_nome varchar(50) NOT NULL,
  prod_preco decimal(10,2) NOT NULL,
  cate_id int(11) NOT NULL,
  PRIMARY KEY pk_produto (prod_cod),
  FOREIGN KEY fk_categoria_produto (cate_id) REFERENCES categoria (cate_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

insert into produto (prod_nome,prod_preco,cate_id) values 
('GELADEIRA', '1800.00', '1'),
('FOGÃO', '700.00', '1'),
('MICROONDAS', '500.00', '1'),
('NOTEBOOK', '2500.00', '2'),
('IMPRESSORA', '1200.00', '2'),
('NOBREAK', '700.00', '2'),
('SAMSUMG', '1000.00', '3'),
('MOTROLA', '1500.00', '3'),
('IPHONE', '5000.00', '3');

CREATE TABLE `estoque_categoria` (
  `esca_id` int(11) NOT NULL AUTO_INCREMENT,
  `cate_id` int(11) NOT NULL,
  `esca_qt_produto` int(11) DEFAULT NULL,
  PRIMARY KEY (`esca_id`),
  UNIQUE KEY `uk_cate_id` (`cate_id`),
  CONSTRAINT `fk_estoque_categoria_categ` FOREIGN KEY (`cate_id`) REFERENCES `categoria` (`cate_id`) ON DELETE NO ACTION ON UPDATE NO ACTION
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8;

CREATE TABLE `estoque_categoria` (
  `esca_id` int(11) NOT NULL AUTO_INCREMENT,
  `cate_id` int(11) NOT NULL,
  `esca_qt_produto` int(11) DEFAULT NULL,
  PRIMARY KEY (`esca_id`),
  UNIQUE KEY `uk_cate_id` (`cate_id`),
  CONSTRAINT `fk_estoque_categoria_categ` FOREIGN KEY (`cate_id`) REFERENCES `categoria` (`cate_id`) ON DELETE NO ACTION ON UPDATE NO ACTION
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8;

insert into estoque_categoria (cate_id,esca_qt_produto) values (1,3),(2,3),(3,3);


/*
Crie 2 gatilhos (triggers) na tabela produto nomeando-os conforme padrão, nos eventos INSERT e DELETE 
para ATUALIZAR a quantidade geral de produto por categoria na tabela estoque_categoria.

- trigger disparado no comando INSERT  na tabela produto:
Ação: Atualiza o registro na tabela estoque_categoria, adiciona a quantidade de  um produto a 
quantidade geral

- trigger disparado no comando DELETE na tabela produto:
Ação: Atualiza o registro na tabela estoque_categoria subtrai a quantidade de um produto a 
quantidade geral.
*/

DELIMITER $$
DROP TRIGGER IF EXISTS tg_prod_categoria_estok_pos_ins$$
CREATE TRIGGER tg_prod_categoria_estok_pos_ins AFTER INSERT
ON produto
FOR EACH ROW
BEGIN
/*
Data: 
Autor: 
Objetivo: Trigger para ATUALIZAR qtd de produto por categoria na tabela estoque_categoria
*/

UPDATE estoque_categoria
SET esca_qt_produto = (esca_qt_produto + 1)
WHERE cate_id = NEW.cate_id;

END $$
DELIMITER ;

-------------------
DELIMITER $$
DROP TRIGGER IF EXISTS tg_prod_categoria_estok_pos_del$$
CREATE TRIGGER tg_prod_categoria_estok_pos_del AFTER DELETE
ON produto
FOR EACH ROW
BEGIN
/*
Data: 
Autor: 
Objetivo: Trigger para ATUALIZAR qtd de produto por categoria na tabela estoque_categoria
*/

UPDATE estoque_categoria
SET esca_qt_produto = (esca_qt_produto - 1)
WHERE cate_id = OLD.cate_id;

END $$
DELIMITER ;

-----
teste

SELECT * FROM estoque_categoria;
INSERT INTO produto (prod_nome,prod_preco,cate_id) VALUES ('ABC',1000,3);
DELETE FROM produto WHERE prod_cod = 13

