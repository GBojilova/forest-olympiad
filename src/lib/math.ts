export type Grade = 1 | 2 | 3 | 4;
export type Problem = { text: string; answer: number };
export type Topic = { id: string; title: string; make: () => Problem };

const r = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
const pick = <T,>(xs: T[]): T => xs[Math.floor(Math.random() * xs.length)] as T;

function addSub(max: number, carry: boolean | null): Problem {
  for (;;) {
    const plus = Math.random() < 0.5;
    const a = r(1, max - 1), b = r(1, max - 1);
    const digits = String(max).length - 1;
    const hasCarry = (x: number, y: number, add: boolean) => {
      for (let d = 0, p = 1; d < digits; d++, p *= 10) {
        const dx = Math.floor(x / p) % 10, dy = Math.floor(y / p) % 10;
        if (add ? dx + dy >= 10 : dx < dy) return true;
      }
      return false;
    };
    if (plus) {
      if (a + b > max) continue;
      if (carry !== null && hasCarry(a, b, true) !== carry) continue;
      return { text: `${a} + ${b} = ?`, answer: a + b };
    }
    const [x, y] = a >= b ? [a, b] : [b, a];
    if (carry !== null && hasCarry(x, y, false) !== carry) continue;
    return { text: `${x} − ${y} = ?`, answer: x - y };
  }
}

function missing(max: number): Problem {
  const a = r(0, max), b = r(0, max - a);
  return Math.random() < 0.5
    ? { text: `${a} + ? = ${a + b}`, answer: b }
    : { text: `? − ${b} = ${a}`, answer: a + b };
}

function mul(tables: number[], maxB = 10): Problem {
  const a = pick(tables), b = r(1, maxB);
  return Math.random() < 0.5 ? { text: `${a} × ${b} = ?`, answer: a * b } : { text: `${b} × ${a} = ?`, answer: a * b };
}
function div(tables: number[]): Problem {
  const a = pick(tables), b = r(1, 10);
  return { text: `${a * b} : ${a} = ?`, answer: b };
}

export const TOPICS: Record<Grade, Topic[]> = {
  1: [
    { id: "1a", title: "Събиране и изваждане до 10", make: () => addSub(10, null) },
    { id: "1b", title: "Липсващо число до 10", make: () => missing(10) },
    { id: "1c", title: "Събиране и изваждане до 20 без преминаване", make: () => addSub(20, false) },
    { id: "1d", title: "Събиране и изваждане до 20 с преминаване", make: () => addSub(20, true) },
  ],
  2: [
    { id: "2a", title: "До 100 без преминаване", make: () => addSub(100, false) },
    { id: "2b", title: "До 100 с преминаване", make: () => addSub(100, true) },
    { id: "2c", title: "Умножение с 2, 3, 4 и 5", make: () => mul([2, 3, 4, 5]) },
    { id: "2d", title: "Деление на 2, 3, 4 и 5", make: () => div([2, 3, 4, 5]) },
  ],
  3: [
    { id: "3a", title: "До 1000 без преминаване", make: () => addSub(1000, false) },
    { id: "3b", title: "До 1000 с преминаване", make: () => addSub(1000, true) },
    { id: "3c", title: "Таблица за умножение", make: () => mul([2, 3, 4, 5, 6, 7, 8, 9]) },
    { id: "3d", title: "Таблично деление", make: () => div([2, 3, 4, 5, 6, 7, 8, 9]) },
  ],
  4: [
    { id: "4a", title: "Събиране и изваждане до 10 000", make: () => addSub(10000, null) },
    { id: "4b", title: "Двуцифрено по едноцифрено", make: () => mul([2, 3, 4, 5, 6, 7, 8, 9], 99) },
    {
      id: "4c", title: "Деление с двуцифрен резултат",
      make: () => { const a = r(2, 9), b = r(11, 99); return { text: `${a * b} : ${a} = ?`, answer: b }; },
    },
    {
      id: "4d", title: "Ред на действията",
      make: () => {
        const a = r(2, 50), b = r(2, 9), c = r(2, 9);
        return Math.random() < 0.5 ? { text: `${a} + ${b} × ${c} = ?`, answer: a + b * c } : { text: `(${a} + ${b}) × ${c} = ?`, answer: (a + b) * c };
      },
    },
  ],
};
