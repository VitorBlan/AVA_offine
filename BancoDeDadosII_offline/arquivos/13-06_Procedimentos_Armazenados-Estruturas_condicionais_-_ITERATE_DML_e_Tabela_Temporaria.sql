+-----------------------------------------------------------------------------------------------------+
| Aula Síncrona Procedimentos Armazenados - Estruturas de Repetição - ITERATE,DML e Tabela temporária |
------------------------------------------------------------------------------------------------------+
|                                   Procedures criadas na aula síncrona                               |
+-----------------------------------------------------------------------------------------------------+
-------------------------------------------------------------------------------------------------------
-- Estrutura de repetição LOOP com o ITERATE
DELIMITER $$
DROP PROCEDURE IF EXISTS pc_loop_iterate$$
CREATE PROCEDURE pc_loop_iterate (IN pn_num INT)
BEGIN
/*
Data: DD/MM/AAAA
Autor: 
Objetivo: Demonstrar a utilização do comando ITERATE dentro de uma estrutura de repetição.
*/

loop_iterate:LOOP
SET pn_num = pn_num + 1;

IF pn_num <= 3 THEN
   ITERATE loop_iterate;
END IF;
	
IF pn_num >= 5 THEN
   LEAVE loop_iterate;
END IF;
   SELECT pn_num;
END LOOP;
END$$
DELIMITER ;

CALL pc_loop_iterate(2);

-------------------------------------------------------------------------------------------------------
-- Estrutura de repetição REPEAT COM TABELA TEMPORÁRIA
DELIMITER $$
DROP PROCEDURE IF EXISTS pc_tabuada$$
CREATE PROCEDURE pc_tabuada (IN pn_num INT)
BEGIN
/*
Data: DD/MM/AAAA
Autor: 
Objetivo: gera tabuada de multiplicação do número informado utilizando uma 
estrutura de repetição + tabela temporária.
*/

-- VARIÁVEIS
DECLARE vn_cont, vn_result INT DEFAULT 0;

-- CRIA TABELA TEMPORÁRIA
CREATE TEMPORARY TABLE tmp_tabela (tt_tabuada VARCHAR (30));

-- ESTRUTURA DE REPETIÇÃO
REPEAT
SET vn_cont = vn_cont + 1;
SET vn_result = pn_num * vn_cont;
-- INSERE VALORES NA TABELA TEMPORÁRIA
INSERT INTO tmp_tabela VALUES (CONCAT(pn_num, ' x ', vn_cont, ' = ', vn_result));
UNTIL vn_cont > 9
END REPEAT;

-- IMPRIME OS VALORES INSERIDOS NA TAB TEMPORÁRIA
SELECT tt_tabuada AS TABUADA FROM tmp_tabela;

-- EXCLUI TAB TEMPORÁRIA
DROP TEMPORARY TABLE tmp_tabela;

END$$
DELIMITER ;

-- INVOCA PROCEDURE
CALL pc_tabuada(9);

-------------------------------------------------------------------------------------------------------
-- Estrutura de repetição WHILE + DML
-- Tabela 
CREATE TABLE calendario(
cale_id INT AUTO_INCREMENT PRIMARY KEY,
cale_data DATE UNIQUE,
cale_dia TINYINT NOT NULL,
cale_mes TINYINT NOT NULL,
cale_ano INT NOT NULL,
cale_trimestre TINYINT NOT NULL
);
-- Procedure
DELIMITER $$
DROP PROCEDURE IF EXISTS pc_gera_calendario$$
CREATE PROCEDURE pc_gera_calendario(pdt_inicial DATE, pn_qt_dia INT)
BEGIN
/*
Data: DD/MM/AAAA
Autor: 
Objetivo: Gera caledário a partir da data informada e quantidade de dias, utilizando 
estrura de repetição WHILE + DML em tabela física.
*/   

-- VARIÁVEIS 
DECLARE vn_cont INT DEFAULT 1;
DECLARE vdt_data DATE DEFAULT pdt_inicial;

-- ESTRUTURA DE REPETIÇÃO
WHILE (vn_cont <= pn_qt_dia) DO
        -- INSERE DADOS NA TABELA
        INSERT INTO calendario (cale_data,cale_dia,cale_mes,cale_ano,cale_trimestre)
	         VALUES (vdt_data,
					 EXTRACT(DAY FROM vdt_data),
                     EXTRACT(MONTH FROM vdt_data),
                     EXTRACT(YEAR FROM vdt_data),
                     EXTRACT(QUARTER FROM vdt_data));

    SET vn_cont = vn_cont + 1;
    -- ADICIONA O PRÓXIMO DIA NA VARIÁVEL
    SET vdt_data = DATE_ADD(vdt_data,INTERVAL 1 DAY);
    
END WHILE;

-- IMPRIME RESULTADO
SELECT cale_data,cale_dia,cale_mes,cale_ano,cale_trimestre FROM calendario;
END$$
DELIMITER ;

-- INVOCA PROCEDURE
CALL pc_gera_calendario ('2021-09-11',29);


-------------------------------------------------------------------------------------------------------
-- Estrutura de repetição REPEAT, WHILE e FATORIAL
-- Atividade aula Síncrona: FATORIAL 
DELIMITER $$
DROP PROCEDURE IF EXISTS pc_fatorial$$
CREATE PROCEDURE pc_fatorial(IN pn_num INT)
main:BEGIN
/*
Data: DD/MM/AAAA
Autor: 
Objetivo: Gera fatorial de um número natural n, fatorial é o produto de todos os inteiros positivos menores ou iguais a n.
utilizando a estruturas de repetição 
*/

-- VARIÁVEIS
DECLARE vn_fatorial, vn_cont INT DEFAULT 1;
DECLARE vs_result VARCHAR (300) DEFAULT '';

-- VALIDAÇÕES
IF (pn_num < 0) THEN
		SELECT 'O VALOR DEVE SER MAIOR QUE ZERO' AS ERRO;
        LEAVE main;
    END IF;

-- ESTRUTURA DE REPETIÇÃO 
REPEAT

  SET vn_fatorial = vn_fatorial * vn_cont;
  SET vs_result = CONCAT (vs_result,vn_cont,' X ');
  SET vn_cont = vn_cont + 1;
UNTIL vn_cont > pn_num
END REPEAT; 

/* 
WHILE (vn_cont <= pn_num) DO

  SET vn_fatorial = vn_fatorial * vn_cont;
  SET vs_result = CONCAT (vs_result,vn_cont,' X ');
  SET vn_cont = vn_cont + 1;
  
END WHILE;
*/

/*
loop_fatorial:LOOP 
	  SET vn_fatorial = vn_fatorial * vn_cont;
      SET vs_result = CONCAT (vs_result,vn_cont,' X ');
      SET vn_cont = vn_cont + 1;

  IF (vn_cont > pn_num) THEN
    LEAVE loop_fatorial;
  END IF;
  
END LOOP;
*/
SELECT vs_result AS SEQ, vn_fatorial AS FATORIAL;

END $$
DELIMITER ;

CALL pc_fatorial(5);
