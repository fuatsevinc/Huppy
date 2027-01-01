// Atla Dal Penguen'in bölümleri: her sıradaki dört dizilişten biri rastgele gelir. Hepsi sondan başa oynanarak kuruldu, yani hepsi çözülür; testte yeniden çözülür.
export const LEVELS = {
  kolay: [
    ['o---/-oo-/---.', '-oo-/o---/---.'],
    ['o---/-oo-/---.', '-oo-/o---/---.'],
    ['.oo-/-oo-/---.', '.-o./-oo-/----/.-o.', '.-o./ooo-/----/.--.', 'o-oo/--o-/---.'],
    ['.o-./-o-o/--o-/.-o.', '.o-./oo--/--o-/.o-.', '.---/o-oo/oo-.', 'oo--/ooo-/---.'],
    ['.--./oo--/o-oo/.--.', 'oo--/ooo-/---.', '.oo-/--o-/oo-.', '.---/ooo-/oo-.'],
    ['oo-o/o---/-oo.', 'oo--/-oo-/-oo.', '.oo-/oooo/---.', '.-o./oooo/---o/.--.'],
  ],
  orta: [
    ['.---./-ooo-/--oo-/-o---/.---.', '-oo--/oo-o-/-----/---o-', '-----/---oo/---oo/-o--o', '..o../.-o-./-oo--/.-oo./..-..'],
    ['oo.../-o-../o---./-o-oo', '.o--./-o--o/---oo/-oo--/.---.', '-o.../oo-../-oo-./-o-o-', '.---./.oo-./--oo-/oo---/.-o-.'],
    ['--oo-/-ooo-/-oo--/-o---', '.---./---oo/-o-oo/-o-o-/.o--.', 'o-o-/o---/-oo-/ooo-', '.-oo./.ooo./-o-o-/o----/.---.'],
    ['.oo-./.ooo./-o---/--oo-/.o--.', '.---./.o--./ooo--/-ooo-/.o-o.', '--oo-/-o-oo/---oo/oo---', 'o-oo/oo--/o-oo/--o-'],
    ['oo-o-/--oo-/o--o-/oo-o-', '-o.../-oo../oooo./-ooo-', '.--o./.ooo./oo---/o--o-/.oo-.', '-----/ooo-o/-oooo/-oo--'],
    ['.o-o./.o-o./o--o-/-oooo/.-o-.', '.o--./-o-o-/--ooo/-ooo-/.oo-.', 'o-.../-oo../oooo./oooo-', '.oo-./-oo-o/-oo--/-ooo-/.-o-.'],
  ],
  zor: [
    ['..--../..o-../--ooo-/oo--o-/..oo../..oo..', '---o-/-ooo-/---o-/ooo--/ooo--', '.-ooo./oo-oo-/--ooo-/.-o--.', '.-o-./oooo-/oo-o-/--o--/.oo-.'],
    ['..o-../.--oo./o--oo-/-oooo-/.oo--./..--..', '..-o../..--../-oo-o-/oo-ooo/..oo../..o-..', '..--../.o-oo./oo--oo/-oo--o/.o--o./..--..', '.-oo./-ooo-/ooo--/-o-o-/.oo-.'],
    ['..-o../..oo../--ooo-/oooo-o/..o-../..-o..', '..--../.-oo-./oo-oo-/-oo-o-/.oo-o./..o-..', '---oo/oo-oo/-o---/-o-oo/o-oo-', '--oo-/-o-o-/-ooo-/-ooo-/-oo-o'],
    ['-----/-oooo/-ooo-/--ooo/oo-oo', '..o-../..oo../oo-o-o/-oooo-/..oo../..-o..', '.oo-o./oo-ooo/o-o-oo/.-oo-.', '..--../.-oo-./--ooo-/-ooooo/.ooo-./..-o..'],
    ['..oo../..oo../oo--o-/oo-o-o/..oo../..oo..', '.---./-oooo/ooooo/-oooo/.oo-.', '.-o-./-ooo-/o-ooo/ooooo/.oo-.', '---oo/oo-oo/----o/ooooo/oo-o-'],
    ['..oo../.-oo-./-oo-o-/oooo-o/.o-oo./..o-..', '..--../.ooo-./--ooo-/-oo-oo/.oooo./..oo..', '.-oo./oooo-/ooooo/-ooo-/.-oo.', 'oooo-/oo-oo/-ooo-/ooooo/-----'],
  ],
};
