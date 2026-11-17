-- LIGUAGEM DQL
-- SELECT - MOSTRANDO VALORES ALEATORIOS
SELECT "BANCO DE DADOS I" AS "DISCIPLINA", 10 AS "UNIDADE"; 

-- OPERAÇÕES MATEMÁTICAS
SELECT (2 + 2) AS "ADIÇÃO",
(2 - 2) AS "SUBTRAÇÃO",
(2 * 2) AS "MULTIPLICAÇÃO",
(4 / 2) AS "DIVISÃO";

-- ESTRUTURA BÁSICA SELECT EM TABELAS
-- CONSULTAR TODOS OS REGISTROS
SELECT * FROM alunos a;

-- PROJECÃO
SELECT 
a.nome AS "Nome",
a.profissao  AS "Ocupação",
a.nacionalidade AS "Nacionalidade"
FROM alunos a;

-- SELEÇÃO
SELECT *
FROM alunos a
WHERE a.id = 11;

-- PROJEÇÃO E SELEÇÃO
SELECT 
a.nome AS "Nome",
a.profissao  AS "Ocupação",
a.nacionalidade AS "Nacionalidade"
FROM alunos a
WHERE a.nome = 'Emerson Gabriel';

-- DISTINCT
SELECT distinct
a.profissao  AS "Ocupação"
FROM alunos a;

-- ORDENACÃO
SELECT 
a.nome AS "Nome",
a.profissao  AS "Ocupação",
a.nacionalidade AS "Nacionalidade"
FROM alunos a
ORDER BY a.nome ASC;

SELECT 
a.nome AS "Nome",
a.profissao  AS "Ocupação",
a.nacionalidade AS "Nacionalidade"
FROM alunos a
ORDER BY a.nome DESC;

SELECT 
a.nome AS "Nome",
a.profissao  AS "Ocupação",
a.nacionalidade AS "Nacionalidade"
FROM alunos a
ORDER BY a.nacionalidade, a.nome;

-- CONECTORES E OPERADORES LÓGICOS E MATEMÁTICOS
SELECT 
a.id AS "ID",
a.nome AS "Nome",
a.profissao  AS "Ocupação"
FROM alunos a
WHERE a.id > 12
AND   a.id < 15
ORDER BY a.nome;

SELECT 
a.id AS "ID",
a.nome AS "Nome",
a.profissao  AS "Ocupação"
FROM alunos a
WHERE a.id > 1
AND   a.id < 15
ORDER BY a.profissao, a.nome;

SELECT 
a.id AS "ID",
a.nome AS "Nome",
a.profissao  AS "Ocupação"
FROM alunos a
WHERE a.id > 1
OR   a.id < 15
ORDER BY a.profissao, a.nome;

SELECT 
a.id AS "ID",
a.nome AS "Nome",
a.profissao  AS "Ocupação"
FROM alunos a
WHERE a.profissao <> "Programador"
ORDER BY a.profissao, a.nome;

-- CONSULTANDO VALORES NULOS E EM BRANCO
SELECT 
a.id AS "ID",
a.nome AS "Nome",
a.profissao  AS "Ocupação"
FROM alunos a
WHERE a.profissao IS NULL
ORDER BY a.nome;

SELECT 
a.id AS "ID",
a.nome AS "Nome",
a.profissao  AS "Ocupação"
FROM alunos a
WHERE a.profissao IS NOT NULL
ORDER BY a.nome;

SELECT 
a.id AS "ID",
a.nome AS "Nome",
a.profissao  AS "Ocupação",
a.nacionalidade  AS "Nacionalidade"
FROM alunos a
WHERE a.nacionalidade = ""
ORDER BY a.nome;

-- OPERAÇÕES MATEMÁTICAS

SELECT 
c.nome, 
c.carga,
c.totaulas,
c.carga/c.totaulas as "Carga H por Aula"
from cursos c;

SELECT 
c.nome, 
c.carga,
c.carga + 2 as "Nova carga h"
from cursos c;
