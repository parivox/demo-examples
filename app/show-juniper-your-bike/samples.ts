/**
 * The sample photos a visitor can show Juniper: on their phone held up to the
 * webcam (/show-juniper-your-bike/photos/), or handed to the call with the
 * widget's showPicture(). Files live in public/show-juniper-your-bike/samples/.
 *
 * Keep text off the photos themselves: Juniper should judge the part from
 * what it sees, not read the answer.
 */
export type Sample = {
  id: string;
  /** Short label, shown under the thumbnail on the laptop page. */
  label: string;
  /** Alt text: what is in the picture, not the diagnosis. */
  alt: string;
  /** What a mechanic would see, shown only after the visitor reveals it. */
  answer: string;
  src: string;
  /** Photo credit and licence (all from Wikimedia Commons). */
  credit: { text: string; url: string; license: string };
};

const base = "/show-juniper-your-bike/samples";

const COMMONS = "https://commons.wikimedia.org/wiki/File:";

export const SAMPLES: Sample[] = [
  {
    id: "chain",
    label: "Chain",
    alt: "Close-up of several bike chain links side by side",
    answer: "A worn, stretched chain with rust on the rollers: a new chain, $65, and a check of the cassette.",
    src: `${base}/chain.jpg`,
    credit: {
      text: "\u201cBicycle Chain worn out different length det e\u201d by UuMUfQ, CC BY-SA 3.0, cropped",
      url: `${COMMONS}Bicycle_Chain_worn_out_different_length_det_e.png`,
      license: "https://creativecommons.org/licenses/by-sa/3.0/",
    },
  },
  {
    id: "brake-pad",
    label: "Brake pads",
    alt: "Four disc brake pads lying on a white surface",
    answer: "Pad material worn down to about 1 mm: new brake pads, $35 a wheel, and a look at the rotors.",
    src: `${base}/brake-pad.jpg`,
    credit: {
      text: "\u201cWorn metallic disc brake pads\u201d by Troy Sankey, CC BY-SA 4.0, cropped",
      url: `${COMMONS}Worn_metallic_disc_brake_pads.jpg`,
      license: "https://creativecommons.org/licenses/by-sa/4.0/",
    },
  },
  {
    id: "tire",
    label: "Tire",
    alt: "Close-up of a bike tire's tread",
    answer: "Tread worn right through to the casing threads: a new tire, $55, and don't ride it until then.",
    src: `${base}/tire.jpg`,
    credit: {
      text: "\u201cBicycle tire worn through with visible casing thread\u201d by Marek \u015alusarczyk (microstock.pl), CC BY 3.0, cropped",
      url: `${COMMONS}003_Bicycle_tire_worn_through_with_visible_casing_thread_-_mechanical_failure.jpg`,
      license: "https://creativecommons.org/licenses/by/3.0/",
    },
  },
  {
    id: "chainring",
    label: "Chainring",
    alt: "A bike crank arm and chainring on a workbench",
    answer: "A muddy, rusted chainring with worn teeth: a new chainring with a new chain, $120, or a $40 deep clean if the teeth are fine.",
    src: `${base}/chainring.jpg`,
    credit: {
      text: "\u201cRusty damaged bike parts cranks chain and chain ring\u201d by Alextredz (tredz.co.uk), CC BY-SA 4.0, cropped",
      url: `${COMMONS}Rusty_damaged_bike_parts_cranks_chain_and_chain_ring.jpg`,
      license: "https://creativecommons.org/licenses/by-sa/4.0/",
    },
  },
];
