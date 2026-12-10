/** Издания для полосы «О нас пишут» на главной. */

export type HomePressOutlet = {
  id: string;
  name: string;
  href: string;
};

export const HOME_PRESS_OUTLETS: HomePressOutlet[] = [
  {
    id: "marie-claire-maison",
    name: "Marie Claire Maison",
    href: "https://mcmaison.ru/interior-hotels-restaurants/plotnoe-temnoe-nemnogo-derzkoe-i-pri-etom-ochen-sobrannoe-gastrobar-na-severo-zapade-moskvy/",
  },
  {
    id: "buro-314",
    name: "BURO 314",
    href: "https://buro314.ru/interiors/kurort-v-gorode/",
  },
];
