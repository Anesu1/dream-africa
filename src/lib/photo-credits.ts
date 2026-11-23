// Wikimedia Commons photos served from /public/images/commons. Each file was resized
// (and in some cases cropped) for the web; the originals are on the linked Commons pages.
// Keep this list in sync whenever a Commons photo is added to or removed from the site.
export type PhotoCredit = {
  src: string;
  subject: string;
  usedOn: string;
  title: string;
  source: string;
  author: string;
  licence: string;
  licenceUrl?: string;
  changes?: string;
};

export const PHOTO_CREDITS: PhotoCredit[] = [
  {
    src: "/images/commons/zambezi-sunset-zimbabwe.jpg",
    subject: "Sunset over the Zambezi River, Zimbabwe",
    usedOn: "Safaris page gallery",
    title: "Sunset over Zambezi River, Zimbabwe",
    source: "https://commons.wikimedia.org/wiki/File:Sunset_over_Zambezi_River,_Zimbabwe.jpg",
    author: "Christoph Strässler",
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0/",
    changes: "resized",
  },
  {
    src: "/images/commons/hwange-elephant-herd.jpg",
    subject: "Elephant herd, Hwange National Park",
    usedOn: "Safaris page gallery",
    title: "Herd of elephants in the Hwange national park. Zimbabwe.",
    source: "https://commons.wikimedia.org/wiki/File:Herd_of_elephants_in_the_Hwange_national_park._Zimbabwe._-_panoramio.jpg",
    author: "Jürgen Kehrberger",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
    changes: "resized",
  },
  {
    src: "/images/commons/hwange-elephant-zebra-waterhole.jpg",
    subject: "Elephant and zebra at a waterhole, Hwange National Park",
    usedOn: "Safaris page gallery",
    title: "Elephant and Zebra in Hwange",
    source: "https://commons.wikimedia.org/wiki/File:Elephant_and_Zebra_in_Hwange.jpg",
    author: "Faypearse",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    changes: "resized",
  },
  {
    src: "/images/commons/zambezi-sunset-cruise.jpg",
    subject: "Sunset cruise on the Zambezi above Victoria Falls",
    usedOn: "Home page (Start Planning section)",
    title: "Sunset cruise, Victoria Falls (20260518-P1075600)",
    source: "https://commons.wikimedia.org/wiki/File:Sunset_cruise,_Victoria_Falls_(20260518-P1075600).jpg",
    author: "Matti Blume",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    changes: "resized",
  },
  {
    src: "/images/commons/og-victoria-falls.jpg",
    subject: "Victoria Falls, Zimbabwe",
    usedOn: "Link previews when the site is shared",
    title: "Victoria Falls, Zimbabwe 01",
    source: "https://commons.wikimedia.org/wiki/File:Victoria_Falls,_Zimbabwe_01.jpg",
    author: "Bernard Gagnon",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    changes: "cropped and resized",
  },
  {
    src: "/images/commons/zambezi-gorge-below-victoria-falls.jpg",
    subject: "The Zambezi in the gorge below Victoria Falls",
    usedOn: "Victoria Falls Jet Boat page",
    title: "Victoria Falls - VicFalls3460",
    source: "https://commons.wikimedia.org/wiki/File:Victoria_Falls_-_VicFalls3460.jpg",
    author: "lumoplank",
    licence: "CC0 1.0 (public domain dedication)",
    licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    changes: "cropped and resized",
  },
];
