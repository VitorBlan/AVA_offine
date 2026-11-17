enum Dir {
    direita,
    esquerda,
    acima,
    abaixo
}

enum Sentido {
    horario,
    anti
}

interface Ponto2D {
    x: number,
    y: number
}

const rotacionar = (dir: Dir, sentido: Sentido): Dir => {
    if(sentido == Sentido.horario) {
        switch(dir) {
            case Dir.acima: return Dir.direita;
            case Dir.direita: return Dir.abaixo;
            case Dir.abaixo: return Dir.esquerda;
            case Dir.esquerda: return Dir.acima;
        }
    } else {
        switch(dir) {
            case Dir.acima: return Dir.esquerda;
            case Dir.esquerda: return Dir.abaixo;
            case Dir.abaixo: return Dir.direita;
            case Dir.direita: return Dir.acima;
        }
    }
};

const caractereHilbert = (antes: Dir, depois: Dir): string => {
    if(antes == depois) {
        if(antes == Dir.acima || antes == Dir.abaixo) 
            return "│";
        else
            return "─";
    } else {
        if((antes == Dir.acima && depois == Dir.direita)
            || (depois == Dir.abaixo && antes == Dir.esquerda)
        ) {
            return "┌";
        }
        if((antes == Dir.direita && depois == Dir.abaixo)
            || (depois == Dir.esquerda && antes == Dir.acima)
        ) {
            return "┐";
        }
        if((antes == Dir.abaixo && depois == Dir.direita)
            || (depois == Dir.acima && antes == Dir.esquerda)
        ) {
            return "└";
        }
        if((antes == Dir.direita && depois == Dir.acima)
            || (depois == Dir.esquerda && antes == Dir.abaixo)
        ) {
            return "┘";
        }
        // never
        return "?";
    }
}

let args = process.argv.slice(2);
let profundidade = parseInt(args[0]);
let posicao: Ponto2D = {x: 0, y: 0};
let dir = Dir.direita;
let dirUltima = Dir.direita;

let largura = Math.pow(2, profundidade + 1);
let matriz: string[][] = Array.from({length: largura}, () => new Array(largura).fill("."));

function printar() {
    for(let y = matriz.length - 1; y >= 0; y--) {
        let linha = "";
        for(let x = 0; x < matriz.length; x++) {
            let c = matriz[x][y];
            linha += c;
            if(c == "└" || c == "┌" || c == "─") {
                linha += "─";
            } else {
                linha += " ";
            }
        }
        console.log(linha.substring(0,largura*2 - 1));
    }
}

// + é anti-horairo
/** A → +BF−AFA−FB+ */
function iterA(profundidade: number): void {
    if(profundidade < 0) return;

    dir = rotacionar(dir, Sentido.anti);    // +
    iterB(profundidade - 1);                // B
    iterFrente();                           // F
    dir = rotacionar(dir, Sentido.horario); // -
    iterA(profundidade - 1);                // A
    iterFrente();                           // F
    iterA(profundidade - 1);                // A
    dir = rotacionar(dir, Sentido.horario); // -
    iterFrente();                           // F
    iterB(profundidade - 1);                // B
    dir = rotacionar(dir, Sentido.anti);    // +
}

/** B → −AF+BFB+FA− */
function iterB(profundidade: number): void {
    if(profundidade < 0) return;

    dir = rotacionar(dir, Sentido.horario); // -
    iterA(profundidade - 1);                // A
    iterFrente();                           // F
    dir = rotacionar(dir, Sentido.anti);    // +
    iterB(profundidade - 1);                // B
    iterFrente();                           // F
    iterB(profundidade - 1);                // B
    dir = rotacionar(dir, Sentido.anti);    // +
    iterFrente();                           // F
    iterA(profundidade - 1);                // A
    dir = rotacionar(dir, Sentido.horario); // -
}

function iterFrente(): void {
    matriz[posicao.x][posicao.y] = caractereHilbert(dirUltima, dir);
    switch(dir) {
        case Dir.acima: posicao.y += 1; break;
        case Dir.esquerda: posicao.x -= 1; break;
        case Dir.abaixo: posicao.y -= 1; break;
        case Dir.direita: posicao.x += 1; break;
    }

    dirUltima = dir;
}

iterA(profundidade);
iterFrente();

printar();