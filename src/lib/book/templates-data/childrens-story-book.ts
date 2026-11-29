import type { StudioTemplateData } from "../template-data";

// Made by designToTemplate from the sample book builder (src/lib/book/sample-book.ts, sample-book-more.ts, sample-book-new.ts).
// Regenerate with: WRITE_SAMPLE_TEMPLATES=1 npx vitest run src/lib/book/templates-data
export const CHILDRENS_STORY_BOOK: StudioTemplateData = {
 "v": 1,
 "id": "childrens-story-book",
 "name": "Children's story book",
 "category": "Babies and children",
 "palette": {
  "paper": "oklch(0.985 0.014 95)",
  "ink": "oklch(0.3 0.05 250)",
  "accent": "oklch(0.68 0.13 55)",
  "cover": "oklch(0.7 0.1 235)",
  "coverText": "oklch(0.99 0.005 95)",
  "italic": false
 },
 "front": {
  "colour": "template",
  "textColour": "template",
  "placement": "bottom",
  "date": "",
  "dedication": "A sample book with AI-generated pictures",
  "style": "photo",
  "font": "serif",
  "title": "Our story",
  "subtitle": "A story for you",
  "imageId": "s1",
  "crop": {
   "x": 42,
   "y": 50,
   "zoom": 1
  }
 },
 "back": {
  "colour": "template",
  "textColour": "template",
  "placement": "center",
  "date": "",
  "dedication": "",
  "style": "minimal",
  "font": "serif",
  "title": "The end",
  "subtitle": "",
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
   "text": "Our story",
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
     "h": 6,
     "rotation": 0,
     "text": "A STORY FOR YOU",
     "font": "sans",
     "size": 3.6,
     "colour": "ink",
     "align": "center",
     "letterSpacing": 0.28
    },
    {
     "kind": "text",
     "x": 12,
     "y": 78,
     "w": 76,
     "h": 14,
     "rotation": 0,
     "text": "The pictures in this book were made with AI, to show what a book can look like.",
     "font": "serif",
     "size": 3.6,
     "colour": "ink",
     "align": "center",
     "italic": true
    }
   ]
  },
  {
   "layoutId": "text",
   "slots": [],
   "text": "",
   "background": "ink",
   "items": [
    {
     "kind": "text",
     "x": 14,
     "y": 30,
     "w": 72,
     "h": 6,
     "rotation": 0,
     "text": "THIS BOOK IS FOR",
     "font": "sans",
     "size": 3.6,
     "colour": "gold",
     "align": "center",
     "letterSpacing": 0.28
    },
    {
     "kind": "text",
     "x": 14,
     "y": 40,
     "w": 72,
     "h": 20,
     "rotation": 0,
     "text": "You",
     "font": "serif",
     "size": 12,
     "colour": "ivory",
     "align": "center",
     "italic": true
    },
    {
     "kind": "decoration",
     "x": 42,
     "y": 66,
     "w": 16,
     "h": 6,
     "rotation": 0,
     "decoration": "line",
     "colour": "gold"
    }
   ]
  },
  {
   "layoutId": "full",
   "slots": [
    {
     "imageSlot": "s1",
     "crop": {
      "x": 40,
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
      "opacity": 0.66,
      "gradient": true
     }
    },
    {
     "kind": "text",
     "x": 7,
     "y": 74,
     "w": 86,
     "h": 14,
     "rotation": 0,
     "text": "Once upon a morning",
     "font": "serif",
     "size": 7,
     "colour": "ivory",
     "align": "left",
     "italic": true,
     "lineHeight": 1.1
    }
   ]
  },
  {
   "layoutId": "text",
   "slots": [],
   "text": "",
   "background": "cover",
   "items": [
    {
     "kind": "decoration",
     "x": 38,
     "y": 8,
     "w": 24,
     "h": 14,
     "rotation": 0,
     "decoration": "line-sunburst",
     "colour": "ivory"
    },
    {
     "kind": "text",
     "x": 12,
     "y": 26,
     "w": 76,
     "h": 58,
     "rotation": 0,
     "text": "The sun came in through the window, and someone small was ready to go.",
     "font": "serif",
     "size": 6,
     "colour": "ivory",
     "align": "center",
     "lineHeight": 1.4,
     "valign": "middle"
    }
   ]
  },
  {
   "layoutId": "full",
   "slots": [
    {
     "imageSlot": "s1",
     "crop": {
      "x": 30,
      "y": 60,
      "zoom": 1.5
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
      "opacity": 0.66,
      "gradient": true
     }
    },
    {
     "kind": "text",
     "x": 7,
     "y": 74,
     "w": 86,
     "h": 14,
     "rotation": 0,
     "text": "Off we went",
     "font": "serif",
     "size": 7,
     "colour": "ivory",
     "align": "left",
     "italic": true,
     "lineHeight": 1.1
    }
   ]
  },
  {
   "layoutId": "text",
   "slots": [],
   "text": "",
   "background": "accent",
   "items": [
    {
     "kind": "decoration",
     "x": 38,
     "y": 8,
     "w": 24,
     "h": 14,
     "rotation": 0,
     "decoration": "line-sunburst",
     "colour": "ivory"
    },
    {
     "kind": "text",
     "x": 12,
     "y": 26,
     "w": 76,
     "h": 58,
     "rotation": 0,
     "text": "One step, then two. The floor was warm, and everyone was watching.",
     "font": "serif",
     "size": 6,
     "colour": "ivory",
     "align": "center",
     "lineHeight": 1.4,
     "valign": "middle"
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
     "y": 55,
     "w": 100,
     "h": 45,
     "rotation": 0,
     "decoration": "rect",
     "colour": "ink",
     "bleed": true,
     "fill": {
      "colour": "ink",
      "opacity": 0.66,
      "gradient": true
     }
    },
    {
     "kind": "text",
     "x": 7,
     "y": 74,
     "w": 86,
     "h": 14,
     "rotation": 0,
     "text": "Something was waiting",
     "font": "serif",
     "size": 7,
     "colour": "ivory",
     "align": "left",
     "italic": true,
     "lineHeight": 1.1
    }
   ]
  },
  {
   "layoutId": "text",
   "slots": [],
   "text": "",
   "background": "cover",
   "items": [
    {
     "kind": "decoration",
     "x": 38,
     "y": 8,
     "w": 24,
     "h": 14,
     "rotation": 0,
     "decoration": "line-sunburst",
     "colour": "ivory"
    },
    {
     "kind": "text",
     "x": 12,
     "y": 26,
     "w": 76,
     "h": 58,
     "rotation": 0,
     "text": "Past the last house there was a long sand road, and at the end of it, a great red hill.",
     "font": "serif",
     "size": 6,
     "colour": "ivory",
     "align": "center",
     "lineHeight": 1.4,
     "valign": "middle"
    }
   ]
  },
  {
   "layoutId": "full",
   "slots": [
    {
     "imageSlot": "s3",
     "crop": {
      "x": 46,
      "y": 62,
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
      "opacity": 0.66,
      "gradient": true
     }
    },
    {
     "kind": "text",
     "x": 7,
     "y": 74,
     "w": 86,
     "h": 14,
     "rotation": 0,
     "text": "Time for a snack",
     "font": "serif",
     "size": 7,
     "colour": "ivory",
     "align": "left",
     "italic": true,
     "lineHeight": 1.1
    }
   ]
  },
  {
   "layoutId": "text",
   "slots": [],
   "text": "",
   "background": "accent",
   "items": [
    {
     "kind": "decoration",
     "x": 38,
     "y": 8,
     "w": 24,
     "h": 14,
     "rotation": 0,
     "decoration": "line-sunburst",
     "colour": "ivory"
    },
    {
     "kind": "text",
     "x": 12,
     "y": 26,
     "w": 76,
     "h": 58,
     "rotation": 0,
     "text": "Everyone sat down by the fire. There was plenty for all, and the best seat was saved.",
     "font": "serif",
     "size": 6,
     "colour": "ivory",
     "align": "center",
     "lineHeight": 1.4,
     "valign": "middle"
    }
   ]
  },
  {
   "layoutId": "full",
   "slots": [
    {
     "imageSlot": "s4",
     "crop": {
      "x": 46,
      "y": 45,
      "zoom": 1.5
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
      "opacity": 0.66,
      "gradient": true
     }
    },
    {
     "kind": "text",
     "x": 7,
     "y": 74,
     "w": 86,
     "h": 14,
     "rotation": 0,
     "text": "A new friend",
     "font": "serif",
     "size": 7,
     "colour": "ivory",
     "align": "left",
     "italic": true,
     "lineHeight": 1.1
    }
   ]
  },
  {
   "layoutId": "text",
   "slots": [],
   "text": "",
   "background": "cover",
   "items": [
    {
     "kind": "decoration",
     "x": 38,
     "y": 8,
     "w": 24,
     "h": 14,
     "rotation": 0,
     "decoration": "line-sunburst",
     "colour": "ivory"
    },
    {
     "kind": "text",
     "x": 12,
     "y": 26,
     "w": 76,
     "h": 58,
     "rotation": 0,
     "text": "A small hand held on tight. That was how it began.",
     "font": "serif",
     "size": 6,
     "colour": "ivory",
     "align": "center",
     "lineHeight": 1.4,
     "valign": "middle"
    }
   ]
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
     "y": 55,
     "w": 100,
     "h": 45,
     "rotation": 0,
     "decoration": "rect",
     "colour": "ink",
     "bleed": true,
     "fill": {
      "colour": "ink",
      "opacity": 0.66,
      "gradient": true
     }
    },
    {
     "kind": "text",
     "x": 7,
     "y": 74,
     "w": 86,
     "h": 14,
     "rotation": 0,
     "text": "A big day",
     "font": "serif",
     "size": 7,
     "colour": "ivory",
     "align": "left",
     "italic": true,
     "lineHeight": 1.1
    }
   ]
  },
  {
   "layoutId": "text",
   "slots": [],
   "text": "",
   "background": "accent",
   "items": [
    {
     "kind": "decoration",
     "x": 38,
     "y": 8,
     "w": 24,
     "h": 14,
     "rotation": 0,
     "decoration": "line-sunburst",
     "colour": "ivory"
    },
    {
     "kind": "text",
     "x": 12,
     "y": 26,
     "w": 76,
     "h": 58,
     "rotation": 0,
     "text": "There was a cake, and candles, and everyone sang at once.",
     "font": "serif",
     "size": 6,
     "colour": "ivory",
     "align": "center",
     "lineHeight": 1.4,
     "valign": "middle"
    }
   ]
  },
  {
   "layoutId": "full",
   "slots": [
    {
     "imageSlot": "s1",
     "crop": {
      "x": 62,
      "y": 55,
      "zoom": 1.8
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
      "opacity": 0.66,
      "gradient": true
     }
    },
    {
     "kind": "text",
     "x": 7,
     "y": 74,
     "w": 86,
     "h": 14,
     "rotation": 0,
     "text": "Home again",
     "font": "serif",
     "size": 7,
     "colour": "ivory",
     "align": "left",
     "italic": true,
     "lineHeight": 1.1
    }
   ]
  },
  {
   "layoutId": "text",
   "slots": [],
   "text": "",
   "background": "cover",
   "items": [
    {
     "kind": "decoration",
     "x": 38,
     "y": 8,
     "w": 24,
     "h": 14,
     "rotation": 0,
     "decoration": "line-sunburst",
     "colour": "ivory"
    },
    {
     "kind": "text",
     "x": 12,
     "y": 26,
     "w": 76,
     "h": 58,
     "rotation": 0,
     "text": "The day was done. The house was quiet, and everyone was close.",
     "font": "serif",
     "size": 6,
     "colour": "ivory",
     "align": "center",
     "lineHeight": 1.4,
     "valign": "middle"
    }
   ]
  },
  {
   "layoutId": "full",
   "slots": [
    {
     "imageSlot": "s4",
     "crop": {
      "x": 46,
      "y": 45,
      "zoom": 2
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
      "opacity": 0.66,
      "gradient": true
     }
    },
    {
     "kind": "text",
     "x": 7,
     "y": 74,
     "w": 86,
     "h": 14,
     "rotation": 0,
     "text": "Goodnight",
     "font": "serif",
     "size": 7,
     "colour": "ivory",
     "align": "left",
     "italic": true,
     "lineHeight": 1.1
    }
   ]
  },
  {
   "layoutId": "text",
   "slots": [],
   "text": "",
   "background": "accent",
   "items": [
    {
     "kind": "decoration",
     "x": 38,
     "y": 8,
     "w": 24,
     "h": 14,
     "rotation": 0,
     "decoration": "line-sunburst",
     "colour": "ivory"
    },
    {
     "kind": "text",
     "x": 12,
     "y": 26,
     "w": 76,
     "h": 58,
     "rotation": 0,
     "text": "Close your eyes. We will be here in the morning.",
     "font": "serif",
     "size": 6,
     "colour": "ivory",
     "align": "center",
     "lineHeight": 1.4,
     "valign": "middle"
    }
   ]
  },
  {
   "layoutId": "text",
   "slots": [],
   "text": "",
   "background": "ink",
   "items": [
    {
     "kind": "text",
     "x": 14,
     "y": 36,
     "w": 72,
     "h": 24,
     "rotation": 0,
     "text": "The end",
     "font": "serif",
     "size": 11,
     "colour": "ivory",
     "align": "center",
     "italic": true
    },
    {
     "kind": "decoration",
     "x": 42,
     "y": 64,
     "w": 16,
     "h": 6,
     "rotation": 0,
     "decoration": "line",
     "colour": "gold"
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
     "colour": "ink"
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
     "size": 3.6,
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
   "src": "/samples/toddler-first-steps.webp",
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
   "src": "/samples/family.webp",
   "w": 1264,
   "h": 848,
   "credit": "AI-generated sample picture"
  },
  {
   "id": "s4",
   "src": "/samples/baby.webp",
   "w": 1264,
   "h": 848,
   "credit": "AI-generated sample picture"
  },
  {
   "id": "s5",
   "src": "/samples/birthday.webp",
   "w": 1264,
   "h": 848,
   "credit": "AI-generated sample picture"
  }
 ]
};
