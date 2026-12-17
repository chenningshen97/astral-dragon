// Each pier has a different tide. Accuracy, not a random roll, sets the catch.
export const fish = ["珊瑚鲷", "月光鳐", "铃铛河豚", "翡翠鲈", "琥珀龙鱼"];
export const hues = ["#ff977f", "#92d7ff", "#ffe38b", "#70e4b4", "#ffc659"];
export const pier = ["浅滩", "长堤", "深湾"];
export const motion = (spot, t) =>
  (Math.sin(t * (2.05 + 0.24 * spot) - Math.PI / 2) + 1) * 50;
export function catchFish(s, spot, position) {
  const d = Math.abs(50 - position);
  if (d > 18) return null;
  const i = d <= 4 ? 4 : d <= 10 ? spot + 1 : spot;
  const first = !s.fish[i];
  s.fish[i]++;
  s.meals++;
  const gold = [14, 21, 28, 34, 55][i];
  if (i === 4) s.ore++;
  return { i, gold, first, xp: first ? 35 : 9 };
}
export const fullNet = (s) => s.fish.every((n) => n > 0);
