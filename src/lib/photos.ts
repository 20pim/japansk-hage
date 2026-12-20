import mapleSun from '../assets/photos/maple-sun.jpg';
import bridgeCherry from '../assets/photos/bridge-cherry.jpg';
import mapleLantern from '../assets/photos/maple-lantern.jpg';
import tsukubai from '../assets/photos/tsukubai.jpg';
import koi from '../assets/photos/koi.jpg';
import mapleRock from '../assets/photos/maple-rock.jpg';
import rhodo from '../assets/photos/rhodo.jpg';
import wisteria from '../assets/photos/wisteria.jpg';
import pineBench from '../assets/photos/pine-bench.jpg';
import bridgeAutumn from '../assets/photos/bridge-autumn.jpg';
import lily from '../assets/photos/lily.jpg';
import goldfish from '../assets/photos/goldfish.jpg';
import cherrySky from '../assets/photos/cherry-sky.jpg';
import teahouse from '../assets/photos/teahouse.jpg';

export const P = { mapleSun, bridgeCherry, mapleLantern, tsukubai, koi, mapleRock, rhodo, wisteria, pineBench, bridgeAutumn, lily, goldfish, cherrySky, teahouse };

const s = (src: ImageMetadata, no: string, en: string) => ({ src, alt: { no, en } });

/** Bildene i bildestripen på forsiden, i rekkefølge. */
export const gardenSlides = [
  s(mapleSun, 'Kveldssol gjennom japansk lønn over trappesteiner', 'Evening sun through a Japanese maple above stepping stones'),
  s(bridgeCherry, 'Den buede broen under blomstrende kirsebærtre', 'The arched bridge under a flowering cherry tree'),
  s(mapleLantern, 'Rød lønn over en liten steinlykt på mose', 'Red maple above a small stone lantern on moss'),
  s(tsukubai, 'Vannbasseng med bambusrenne og steinlykt', 'Stone water basin with bamboo spout and lantern'),
  s(koi, 'Koi og vannlilje i dammen', 'Koi and a water lily in the pond'),
  s(mapleRock, 'Gul japansk lønn ved svaberg', 'Yellow Japanese maple by the rock'),
  s(rhodo, 'Rododendron i blomst', 'Rhododendron in bloom'),
  s(wisteria, 'Hvit blåregn', 'White wisteria'),
  s(pineBench, 'Benk under den gamle furua', 'A bench beneath the old pine'),
  s(bridgeAutumn, 'Broen og benken om høsten', 'The bridge and bench in autumn'),
];
