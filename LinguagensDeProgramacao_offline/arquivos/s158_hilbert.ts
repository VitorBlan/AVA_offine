const profundidade: number = Number(process.argv[2]);

if (!Number.isInteger(profundidade) || profundidade < 1) {
  console.error("use : npx tsx hilbert.ts (profundidade)");
  process.exit(1);
}

enum Dir {
  direita = 0,
  cima = 1,
  esquerda = 2,
  baixo = 3,
}

interface Ponto2D {
  x: number;
  y: number;
}

enum Sentido {
  horario = -1,
  antiHorario = 1,
}

function rotacionar(direcao: Dir, sentido: Sentido): Dir {
  return ((direcao + sentido + 4) % 4) as Dir;
}

const DESLOCAMENTO: Record<Dir, Ponto2D> = {
  [Dir.direita]: { x: 1, y: 0 },
  [Dir.cima]: { x: 0, y: 1 },
  [Dir.esquerda]: { x: -1, y: 0 },
  [Dir.baixo]: { x: 0, y: -1 },
};

type Callback = (pos: Ponto2D, dir: Dir) => void;

function hilbert(profundidade: number, callback: Callback): void {
  const posicao: Ponto2D = { x: 0, y: 0 };
  let direcao: Dir = Dir.direita;

  const esquerda = (): void => {
    direcao = rotacionar(direcao, Sentido.antiHorario);
  };
  const direita = (): void => {
    direcao = rotacionar(direcao, Sentido.horario);
  };

  const iterFrente = (): void => {
    callback({ ...posicao }, direcao);
    const deslocamento = DESLOCAMENTO[direcao];
    posicao.x += deslocamento.x;
    posicao.y += deslocamento.y;
  };

  const iterA = (p: number): void => {
    if (p <= 0) return;
    esquerda();
    iterB(p - 1);
    iterFrente();
    direita();
    iterA(p - 1);
    iterFrente();
    iterA(p - 1);
    direita();
    iterFrente();
    iterB(p - 1);
    esquerda();
  };

  const iterB = (p: number): void => {
    if (p <= 0) return;
    direita();
    iterA(p - 1);
    iterFrente();
    esquerda();
    iterB(p - 1);
    iterFrente();
    iterB(p - 1);
    esquerda();
    iterFrente();
    iterA(p - 1);
    direita();
  };

  iterA(profundidade);
  iterFrente();
}

const lado = (d: Dir): number => 1 << d;
const oposta = (d: Dir): Dir => ((d + 2) % 4) as Dir;

const SIMBOLOS: Record<number, string> = {
  [lado(Dir.direita) | lado(Dir.esquerda)]: "─",
  [lado(Dir.cima) | lado(Dir.baixo)]: "│",
  [lado(Dir.direita) | lado(Dir.cima)]: "└",
  [lado(Dir.direita) | lado(Dir.baixo)]: "┌",
  [lado(Dir.cima) | lado(Dir.esquerda)]: "┘",
  [lado(Dir.esquerda) | lado(Dir.baixo)]: "┐",
};

function desenhar(profundidade: number): void {
  const tamanho = 2 ** profundidade;
  const grade: string[][] = Array.from({ length: tamanho }, () =>
    new Array<string>(2 * (tamanho + 1)).fill(" "),
  );

  let anterior: Dir = Dir.direita;

  hilbert(profundidade, (pos, dir) => {
    const lados = lado(oposta(anterior)) | lado(dir);
    const simbolo = SIMBOLOS[lados];
    if (!simbolo) {
      throw new Error(`Combinação de lados inválida: ${lados}`);
    }

    const linha = tamanho - 1 - pos.y;
    const coluna = 2 * pos.x;

    const linhaGrade = grade[linha];
    if (!linhaGrade) {
      throw new Error(`Linha fora dos limites: ${linha}`);
    }

    linhaGrade[coluna] = simbolo;
    if (lados & lado(Dir.direita)) linhaGrade[coluna + 1] = "─";

    anterior = dir;
  });

  for (const linha of grade) console.log(linha.join("").trimEnd());
}

desenhar(profundidade);
