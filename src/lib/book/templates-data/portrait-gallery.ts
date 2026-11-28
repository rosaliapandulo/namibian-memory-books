import type { StudioTemplateData } from "../template-data";

// Made by designToTemplate from the sample book builder (src/lib/book/sample-book.ts, sample-book-more.ts, sample-book-new.ts).
// Regenerate with: WRITE_SAMPLE_TEMPLATES=1 npx vitest run src/lib/book/templates-data
export const PORTRAIT_GALLERY: StudioTemplateData = {
 "v": 1,
 "id": "portrait-gallery",
 "name": "Portrait gallery, dark pages",
 "category": "Friends, memorial and albums",
 "palette": {
  "paper": "oklch(0.24 0.005 60)",
  "ink": "oklch(0.95 0.005 80)",
  "accent": "oklch(0.8 0.02 80)",
  "cover": "oklch(0.2 0.005 60)",
  "coverText": "oklch(0.95 0.005 80)",
  "italic": false
 },
 "front": {
  "style": "photo",
  "colour": "template",
  "textColour": "template",
  "font": "sans",
  "placement": "bottom",
  "title": "Portraits",
  "subtitle": "A gallery of people",
  "date": "",
  "dedication": "A sample book with AI-generated pictures",
  "imageId": "s1",
  "crop": {
   "x": 55,
   "y": 50,
   "zoom": 1
  }
 },
 "back": {
  "style": "minimal",
  "colour": "template",
  "textColour": "template",
  "font": "sans",
  "placement": "center",
  "title": "The people in this book",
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
  "position": "centre",
  "style": "padded",
  "skipFirst": true,
  "skipFullBleed": true
 },
 "pages": [
  {
   "layoutId": "title-page",
   "slots": [],
   "text": "Portraits",
   "textStyle": {
    "font": "sans",
    "size": "large",
    "colour": "ivory",
    "align": "center"
   },
   "items": [
    {
     "kind": "decoration",
     "x": 46,
     "y": 46,
     "w": 8,
     "h": 6,
     "rotation": 0,
     "decoration": "line",
     "colour": "gold"
    },
    {
     "kind": "text",
     "x": 12,
     "y": 56,
     "w": 76,
     "h": 6,
     "rotation": 0,
     "text": "A GALLERY OF PEOPLE",
     "font": "sans",
     "size": 2.3,
     "colour": "gold",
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
     "size": 2.5,
     "colour": "ivory",
     "align": "center"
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
     "x": 20,
     "y": 34,
     "w": 60,
     "h": 6,
     "rotation": 0,
     "text": "I",
     "font": "sans",
     "size": 2.4,
     "colour": "gold",
     "align": "center",
     "letterSpacing": 0.4
    },
    {
     "kind": "decoration",
     "x": 46,
     "y": 41,
     "w": 8,
     "h": 6,
     "rotation": 0,
     "decoration": "line",
     "colour": "gold"
    },
    {
     "kind": "text",
     "x": 10,
     "y": 48,
     "w": 80,
     "h": 14,
     "rotation": 0,
     "text": "Together",
     "font": "sans",
     "size": 7.4,
     "colour": "ivory",
     "align": "center",
     "weight": 300,
     "letterSpacing": 0.12
    }
   ]
  },
  {
   "layoutId": "full",
   "slots": [
    {
     "imageSlot": "s2",
     "crop": {
      "x": 46,
      "y": 60,
      "zoom": 1
     }
    }
   ],
   "text": "",
   "items": [
    {
     "kind": "decoration",
     "x": 0,
     "y": 60,
     "w": 100,
     "h": 40,
     "rotation": 0,
     "decoration": "rect",
     "colour": "ink",
     "bleed": true,
     "fill": {
      "colour": "ink",
      "opacity": 0.78,
      "gradient": true
     }
    },
    {
     "kind": "text",
     "x": 7,
     "y": 82,
     "w": 86,
     "h": 6,
     "rotation": 0,
     "text": "AT HOME",
     "font": "sans",
     "size": 2.3,
     "colour": "ivory",
     "align": "left",
     "letterSpacing": 0.3
    },
    {
     "kind": "text",
     "x": 7,
     "y": 88,
     "w": 86,
     "h": 6,
     "rotation": 0,
     "text": "Two grandmothers, three children and a fire.",
     "font": "sans",
     "size": 3,
     "colour": "ivory",
     "align": "left"
    }
   ]
  },
  {
   "layoutId": "one-whitespace",
   "slots": [
    {
     "imageSlot": "s3",
     "crop": {
      "x": 60,
      "y": 50,
      "zoom": 1.3
     }
    }
   ],
   "text": "",
   "items": [
    {
     "kind": "text",
     "x": 14,
     "y": 80,
     "w": 72,
     "h": 8,
     "rotation": 0,
     "text": "The old album, open between them.",
     "font": "sans",
     "size": 2.8,
     "colour": "gold",
     "align": "center",
     "letterSpacing": 0.04
    }
   ]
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
     "y": 60,
     "w": 100,
     "h": 40,
     "rotation": 0,
     "decoration": "rect",
     "colour": "ink",
     "bleed": true,
     "fill": {
      "colour": "ink",
      "opacity": 0.78,
      "gradient": true
     }
    },
    {
     "kind": "text",
     "x": 7,
     "y": 82,
     "w": 86,
     "h": 6,
     "rotation": 0,
     "text": "ON THE ROAD",
     "font": "sans",
     "size": 2.3,
     "colour": "ivory",
     "align": "left",
     "letterSpacing": 0.3
    },
    {
     "kind": "text",
     "x": 7,
     "y": 88,
     "w": 86,
     "h": 6,
     "rotation": 0,
     "text": "A pickup, the dunes, and the album open on a sand road.",
     "font": "sans",
     "size": 3,
     "colour": "ivory",
     "align": "left"
    }
   ]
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
    "font": "sans",
    "size": "small",
    "colour": "ivory",
    "align": "center"
   }
  },
  {
   "layoutId": "text",
   "slots": [],
   "text": "",
   "items": [
    {
     "kind": "text",
     "x": 20,
     "y": 34,
     "w": 60,
     "h": 6,
     "rotation": 0,
     "text": "II",
     "font": "sans",
     "size": 2.4,
     "colour": "gold",
     "align": "center",
     "letterSpacing": 0.4
    },
    {
     "kind": "decoration",
     "x": 46,
     "y": 41,
     "w": 8,
     "h": 6,
     "rotation": 0,
     "decoration": "line",
     "colour": "gold"
    },
    {
     "kind": "text",
     "x": 10,
     "y": 48,
     "w": 80,
     "h": 14,
     "rotation": 0,
     "text": "Milestones",
     "font": "sans",
     "size": 7.4,
     "colour": "ivory",
     "align": "center",
     "weight": 300,
     "letterSpacing": 0.12
    }
   ]
  },
  {
   "layoutId": "full",
   "slots": [
    {
     "imageSlot": "s1",
     "crop": {
      "x": 55,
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
     "y": 60,
     "w": 100,
     "h": 40,
     "rotation": 0,
     "decoration": "rect",
     "colour": "ink",
     "bleed": true,
     "fill": {
      "colour": "ink",
      "opacity": 0.78,
      "gradient": true
     }
    },
    {
     "kind": "text",
     "x": 7,
     "y": 82,
     "w": 86,
     "h": 6,
     "rotation": 0,
     "text": "A WEDDING",
     "font": "sans",
     "size": 2.3,
     "colour": "gold",
     "align": "left",
     "letterSpacing": 0.3
    },
    {
     "kind": "text",
     "x": 7,
     "y": 88,
     "w": 86,
     "h": 6,
     "rotation": 0,
     "text": "Walking out of the ceremony, hand in hand.",
     "font": "sans",
     "size": 3,
     "colour": "ivory",
     "align": "left"
    }
   ]
  },
  {
   "layoutId": "one-whitespace",
   "slots": [
    {
     "imageSlot": "s5",
     "crop": {
      "x": 52,
      "y": 42,
      "zoom": 1.4
     }
    }
   ],
   "text": "",
   "items": [
    {
     "kind": "text",
     "x": 14,
     "y": 80,
     "w": 72,
     "h": 8,
     "rotation": 0,
     "text": "A hug on graduation day.",
     "font": "sans",
     "size": 2.8,
     "colour": "gold",
     "align": "center",
     "letterSpacing": 0.04
    }
   ]
  },
  {
   "layoutId": "full",
   "slots": [
    {
     "imageSlot": "s5",
     "crop": {
      "x": 55,
      "y": 40,
      "zoom": 1
     }
    }
   ],
   "text": "",
   "items": [
    {
     "kind": "decoration",
     "x": 0,
     "y": 60,
     "w": 100,
     "h": 40,
     "rotation": 0,
     "decoration": "rect",
     "colour": "ink",
     "bleed": true,
     "fill": {
      "colour": "ink",
      "opacity": 0.78,
      "gradient": true
     }
    },
    {
     "kind": "text",
     "x": 7,
     "y": 82,
     "w": 86,
     "h": 6,
     "rotation": 0,
     "text": "GRADUATION",
     "font": "sans",
     "size": 2.3,
     "colour": "ivory",
     "align": "left",
     "letterSpacing": 0.3
    },
    {
     "kind": "text",
     "x": 7,
     "y": 88,
     "w": 86,
     "h": 6,
     "rotation": 0,
     "text": "A mother and her graduate, outside the hall.",
     "font": "sans",
     "size": 3,
     "colour": "ivory",
     "align": "left"
    }
   ]
  },
  {
   "layoutId": "full-caption",
   "slots": [
    {
     "imageSlot": "s1",
     "crop": {
      "x": 55,
      "y": 50,
      "zoom": 1.6
     }
    }
   ],
   "text": "The two of them, a little closer.",
   "textStyle": {
    "font": "sans",
    "size": "small",
    "colour": "ivory",
    "align": "center"
   }
  },
  {
   "layoutId": "full",
   "slots": [
    {
     "imageSlot": "s6",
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
     "y": 60,
     "w": 100,
     "h": 40,
     "rotation": 0,
     "decoration": "rect",
     "colour": "ink",
     "bleed": true,
     "fill": {
      "colour": "ink",
      "opacity": 0.78,
      "gradient": true
     }
    },
    {
     "kind": "text",
     "x": 7,
     "y": 82,
     "w": 86,
     "h": 6,
     "rotation": 0,
     "text": "NEWBORN",
     "font": "sans",
     "size": 2.3,
     "colour": "gold",
     "align": "left",
     "letterSpacing": 0.3
    },
    {
     "kind": "text",
     "x": 7,
     "y": 88,
     "w": 86,
     "h": 6,
     "rotation": 0,
     "text": "A small hand holding on.",
     "font": "sans",
     "size": 3,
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
     "x": 10,
     "y": 38,
     "w": 80,
     "h": 14,
     "rotation": 0,
     "text": "Small hand, big hand.",
     "font": "sans",
     "size": 6.4,
     "colour": "ivory",
     "align": "center",
     "weight": 300,
     "letterSpacing": 0.04
    },
    {
     "kind": "text",
     "x": 10,
     "y": 54,
     "w": 80,
     "h": 12,
     "rotation": 0,
     "text": "Hold on.",
     "font": "script",
     "size": 6.4,
     "colour": "gold",
     "align": "center"
    }
   ]
  },
  {
   "layoutId": "two-columns",
   "slots": [
    {
     "imageSlot": "s4",
     "crop": {
      "x": 50,
      "y": 50,
      "zoom": 1.6
     }
    },
    {
     "imageSlot": "s2",
     "crop": {
      "x": 60,
      "y": 45,
      "zoom": 1.8
     }
    }
   ],
   "text": ""
  },
  {
   "layoutId": "text",
   "slots": [],
   "text": "",
   "items": [
    {
     "kind": "text",
     "x": 20,
     "y": 34,
     "w": 60,
     "h": 6,
     "rotation": 0,
     "text": "III",
     "font": "sans",
     "size": 2.4,
     "colour": "gold",
     "align": "center",
     "letterSpacing": 0.4
    },
    {
     "kind": "decoration",
     "x": 46,
     "y": 41,
     "w": 8,
     "h": 6,
     "rotation": 0,
     "decoration": "line",
     "colour": "gold"
    },
    {
     "kind": "text",
     "x": 10,
     "y": 48,
     "w": 80,
     "h": 14,
     "rotation": 0,
     "text": "Remembering",
     "font": "sans",
     "size": 7.4,
     "colour": "ivory",
     "align": "center",
     "weight": 300,
     "letterSpacing": 0.12
    }
   ]
  },
  {
   "layoutId": "full",
   "slots": [
    {
     "imageSlot": "s7",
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
     "y": 60,
     "w": 100,
     "h": 40,
     "rotation": 0,
     "decoration": "rect",
     "colour": "ink",
     "bleed": true,
     "fill": {
      "colour": "ink",
      "opacity": 0.78,
      "gradient": true
     }
    },
    {
     "kind": "text",
     "x": 7,
     "y": 82,
     "w": 86,
     "h": 6,
     "rotation": 0,
     "text": "REMEMBERING",
     "font": "sans",
     "size": 2.3,
     "colour": "ivory",
     "align": "left",
     "letterSpacing": 0.3
    },
    {
     "kind": "text",
     "x": 7,
     "y": 88,
     "w": 86,
     "h": 6,
     "rotation": 0,
     "text": "A candle, dried flowers and a framed portrait.",
     "font": "sans",
     "size": 3,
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
     "x": 14,
     "y": 36,
     "w": 72,
     "h": 28,
     "rotation": 0,
     "text": "Some pages are for the people we miss.",
     "font": "sans",
     "size": 5,
     "colour": "ivory",
     "align": "center",
     "weight": 300,
     "lineHeight": 1.35
    }
   ]
  },
  {
   "layoutId": "one-whitespace",
   "slots": [
    {
     "imageSlot": "s7",
     "crop": {
      "x": 52,
      "y": 48,
      "zoom": 1.5
     }
    }
   ],
   "text": "",
   "items": [
    {
     "kind": "text",
     "x": 14,
     "y": 80,
     "w": 72,
     "h": 8,
     "rotation": 0,
     "text": "The light from the window, late in the day.",
     "font": "sans",
     "size": 2.8,
     "colour": "gold",
     "align": "center",
     "letterSpacing": 0.04
    }
   ]
  },
  {
   "layoutId": "text",
   "slots": [],
   "text": "",
   "border": {
    "colour": "gold",
    "width": 0.25,
    "inset": 4.5
   },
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
     "colour": "gold",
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
     "colour": "ivory",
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
     "x": 46,
     "y": 40,
     "w": 8,
     "h": 6,
     "rotation": 0,
     "decoration": "line",
     "colour": "gold"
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
     "colour": "ivory",
     "align": "center",
     "weight": 300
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
     "colour": "gold",
     "align": "center",
     "letterSpacing": 0.2
    }
   ]
  }
 ],
 "images": [
  {
   "id": "s1",
   "src": "/samples/wedding.webp",
   "w": 1264,
   "h": 848,
   "credit": "AI-generated sample picture"
  },
  {
   "id": "s2",
   "src": "/samples/family.webp",
   "w": 1264,
   "h": 848,
   "credit": "AI-generated sample picture"
  },
  {
   "id": "s3",
   "src": "/samples/hero-album.webp",
   "w": 1376,
   "h": 768,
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
   "src": "/samples/memorial.webp",
   "w": 1264,
   "h": 848,
   "credit": "AI-generated sample picture"
  }
 ]
};
