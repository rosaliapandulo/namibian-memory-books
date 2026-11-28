import type { StudioTemplateData } from "../template-data";

// Made by designToTemplate from the sample book builder (src/lib/book/sample-book.ts).
// Regenerate with: WRITE_SAMPLE_TEMPLATES=1 npx vitest run src/lib/book/templates-data
export const MAGAZINE_COAST: StudioTemplateData = {
 "v": 1,
 "id": "magazine-coast",
 "name": "Coast Magazine",
 "category": "Travel & Namibia",
 "palette": {
  "paper": "oklch(0.95 0.02 85)",
  "ink": "oklch(0.3 0.03 240)",
  "accent": "oklch(0.5 0.05 230)",
  "cover": "oklch(0.42 0.04 235)",
  "coverText": "oklch(0.95 0.02 85)",
  "italic": false
 },
 "front": {
  "style": "editorial",
  "colour": "template",
  "textColour": "template",
  "font": "sans",
  "placement": "bottom",
  "title": "The Long Road",
  "subtitle": "Five places on one road",
  "date": "",
  "dedication": "A sample book with AI-generated pictures",
  "imageId": "s1",
  "crop": {
   "x": 50,
   "y": 55,
   "zoom": 1
  }
 },
 "back": {
  "style": "minimal",
  "colour": "template",
  "textColour": "template",
  "font": "sans",
  "placement": "center",
  "title": "The road is the destination",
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
  "style": "padded",
  "skipFirst": true,
  "skipFullBleed": true
 },
 "pages": [
  {
   "layoutId": "title-page",
   "slots": [],
   "text": "The Long Road",
   "textStyle": {
    "font": "sans",
    "size": "large",
    "colour": "ink",
    "align": "center"
   },
   "items": [
    {
     "kind": "decoration",
     "x": 42,
     "y": 46,
     "w": 16,
     "h": 6,
     "rotation": 0,
     "decoration": "line",
     "colour": "ink"
    },
    {
     "kind": "text",
     "x": 12,
     "y": 56,
     "w": 76,
     "h": 6,
     "rotation": 0,
     "text": "A SAMPLE ROAD-TRIP MAGAZINE",
     "font": "sans",
     "size": 2.3,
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
     "font": "sans",
     "size": 2.6,
     "colour": "ink",
     "align": "center"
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
      "y": 55,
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
      "opacity": 0.7,
      "gradient": true
     }
    },
    {
     "kind": "text",
     "x": 7,
     "y": 66,
     "w": 40,
     "h": 6,
     "rotation": 0,
     "text": "STOP 1",
     "font": "sans",
     "size": 2.3,
     "colour": "ivory",
     "align": "left",
     "letterSpacing": 0.28
    },
    {
     "kind": "text",
     "x": 7,
     "y": 72,
     "w": 86,
     "h": 10,
     "rotation": 0,
     "text": "Fish River Canyon",
     "font": "sans",
     "size": 6,
     "colour": "ivory",
     "align": "left",
     "weight": 600,
     "lineHeight": 1.1
    },
    {
     "kind": "text",
     "x": 7,
     "y": 85,
     "w": 86,
     "h": 7,
     "rotation": 0,
     "text": "The canyon after sunset, with the river a thin line far below.",
     "font": "sans",
     "size": 2.6,
     "colour": "ivory",
     "align": "left"
    }
   ]
  },
  {
   "layoutId": "text",
   "slots": [],
   "text": "",
   "items": [
    {
     "kind": "text",
     "x": 12,
     "y": 14,
     "w": 76,
     "h": 6,
     "rotation": 0,
     "text": "IN THIS ISSUE",
     "font": "sans",
     "size": 2.3,
     "colour": "ink",
     "align": "left",
     "letterSpacing": 0.28
    },
    {
     "kind": "text",
     "x": 12,
     "y": 21,
     "w": 76,
     "h": 12,
     "rotation": 0,
     "text": "Along the road",
     "font": "sans",
     "size": 6.6,
     "colour": "ink",
     "align": "left",
     "weight": 600,
     "lineHeight": 1.05
    },
    {
     "kind": "decoration",
     "x": 12,
     "y": 36,
     "w": 14,
     "h": 6,
     "rotation": 0,
     "decoration": "line",
     "colour": "ink"
    },
    {
     "kind": "text",
     "x": 12,
     "y": 48,
     "w": 56,
     "h": 40,
     "rotation": 0,
     "text": "Fish River Canyon\nSpitzkoppe\nKolmanskop\nSwakopmund\nSkeleton Coast",
     "font": "sans",
     "size": 3.6,
     "colour": "ink",
     "align": "left",
     "lineHeight": 2.1
    },
    {
     "kind": "text",
     "x": 70,
     "y": 48,
     "w": 18,
     "h": 40,
     "rotation": 0,
     "text": "2\n4\n5\n9\n10",
     "font": "sans",
     "size": 3.6,
     "colour": "ink",
     "align": "right",
     "lineHeight": 2.1
    }
   ]
  },
  {
   "layoutId": "one-story",
   "slots": [
    {
     "imageSlot": "s3",
     "crop": {
      "x": 52,
      "y": 55,
      "zoom": 1
     }
    }
   ],
   "text": "Spitzkoppe. Granite domes and a rock arch, lit low and gold.",
   "textStyle": {
    "font": "sans",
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
   "text": "Kolmanskop. Sand across the floor and a bed frame by the window.",
   "textStyle": {
    "font": "sans",
    "size": "small",
    "colour": "ink",
    "align": "center"
   },
   "photoBorder": "thin"
  },
  {
   "layoutId": "travel-collage",
   "slots": [
    {
     "imageSlot": "s3",
     "crop": {
      "x": 50,
      "y": 60,
      "zoom": 1
     }
    },
    {
     "imageSlot": "s2",
     "crop": {
      "x": 50,
      "y": 55,
      "zoom": 1
     }
    },
    {
     "imageSlot": "s4",
     "crop": {
      "x": 50,
      "y": 70,
      "zoom": 1
     }
    },
    {
     "imageSlot": "s1",
     "crop": {
      "x": 55,
      "y": 62,
      "zoom": 1
     }
    },
    {
     "imageSlot": "s5",
     "crop": {
      "x": 50,
      "y": 62,
      "zoom": 1
     }
    }
   ],
   "text": "Five places on one road.",
   "textStyle": {
    "font": "sans",
    "size": "small",
    "colour": "ink",
    "align": "center"
   },
   "photoBorder": "thin"
  },
  {
   "layoutId": "text",
   "slots": [],
   "text": "",
   "background": "cover",
   "items": [
    {
     "kind": "text",
     "x": 12,
     "y": 14,
     "w": 76,
     "h": 6,
     "rotation": 0,
     "text": "THE ROAD",
     "font": "sans",
     "size": 2.3,
     "colour": "ivory",
     "align": "left",
     "letterSpacing": 0.28
    },
    {
     "kind": "text",
     "x": 12,
     "y": 24,
     "w": 76,
     "h": 56,
     "rotation": 0,
     "text": "The road out here is long and mostly empty. You stop when something is worth stopping for: a rock arch, a canyon, a house full of sand, a beach of bones, a pier in the fog.",
     "font": "sans",
     "size": 4.3,
     "colour": "ivory",
     "align": "left",
     "lineHeight": 1.5,
     "dropCap": true
    }
   ]
  },
  {
   "layoutId": "grid-4",
   "slots": [
    {
     "imageSlot": "s3",
     "crop": {
      "x": 50,
      "y": 55,
      "zoom": 1
     },
     "frame": {
      "x": 6,
      "y": 6,
      "w": 43,
      "h": 38,
      "rotation": 0,
      "layer": 0
     }
    },
    {
     "imageSlot": "s4",
     "crop": {
      "x": 50,
      "y": 55,
      "zoom": 1
     },
     "frame": {
      "x": 51,
      "y": 6,
      "w": 43,
      "h": 38,
      "rotation": 0,
      "layer": 1
     }
    },
    {
     "imageSlot": "s2",
     "crop": {
      "x": 50,
      "y": 50,
      "zoom": 1
     },
     "frame": {
      "x": 6,
      "y": 46,
      "w": 43,
      "h": 38,
      "rotation": 0,
      "layer": 2
     }
    },
    {
     "imageSlot": "s1",
     "crop": {
      "x": 55,
      "y": 60,
      "zoom": 1
     },
     "frame": {
      "x": 51,
      "y": 46,
      "w": 43,
      "h": 38,
      "rotation": 0,
      "layer": 3
     }
    }
   ],
   "text": "Four stops, side by side.",
   "textStyle": {
    "font": "sans",
    "size": "small",
    "colour": "ink",
    "align": "center"
   },
   "photoBorder": "thin",
   "textRect": {
    "x": 6,
    "y": 87,
    "w": 88,
    "h": 7
   }
  },
  {
   "layoutId": "full",
   "slots": [
    {
     "imageSlot": "s5",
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
      "opacity": 0.7,
      "gradient": true
     }
    },
    {
     "kind": "text",
     "x": 7,
     "y": 66,
     "w": 40,
     "h": 6,
     "rotation": 0,
     "text": "STOP 4",
     "font": "sans",
     "size": 2.3,
     "colour": "ivory",
     "align": "left",
     "letterSpacing": 0.28
    },
    {
     "kind": "text",
     "x": 7,
     "y": 72,
     "w": 86,
     "h": 10,
     "rotation": 0,
     "text": "Swakopmund",
     "font": "sans",
     "size": 6,
     "colour": "ivory",
     "align": "left",
     "weight": 600,
     "lineHeight": 1.1
    },
    {
     "kind": "text",
     "x": 7,
     "y": 85,
     "w": 86,
     "h": 7,
     "rotation": 0,
     "text": "A wooden jetty in the fog, with people walking back.",
     "font": "sans",
     "size": 2.6,
     "colour": "ivory",
     "align": "left"
    }
   ]
  },
  {
   "layoutId": "memory-details",
   "slots": [
    {
     "imageSlot": "s1",
     "crop": {
      "x": 55,
      "y": 55,
      "zoom": 1
     }
    }
   ],
   "text": "Driftwood and bones on the sand, a grey sea and low cloud.",
   "textStyle": {
    "font": "sans",
    "size": "medium",
    "colour": "ink",
    "align": "left"
   },
   "photoBorder": "thin",
   "textRect": {
    "x": 68,
    "y": 30,
    "w": 27,
    "h": 58,
    "align": "left"
   },
   "items": [
    {
     "kind": "text",
     "x": 70,
     "y": 10,
     "w": 25,
     "h": 6,
     "rotation": 0,
     "text": "STOP 5",
     "font": "sans",
     "size": 2.3,
     "colour": "ink",
     "align": "left",
     "letterSpacing": 0.28
    },
    {
     "kind": "text",
     "x": 69,
     "y": 15,
     "w": 26,
     "h": 12,
     "rotation": 0,
     "text": "Skeleton Coast",
     "font": "sans",
     "size": 3.8,
     "colour": "ink",
     "align": "left",
     "weight": 600,
     "lineHeight": 1.1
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
     "x": 12,
     "y": 30,
     "w": 14,
     "h": 6,
     "rotation": 0,
     "decoration": "line",
     "colour": "ink"
    },
    {
     "kind": "text",
     "x": 12,
     "y": 40,
     "w": 76,
     "h": 30,
     "rotation": 0,
     "text": "Stop when something is worth stopping for.",
     "font": "sans",
     "size": 7,
     "colour": "ink",
     "align": "left",
     "weight": 600,
     "lineHeight": 1.1
    }
   ]
  },
  {
   "layoutId": "magazine",
   "slots": [
    {
     "imageSlot": "s6",
     "crop": {
      "x": 50,
      "y": 55,
      "zoom": 1
     }
    },
    {
     "imageSlot": "s7",
     "crop": {
      "x": 40,
      "y": 55,
      "zoom": 1
     }
    },
    {
     "imageSlot": "s8",
     "crop": {
      "x": 45,
      "y": 55,
      "zoom": 1.2
     }
    },
    {
     "imageSlot": "s9",
     "crop": {
      "x": 40,
      "y": 45,
      "zoom": 1.2
     }
    },
    {
     "imageSlot": "s10",
     "crop": {
      "x": 45,
      "y": 60,
      "zoom": 1.2
     }
    }
   ],
   "text": "Notes from the road: a map, an album, loose prints, a calendar, a fire.",
   "textStyle": {
    "font": "sans",
    "size": "small",
    "colour": "ink",
    "align": "center"
   },
   "photoBorder": "thin"
  },
  {
   "layoutId": "quote-photo",
   "slots": [
    {
     "imageSlot": "s4",
     "crop": {
      "x": 30,
      "y": 40,
      "zoom": 1.4
     }
    }
   ],
   "text": "Sand has moved into the room and kept the chair.",
   "textStyle": {
    "font": "sans",
    "size": "large",
    "colour": "ink",
    "align": "center"
   },
   "photoBorder": "thin"
  },
  {
   "layoutId": "text",
   "slots": [],
   "text": "",
   "items": [
    {
     "kind": "text",
     "x": 12,
     "y": 16,
     "w": 76,
     "h": 6,
     "rotation": 0,
     "text": "NOTES FROM THE ROAD",
     "font": "sans",
     "size": 2.3,
     "colour": "ink",
     "align": "left",
     "letterSpacing": 0.28
    },
    {
     "kind": "text",
     "x": 12,
     "y": 28,
     "w": 76,
     "h": 56,
     "rotation": 0,
     "text": "A map on the bonnet.\nA pickup on a sand road.\nA box of prints.\nA calendar by the window.\nA fire, and someone at the grill.",
     "font": "sans",
     "size": 4.4,
     "colour": "ink",
     "align": "left",
     "lineHeight": 1.9
    }
   ]
  },
  {
   "layoutId": "one-title",
   "slots": [
    {
     "imageSlot": "s1",
     "crop": {
      "x": 50,
      "y": 60,
      "zoom": 1
     }
    }
   ],
   "text": "Where the road meets the sea",
   "textStyle": {
    "font": "sans",
    "size": "large",
    "colour": "ink",
    "align": "center"
   },
   "photoBorder": "thin"
  },
  {
   "layoutId": "full",
   "slots": [
    {
     "imageSlot": "s3",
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
      "opacity": 0.7,
      "gradient": true
     }
    },
    {
     "kind": "text",
     "x": 7,
     "y": 72,
     "w": 86,
     "h": 10,
     "rotation": 0,
     "text": "Spitzkoppe",
     "font": "sans",
     "size": 6,
     "colour": "ivory",
     "align": "left",
     "weight": 600,
     "lineHeight": 1.1
    },
    {
     "kind": "text",
     "x": 7,
     "y": 85,
     "w": 86,
     "h": 7,
     "rotation": 0,
     "text": "Low light on the rocks.",
     "font": "sans",
     "size": 2.6,
     "colour": "ivory",
     "align": "left"
    }
   ]
  },
  {
   "layoutId": "full-caption",
   "slots": [
    {
     "imageSlot": "s6",
     "crop": {
      "x": 52,
      "y": 55,
      "zoom": 1
     }
    }
   ],
   "text": "Stopping to read the map.",
   "textStyle": {
    "font": "sans",
    "size": "small",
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
    "colour": "ivory",
    "width": 0.25,
    "inset": 4.5
   },
   "items": [
    {
     "kind": "text",
     "x": 14,
     "y": 20,
     "w": 72,
     "h": 6,
     "rotation": 0,
     "text": "FIVE PLACES",
     "font": "sans",
     "size": 2.3,
     "colour": "ivory",
     "align": "center",
     "letterSpacing": 0.28
    },
    {
     "kind": "text",
     "x": 14,
     "y": 32,
     "w": 72,
     "h": 46,
     "rotation": 0,
     "text": "Fish River Canyon\nSpitzkoppe\nKolmanskop\nSwakopmund\nSkeleton Coast",
     "font": "sans",
     "size": 4.4,
     "colour": "ivory",
     "align": "center",
     "lineHeight": 1.9
    }
   ]
  },
  {
   "layoutId": "text",
   "slots": [],
   "text": "",
   "items": [
    {
     "kind": "text",
     "x": 14,
     "y": 24,
     "w": 72,
     "h": 6,
     "rotation": 0,
     "text": "ABOUT THESE PICTURES",
     "font": "sans",
     "size": 2.3,
     "colour": "ink",
     "align": "center",
     "letterSpacing": 0.28
    },
    {
     "kind": "text",
     "x": 16,
     "y": 36,
     "w": 68,
     "h": 40,
     "rotation": 0,
     "text": "Every picture in this sample was generated with AI. The people and places are invented. They are not real customers and not real photographs.",
     "font": "sans",
     "size": 3.4,
     "colour": "ink",
     "align": "center",
     "lineHeight": 1.6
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
     "x": 42,
     "y": 40,
     "w": 16,
     "h": 6,
     "rotation": 0,
     "decoration": "line",
     "colour": "ink"
    },
    {
     "kind": "text",
     "x": 8,
     "y": 50,
     "w": 84,
     "h": 10,
     "rotation": 0,
     "text": "Made with Namibian Memory Books",
     "font": "sans",
     "size": 4.4,
     "colour": "ink",
     "align": "center",
     "weight": 600
    },
    {
     "kind": "text",
     "x": 12,
     "y": 64,
     "w": 76,
     "h": 7,
     "rotation": 0,
     "text": "Your photos, your words.",
     "font": "sans",
     "size": 2.6,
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
   "src": "/samples/places/skeleton-coast.webp",
   "w": 1264,
   "h": 848,
   "credit": "AI-generated sample picture"
  },
  {
   "id": "s2",
   "src": "/samples/places/fish-river-canyon.webp",
   "w": 1264,
   "h": 848,
   "credit": "AI-generated sample picture"
  },
  {
   "id": "s3",
   "src": "/samples/places/spitzkoppe.webp",
   "w": 1264,
   "h": 848,
   "credit": "AI-generated sample picture"
  },
  {
   "id": "s4",
   "src": "/samples/places/kolmanskop.webp",
   "w": 1264,
   "h": 848,
   "credit": "AI-generated sample picture"
  },
  {
   "id": "s5",
   "src": "/samples/places/swakopmund.webp",
   "w": 1264,
   "h": 848,
   "credit": "AI-generated sample picture"
  },
  {
   "id": "s6",
   "src": "/samples/travel.webp",
   "w": 1264,
   "h": 848,
   "credit": "AI-generated sample picture"
  },
  {
   "id": "s7",
   "src": "/samples/hero-album.webp",
   "w": 1376,
   "h": 768,
   "credit": "AI-generated sample picture"
  },
  {
   "id": "s8",
   "src": "/samples/prints-and-boxes.webp",
   "w": 1264,
   "h": 848,
   "credit": "AI-generated sample picture"
  },
  {
   "id": "s9",
   "src": "/samples/calendars.webp",
   "w": 1264,
   "h": 848,
   "credit": "AI-generated sample picture"
  },
  {
   "id": "s10",
   "src": "/samples/family.webp",
   "w": 1264,
   "h": 848,
   "credit": "AI-generated sample picture"
  }
 ]
};
