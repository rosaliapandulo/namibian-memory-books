import type { StudioTemplateData } from "../template-data";

// Made by designToTemplate from the sample book builder (src/lib/book/sample-book.ts, sample-book-more.ts, sample-book-new.ts).
// Regenerate with: WRITE_SAMPLE_TEMPLATES=1 npx vitest run src/lib/book/templates-data
export const NAMIBIA_SAMPLE_MAGAZINE: StudioTemplateData = {
 "v": 1,
 "id": "namibia-sample-magazine",
 "name": "Namibia Sample Magazine",
 "category": "Travel and Namibia",
 "palette": {
  "paper": "oklch(0.975 0.01 80)",
  "ink": "oklch(0.28 0.02 50)",
  "accent": "oklch(0.65 0.14 45)",
  "cover": "oklch(0.22 0.02 50)",
  "coverText": "oklch(0.97 0.01 85)",
  "italic": true
 },
 "front": {
  "style": "photo",
  "colour": "template",
  "textColour": "template",
  "font": "serif",
  "placement": "bottom",
  "title": "Our Namibia",
  "subtitle": "Spitzkoppe · Kolmanskop · Swakopmund",
  "date": "",
  "dedication": "A sample book with AI-generated pictures",
  "imageId": "s1",
  "crop": {
   "x": 52,
   "y": 50,
   "zoom": 1
  }
 },
 "back": {
  "style": "minimal",
  "colour": "template",
  "textColour": "template",
  "font": "serif",
  "placement": "center",
  "title": "Until next time, Namibia",
  "subtitle": "",
  "date": "",
  "dedication": "",
  "imageId": null,
  "crop": {
   "x": 50,
   "y": 50,
   "zoom": 1
  }
 },
 "binding": "hardcover",
 "sizeId": "square-20",
 "pageNumbers": {
  "position": "outside",
  "style": "plain",
  "skipFirst": true,
  "skipFullBleed": true
 },
 "pages": [
  {
   "layoutId": "title-page",
   "slots": [],
   "text": "Our Namibia",
   "textStyle": {
    "font": "serif",
    "size": "large",
    "colour": "ink",
    "align": "center"
   },
   "items": [
    {
     "kind": "decoration",
     "x": 30,
     "y": 46,
     "w": 40,
     "h": 8,
     "rotation": 0,
     "decoration": "line-flourish",
     "colour": "terracotta"
    },
    {
     "kind": "text",
     "x": 16,
     "y": 58,
     "w": 68,
     "h": 8,
     "rotation": 0,
     "text": "A SAMPLE MAGAZINE",
     "font": "sans",
     "size": 2.6,
     "colour": "ink",
     "align": "center",
     "letterSpacing": 0.28
    },
    {
     "kind": "text",
     "x": 20,
     "y": 80,
     "w": 60,
     "h": 12,
     "rotation": 0,
     "text": "The pictures in this book were made with AI, to show what a book can look like.",
     "font": "serif",
     "size": 3,
     "colour": "ink",
     "align": "center",
     "italic": true
    }
   ]
  },
  {
   "layoutId": "full",
   "slots": [
    {
     "imageSlot": "s2",
     "crop": {
      "x": 50,
      "y": 50,
      "zoom": 1
     }
    }
   ],
   "text": "",
   "items": [
    {
     "kind": "decoration",
     "x": 0,
     "y": 52,
     "w": 100,
     "h": 48,
     "rotation": 0,
     "decoration": "rect",
     "colour": "ink",
     "bleed": true,
     "fill": {
      "colour": "ink",
      "opacity": 0.72,
      "gradient": true
     }
    },
    {
     "kind": "text",
     "x": 7,
     "y": 70,
     "w": 86,
     "h": 12,
     "rotation": 0,
     "text": "Looking through the album",
     "font": "serif",
     "size": 6.6,
     "colour": "ivory",
     "align": "left",
     "italic": true,
     "lineHeight": 1.1
    },
    {
     "kind": "text",
     "x": 7,
     "y": 84,
     "w": 86,
     "h": 8,
     "rotation": 0,
     "text": "The old album, open between them, on a sand road.",
     "font": "sans",
     "size": 2.7,
     "colour": "ivory",
     "align": "left",
     "letterSpacing": 0.02
    }
   ]
  },
  {
   "layoutId": "text",
   "slots": [],
   "text": "",
   "background": "sage",
   "items": [
    {
     "kind": "text",
     "x": 12,
     "y": 13,
     "w": 76,
     "h": 6,
     "rotation": 0,
     "text": "ABOUT THIS BOOK",
     "font": "sans",
     "size": 2.4,
     "colour": "ink",
     "align": "left",
     "letterSpacing": 0.26
    },
    {
     "kind": "text",
     "x": 12,
     "y": 21,
     "w": 76,
     "h": 22,
     "rotation": 0,
     "text": "A sample you can make your own",
     "font": "serif",
     "size": 7.4,
     "colour": "ink",
     "align": "left",
     "lineHeight": 1.05,
     "weight": 500
    },
    {
     "kind": "decoration",
     "x": 12,
     "y": 45,
     "w": 16,
     "h": 6,
     "rotation": 0,
     "decoration": "line",
     "colour": "ink"
    },
    {
     "kind": "text",
     "x": 12,
     "y": 54,
     "w": 76,
     "h": 32,
     "rotation": 0,
     "text": "Every page here shows how a picture, a caption and a few words can sit together. Put your own photographs in the same places and the words become yours.",
     "font": "serif",
     "size": 3.5,
     "colour": "ink",
     "align": "left",
     "lineHeight": 1.5,
     "dropCap": true
    }
   ]
  },
  {
   "layoutId": "full-caption",
   "slots": [
    {
     "imageSlot": "s3",
     "crop": {
      "x": 40,
      "y": 45,
      "zoom": 1
     }
    }
   ],
   "text": "A calendar for her wall, with the dunes on it.",
   "textStyle": {
    "font": "serif",
    "size": "medium",
    "colour": "ink",
    "align": "center"
   },
   "photoBorder": "thin"
  },
  {
   "layoutId": "magazine",
   "slots": [
    {
     "imageSlot": "s4",
     "crop": {
      "x": 46,
      "y": 50,
      "zoom": 1
     }
    },
    {
     "imageSlot": "s5",
     "crop": {
      "x": 52,
      "y": 45,
      "zoom": 1
     }
    },
    {
     "imageSlot": "s6",
     "crop": {
      "x": 46,
      "y": 45,
      "zoom": 1.5
     }
    },
    {
     "imageSlot": "s7",
     "crop": {
      "x": 45,
      "y": 55,
      "zoom": 1.2
     }
    },
    {
     "imageSlot": "s8",
     "crop": {
      "x": 55,
      "y": 55,
      "zoom": 1.25
     }
    }
   ],
   "text": "Seven candles, a hug in a gown, a small hand, a box of prints, a map on the bonnet.",
   "textStyle": {
    "font": "serif",
    "size": "small",
    "colour": "ink",
    "align": "center"
   },
   "photoBorder": "thin"
  },
  {
   "layoutId": "one-story",
   "slots": [
    {
     "imageSlot": "s9",
     "crop": {
      "x": 46,
      "y": 62,
      "zoom": 1
     }
    }
   ],
   "text": "Two grandmothers on a bench, three children on a blanket, and the fire already going. Someone is at the grill.",
   "textStyle": {
    "font": "serif",
    "size": "medium",
    "colour": "ink",
    "align": "left"
   },
   "photoBorder": "thin",
   "textRect": {
    "x": 4,
    "y": 60,
    "w": 92,
    "h": 30,
    "align": "left"
   }
  },
  {
   "layoutId": "full",
   "slots": [
    {
     "imageSlot": "s10",
     "crop": {
      "x": 50,
      "y": 50,
      "zoom": 1
     }
    }
   ],
   "text": "",
   "items": [
    {
     "kind": "decoration",
     "x": 0,
     "y": 55,
     "w": 100,
     "h": 45,
     "rotation": 0,
     "decoration": "rect",
     "colour": "ink",
     "bleed": true,
     "fill": {
      "colour": "ink",
      "opacity": 0.72,
      "gradient": true
     }
    },
    {
     "kind": "text",
     "x": 7,
     "y": 71,
     "w": 86,
     "h": 12,
     "rotation": 0,
     "text": "Kolmanskop",
     "font": "serif",
     "size": 7,
     "colour": "ivory",
     "align": "left",
     "italic": true,
     "lineHeight": 1.1
    },
    {
     "kind": "text",
     "x": 7,
     "y": 84,
     "w": 86,
     "h": 8,
     "rotation": 0,
     "text": "Sand has moved into the room and kept the chair.",
     "font": "sans",
     "size": 2.7,
     "colour": "ivory",
     "align": "left"
    }
   ]
  },
  {
   "layoutId": "two-rows",
   "slots": [
    {
     "imageSlot": "s1",
     "crop": {
      "x": 50,
      "y": 45,
      "zoom": 1
     },
     "frame": {
      "x": 6,
      "y": 6,
      "w": 88,
      "h": 38,
      "rotation": 0,
      "layer": 0
     }
    },
    {
     "imageSlot": "s11",
     "crop": {
      "x": 50,
      "y": 48,
      "zoom": 1
     },
     "frame": {
      "x": 6,
      "y": 46,
      "w": 88,
      "h": 38,
      "rotation": 0,
      "layer": 1
     }
    }
   ],
   "text": "Spitzkoppe in the late light. Fish River Canyon at dusk.",
   "textStyle": {
    "font": "serif",
    "size": "small",
    "colour": "ink",
    "align": "center"
   },
   "photoBorder": "thin",
   "textRect": {
    "x": 6,
    "y": 86,
    "w": 88,
    "h": 8
   }
  },
  {
   "layoutId": "memory-details",
   "slots": [
    {
     "imageSlot": "s12",
     "crop": {
      "x": 55,
      "y": 50,
      "zoom": 1
     }
    }
   ],
   "text": "A walk on the jetty, with the fog down over the sea. Two of them hold hands.",
   "textStyle": {
    "font": "serif",
    "size": "medium",
    "colour": "ink",
    "align": "left"
   },
   "photoBorder": "thin",
   "textRect": {
    "x": 68,
    "y": 30,
    "w": 26,
    "h": 58,
    "align": "left"
   },
   "items": [
    {
     "kind": "text",
     "x": 70,
     "y": 10,
     "w": 25,
     "h": 8,
     "rotation": 0,
     "text": "Swakopmund",
     "font": "serif",
     "size": 4.2,
     "colour": "ink",
     "align": "left",
     "italic": true,
     "weight": 500
    },
    {
     "kind": "decoration",
     "x": 70,
     "y": 20,
     "w": 12,
     "h": 6,
     "rotation": 0,
     "decoration": "line",
     "colour": "terracotta"
    }
   ]
  },
  {
   "layoutId": "full-caption",
   "slots": [
    {
     "imageSlot": "s13",
     "crop": {
      "x": 50,
      "y": 55,
      "zoom": 1
     }
    }
   ],
   "text": "Skeleton Coast. Driftwood and bones on the sand, and the fog coming in.",
   "textStyle": {
    "font": "serif",
    "size": "medium",
    "colour": "ink",
    "align": "center"
   },
   "photoBorder": "thin"
  },
  {
   "layoutId": "text",
   "slots": [],
   "text": "",
   "background": "ink",
   "border": {
    "colour": "gold",
    "width": 0.25,
    "inset": 4
   },
   "items": [
    {
     "kind": "text",
     "x": 14,
     "y": 18,
     "w": 72,
     "h": 6,
     "rotation": 0,
     "text": "IN THIS BOOK",
     "font": "sans",
     "size": 2.4,
     "colour": "gold",
     "align": "center",
     "letterSpacing": 0.3
    },
    {
     "kind": "text",
     "x": 14,
     "y": 26,
     "w": 72,
     "h": 14,
     "rotation": 0,
     "text": "Five places",
     "font": "serif",
     "size": 8.4,
     "colour": "ivory",
     "align": "center",
     "italic": true
    },
    {
     "kind": "decoration",
     "x": 40,
     "y": 42,
     "w": 20,
     "h": 6,
     "rotation": 0,
     "decoration": "line",
     "colour": "gold"
    },
    {
     "kind": "text",
     "x": 14,
     "y": 52,
     "w": 72,
     "h": 34,
     "rotation": 0,
     "text": "Spitzkoppe\nFish River Canyon\nKolmanskop\nSkeleton Coast\nSwakopmund",
     "font": "serif",
     "size": 3.8,
     "colour": "ivory",
     "align": "center",
     "lineHeight": 1.75
    }
   ]
  },
  {
   "layoutId": "quote-photo",
   "slots": [
    {
     "imageSlot": "s14",
     "crop": {
      "x": 52,
      "y": 48,
      "zoom": 1.1
     }
    }
   ],
   "text": "Some pages are for the people we miss.",
   "textStyle": {
    "font": "script",
    "size": "large",
    "colour": "terracotta",
    "align": "center"
   },
   "photoBorder": "thin"
  },
  {
   "layoutId": "one-whitespace",
   "slots": [
    {
     "imageSlot": "s6",
     "crop": {
      "x": 46,
      "y": 45,
      "zoom": 1.5
     }
    }
   ],
   "text": "",
   "background": "rose",
   "photoBorder": "polaroid",
   "items": [
    {
     "kind": "text",
     "x": 14,
     "y": 78,
     "w": 72,
     "h": 12,
     "rotation": 0,
     "text": "Small hand, big hand. Hold on.",
     "font": "script",
     "size": 5.6,
     "colour": "ink",
     "align": "center"
    }
   ]
  },
  {
   "layoutId": "framed",
   "slots": [
    {
     "imageSlot": "s15",
     "crop": {
      "x": 56,
      "y": 50,
      "zoom": 1
     }
    }
   ],
   "text": "Walking out of the ceremony, hand in hand.",
   "textStyle": {
    "font": "serif",
    "size": "medium",
    "colour": "ink",
    "align": "center"
   },
   "photoBorder": "polaroid"
  },
  {
   "layoutId": "one-title",
   "slots": [
    {
     "imageSlot": "s8",
     "crop": {
      "x": 47,
      "y": 55,
      "zoom": 1
     }
    }
   ],
   "text": "Notes from the road",
   "textStyle": {
    "font": "serif",
    "size": "large",
    "colour": "terracotta",
    "align": "center"
   },
   "photoBorder": "thin"
  },
  {
   "layoutId": "text",
   "slots": [],
   "text": "",
   "background": "sage",
   "items": [
    {
     "kind": "text",
     "x": 12,
     "y": 16,
     "w": 76,
     "h": 6,
     "rotation": 0,
     "text": "THE MAP IS OUT",
     "font": "sans",
     "size": 2.4,
     "colour": "ink",
     "align": "left",
     "letterSpacing": 0.26
    },
    {
     "kind": "text",
     "x": 12,
     "y": 26,
     "w": 76,
     "h": 44,
     "rotation": 0,
     "text": "The map is open on the bonnet. The road ahead is gravel and empty, and nobody is in a hurry.",
     "font": "serif",
     "size": 5.4,
     "colour": "ink",
     "align": "left",
     "lineHeight": 1.4,
     "dropCap": true
    },
    {
     "kind": "decoration",
     "x": 30,
     "y": 72,
     "w": 40,
     "h": 8,
     "rotation": 0,
     "decoration": "line-flourish",
     "colour": "ink"
    }
   ]
  },
  {
   "layoutId": "full-caption",
   "slots": [
    {
     "imageSlot": "s5",
     "crop": {
      "x": 52,
      "y": 40,
      "zoom": 1
     }
    }
   ],
   "text": "A hug on graduation day.",
   "textStyle": {
    "font": "serif",
    "size": "medium",
    "colour": "ink",
    "align": "center"
   },
   "photoBorder": "thin"
  },
  {
   "layoutId": "full-caption",
   "slots": [
    {
     "imageSlot": "s4",
     "crop": {
      "x": 50,
      "y": 50,
      "zoom": 1
     }
    }
   ],
   "text": "Seven candles, and the braai still smoking.",
   "textStyle": {
    "font": "serif",
    "size": "medium",
    "colour": "ink",
    "align": "center"
   },
   "photoBorder": "thin"
  },
  {
   "layoutId": "text",
   "slots": [],
   "text": "",
   "background": "ink",
   "border": {
    "colour": "gold",
    "width": 0.25,
    "inset": 4
   },
   "items": [
    {
     "kind": "text",
     "x": 14,
     "y": 22,
     "w": 72,
     "h": 6,
     "rotation": 0,
     "text": "ABOUT THESE PICTURES",
     "font": "sans",
     "size": 2.4,
     "colour": "gold",
     "align": "center",
     "letterSpacing": 0.3
    },
    {
     "kind": "text",
     "x": 14,
     "y": 30,
     "w": 72,
     "h": 14,
     "rotation": 0,
     "text": "Made with AI",
     "font": "serif",
     "size": 8,
     "colour": "ivory",
     "align": "center",
     "italic": true
    },
    {
     "kind": "text",
     "x": 16,
     "y": 50,
     "w": 68,
     "h": 30,
     "rotation": 0,
     "text": "Every picture in this sample was generated with AI. The people and places are invented. They are not real customers and not real photographs.",
     "font": "serif",
     "size": 3.4,
     "colour": "ivory",
     "align": "center",
     "lineHeight": 1.55
    }
   ]
  },
  {
   "layoutId": "text",
   "slots": [],
   "text": "",
   "items": [
    {
     "kind": "decoration",
     "x": 30,
     "y": 34,
     "w": 40,
     "h": 8,
     "rotation": 0,
     "decoration": "line-flourish",
     "colour": "terracotta"
    },
    {
     "kind": "text",
     "x": 8,
     "y": 46,
     "w": 84,
     "h": 16,
     "rotation": 0,
     "text": "Made with Namibian Memory Books",
     "font": "serif",
     "size": 5.2,
     "colour": "ink",
     "align": "center",
     "italic": true
    },
    {
     "kind": "text",
     "x": 12,
     "y": 66,
     "w": 76,
     "h": 8,
     "rotation": 0,
     "text": "Your photos, your words.",
     "font": "sans",
     "size": 2.8,
     "colour": "ink",
     "align": "center",
     "letterSpacing": 0.2
    }
   ]
  }
 ],
 "images": [
  {
   "id": "s1",
   "src": "/samples/places/spitzkoppe.webp",
   "w": 1264,
   "h": 848,
   "credit": "AI-generated sample picture"
  },
  {
   "id": "s2",
   "src": "/samples/hero-album.webp",
   "w": 1376,
   "h": 768,
   "credit": "AI-generated sample picture"
  },
  {
   "id": "s3",
   "src": "/samples/calendars.webp",
   "w": 1264,
   "h": 848,
   "credit": "AI-generated sample picture"
  },
  {
   "id": "s4",
   "src": "/samples/birthday.webp",
   "w": 1264,
   "h": 848,
   "credit": "AI-generated sample picture"
  },
  {
   "id": "s5",
   "src": "/samples/graduation.webp",
   "w": 1264,
   "h": 848,
   "credit": "AI-generated sample picture"
  },
  {
   "id": "s6",
   "src": "/samples/baby.webp",
   "w": 1264,
   "h": 848,
   "credit": "AI-generated sample picture"
  },
  {
   "id": "s7",
   "src": "/samples/prints-and-boxes.webp",
   "w": 1264,
   "h": 848,
   "credit": "AI-generated sample picture"
  },
  {
   "id": "s8",
   "src": "/samples/travel.webp",
   "w": 1264,
   "h": 848,
   "credit": "AI-generated sample picture"
  },
  {
   "id": "s9",
   "src": "/samples/family.webp",
   "w": 1264,
   "h": 848,
   "credit": "AI-generated sample picture"
  },
  {
   "id": "s10",
   "src": "/samples/places/kolmanskop.webp",
   "w": 1264,
   "h": 848,
   "credit": "AI-generated sample picture"
  },
  {
   "id": "s11",
   "src": "/samples/places/fish-river-canyon.webp",
   "w": 1264,
   "h": 848,
   "credit": "AI-generated sample picture"
  },
  {
   "id": "s12",
   "src": "/samples/places/swakopmund.webp",
   "w": 1264,
   "h": 848,
   "credit": "AI-generated sample picture"
  },
  {
   "id": "s13",
   "src": "/samples/places/skeleton-coast.webp",
   "w": 1264,
   "h": 848,
   "credit": "AI-generated sample picture"
  },
  {
   "id": "s14",
   "src": "/samples/memorial.webp",
   "w": 1264,
   "h": 848,
   "credit": "AI-generated sample picture"
  },
  {
   "id": "s15",
   "src": "/samples/wedding.webp",
   "w": 1264,
   "h": 848,
   "credit": "AI-generated sample picture"
  }
 ]
};
