public class JogoDaVelha {

    static char[] linhas = {
        'X', 'O', 'X',
        'O', 'X', 'O',
        '.', '.', 'X'
    };

    public static void main(String[] args) {
        exibir();
        System.out.println("Situação: " + situacao());
    }

    public static char casa(int linha, int coluna) {
        return linhas[linha * 3 + coluna];
    }

    public static char vencedor() {
        for (int i = 0; i < 3; i++) {
            char c1 = casa(i, 0);
            char c2 = casa(i, 1);
            char c3 = casa(i, 2);
            if (c1 != '.' && c1 == c2 && c2 == c3) {
                return c1;
            }
        }

        for (int j = 0; j < 3; j++) {
            char c1 = casa(0, j);
            char c2 = casa(1, j);
            char c3 = casa(2, j);
            if (c1 != '.' && c1 == c2 && c2 == c3) {
                return c1;
            }
        }

        if (casa(0, 0) != '.' && casa(0, 0) == casa(1, 1) && casa(1, 1) == casa(2, 2)) {
            return casa(0, 0);
        }

        if (casa(0, 2) != '.' && casa(0, 2) == casa(1, 1) && casa(1, 1) == casa(2, 0)) {
            return casa(0, 2);
        }

        return '.';
    }

    public static boolean estaCheio() {
        for (int i = 0; i < linhas.length; i++) {
            if (linhas[i] == '.') {
                return false;
            }
        }
        return true;
    }

    public static String situacao() {
        char v = vencedor();
        if (v == 'X') {
            return "X venceu";
        } else if (v == 'O') {
            return "O venceu";
        } else {
            return "Empate";
        }
    }

    public static void exibir() {
        for (int i = 0; i < 3; i++) {
            System.out.println(casa(i, 0) + " | " + casa(i, 1) + " | " + casa(i, 2));
        }
    }
}