+---------------------------------------------------------------------------------+
| Aula Transações - Parte I                                                       |
----------------------------------------------------------------------------------+
+---------------------------------------------------------------------------------+

-- ## Prática --------------------------------------------------------------------

CREATE TABLE cliente (
clie_matricula INT NOT NULL ,
clie_nome VARCHAR(100) NOT NULL,
clie_email VARCHAR(200),
PRIMARY KEY PK_CLIENTE (clie_matricula));

-- VERIFICA AUTOCOMMIT
SELECT @@autocommit;
SET autocommit = 0;

-- INICIA TRANSAÇÃO
START TRANSACTION;
-- INSERE REGISTROS
INSERT INTO cliente (clie_matricula,clie_nome,clie_email) VALUES (100, 'JOAO DA SILVA', 'joao@gmail.com');
INSERT INTO cliente (clie_matricula,clie_nome,clie_email) VALUES (200, 'MARIA GOMES', 'maria@hotmail.com');
INSERT INTO cliente (clie_matricula,clie_nome,clie_email) VALUES (300, 'ALINE SILVA', 'aline@uol.com');
SELECT * FROM cliente;
-- RETORNA O TABELA PARA ESTADO ANTERIOR DO START TRANSACTION
ROLLBACK;

-- EFETIVA AS INFORMACOES NA TABELAS DO BANCO DE DADOS
-- COMMIT;
SELECT * FROM cliente;
DELETE FROM cliente;

--- SAVEPOINT--------------------------
-- VERIFICA AUTOCOMMIT
SELECT @@autocommit;
SET autocommit = 0;
-- INICIA TRANSAÇÃO
START TRANSACTION;
-- INSERE REGISTROS
INSERT INTO cliente (clie_matricula,clie_nome,clie_email) VALUES (100, 'JOAO DA SILVA', 'joao@gmail.com');
SAVEPOINT SP1;
INSERT INTO cliente (clie_matricula,clie_nome,clie_email) VALUES (200, 'MARIA GOMES', 'maria@hotmail.com');
SAVEPOINT SP2;
INSERT INTO cliente (clie_matricula,clie_nome,clie_email) VALUES (300, 'ALINE SILVA', 'aline@uol.com');
SAVEPOINT SP3;

-- RETORNA O TABELA PARA O SAVEPOINT INFORMADO
ROLLBACK TO SAVEPOINT P2;

-- EFETIVA AS INFORMACOES NA TABELAS DO BANCO DE DADOS
-- COMMIT;

SELECT * FROM cliente;
DELETE FROM cliente;