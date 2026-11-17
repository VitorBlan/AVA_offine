import { DatabaseSync } from 'node:sqlite';

const banco = new DatabaseSync('banco.db');

banco.exec(`CREATE TABLE IF NOT EXISTS contador (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome VARCHAR(255) NOT NULL UNIQUE,
    valor INTEGER DEFAULT 0
)`);

const incrementarContador = banco.prepare(`
    INSERT INTO contador(nome, valor) 
    VALUES ( ?, 0)
    ON CONFLICT (nome)
    DO UPDATE SET valor = valor + 1
`);

const obterContador = banco.prepare(`
    SELECT * FROM contador WHERE nome = ?
`);

const args = process.argv.slice(2);
const nome = args[0];
if(!nome) {
    console.error("Deve passar um nome a ser utilizado!");
    process.exit(1);
}

incrementarContador.run(nome);
const resultado = obterContador.get(nome);
if(resultado !== undefined) {
    console.log("Contagem:", resultado["valor"]);
} else {
    console.error("Não foi possível obter a contagem");
}