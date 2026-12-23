// 11 x 11 pictures, built out of cubes. # is paper, o is the spot colour.
const art = (s: string) => s.trim().split('\n')
export const ICONS = {
  bell: art(`
.....#.....
....###....
...#ooo#...
..#ooooo#..
..#ooooo#..
..#ooooo#..
..#ooooo#..
.#ooooooo#.
###########
....ooo....
.....o.....`),
  phone: art(`
.##........
.oo##......
.ooo#......
.oo#.......
.oo#.......
..oo#......
..ooo#..##.
...ooo##oo#
....oooooo#
.....ooooo.
.......oo..`),
  wave: art(`
.....o.....
.....o.....
...o.o.o...
...o.o.o...
.#.o.o.o.#.
.#.o.o.o.#.
.#.o.o.o.#.
...o.o.o...
...o.o.o...
.....o.....
.....o.....`),
  db: art(`
..#######..
.#ooooooo#.
.#########.
.#.......#.
.#ooooooo#.
.#########.
.#.......#.
.#ooooooo#.
.#########.
.#.......#.
..#######..`),
  shield: art(`
###########
#ooooooooo#
#ooooooo#o#
#oooooo##o#
#o#ooo##oo#
#o##o##ooo#
#oo###oooo#
.#oo#oooo#.
..#ooooo#..
...##o##...
.....#.....`),
  chart: art(`
#..........
#.......oo.
#.......oo.
#.......oo.
#....oo.oo.
#....oo.oo.
#....oo.oo.
#.oo.oo.oo.
#.oo.oo.oo.
#.oo.oo.oo.
###########`),
  chat: art(`
.#########.
#ooooooooo#
#o#######o#
#ooooooooo#
#o#####ooo#
#ooooooooo#
.#########.
..##.......
..#........
...........
...........`),
  eye: art(`
...........
...#####...
.##ooooo##.
#ooo###ooo#
#oo#####oo#
#oo#####oo#
#ooo###ooo#
.##ooooo##.
...#####...
...........
...........`),
  chip: art(`
..#.#.#.#..
.#########.
##ooooooo##
.#o#####o#.
##o#ooo#o##
.#o#ooo#o#.
##o#ooo#o##
.#o#####o#.
##ooooooo##
.#########.
..#.#.#.#..`),
  tag: art(`
.....######
....#ooooo#
...#ooo##o#
..#oooo##o#
.#oooooooo#
#oooooooo#.
#ooooooo#..
.#ooooo#...
..#ooo#....
...#o#.....
....#......`),
  doc: art(`
.#######...
.#ooooo##..
.#ooooo###.
.#oooooooo.
.#o#####o#.
.#ooooooo#.
.#o#####o#.
.#ooooooo#.
.#o####oo#.
.#ooooooo#.
.#########.`),
  mail: art(`
...........
###########
##ooooooo##
#o#ooooo#o#
#oo#ooo#oo#
#ooo#o#ooo#
#oooo#oooo#
#ooooooooo#
###########
...........
...........`),
  graph: art(`
.oo.....oo.
.oo#...#oo.
....#.#....
.....#.....
....ooo....
....ooo###.
....ooo..oo
...#.....oo
..#........
.oo........
.oo........`),
  check: art(`
...........
.........oo
........ooo
.......ooo.
oo....ooo..
ooo..ooo...
.oooooo....
..oooo.....
...oo......
...........
###########`),
  robot: art(`
.....#.....
.....#.....
.#########.
.#ooooooo#.
##o##o##o##
##o##o##o##
.#ooooooo#.
.#o#####o#.
.#########.
...#...#...
..##...##..`),
  globe: art(`
...#####...
..#oo#oo#..
.#oo#o#oo#.
#oo#ooo#oo#
#oo#ooo#oo#
###########
#oo#ooo#oo#
#oo#ooo#oo#
.#oo#o#oo#.
..#oo#oo#..
...#####...`),
}
export type Icon = keyof typeof ICONS
