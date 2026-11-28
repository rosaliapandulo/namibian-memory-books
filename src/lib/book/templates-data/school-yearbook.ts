import type { StudioTemplateData } from "../template-data";

// Made by designToTemplate from the sample book builder (src/lib/book/sample-book.ts, sample-book-more.ts, sample-book-new.ts).
// Regenerate with: WRITE_SAMPLE_TEMPLATES=1 npx vitest run src/lib/book/templates-data
export const SCHOOL_YEARBOOK: StudioTemplateData = {
 "v": 1,
 "id": "school-yearbook",
 "name": "School or club yearbook",
 "category": "School and graduation",
 "palette": {
  "paper": "oklch(0.97 0.01 200)",
  "ink": "oklch(0.25 0.04 220)",
  "accent": "oklch(0.55 0.1 200)",
  "cover": "oklch(0.45 0.09 205)",
  "coverText": "oklch(0.97 0.01 200)",
  "italic": false
 },
 "front": {
  "colour": "template",
  "textColour": "template",
  "placement": "bottom",
  "date": "",
  "dedication": "A sample book with AI-generated pictures",
  "style": "photo",
  "font": "sans",
  "title": "Our yearbook",
  "subtitle": "The year in photos",
  "imageId": "s1",
  "crop": {
   "x": 50,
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
  "font": "sans",
  "title": "See you next year",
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
  "position": "centre",
  "style": "padded",
  "skipFirst": true,
  "skipFullBleed": true
 },
 "pages": [
  {
   "layoutId": "title-page",
   "slots": [],
   "text": "Our yearbook",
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
     "x": 16,
     "y": 56,
     "w": 68,
     "h": 6,
     "rotation": 0,
     "text": "THE YEAR IN PHOTOS",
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
      "x": 52,
      "y": 42,
      "zoom": 1
     }
    }
   ],
   "text": "",
   "items": [
    {
     "kind": "decoration",
     "x": 0,
     "y": 58,
     "w": 100,
     "h": 42,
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
     "y": 78,
     "w": 70,
     "h": 6,
     "rotation": 0,
     "text": "THE END OF THE YEAR",
     "font": "sans",
     "size": 2.3,
     "colour": "ivory",
     "align": "left",
     "letterSpacing": 0.28
    },
    {
     "kind": "text",
     "x": 7,
     "y": 84,
     "w": 86,
     "h": 9,
     "rotation": 0,
     "text": "Together",
     "font": "sans",
     "size": 5,
     "colour": "ivory",
     "align": "left",
     "weight": 600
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
     "text": "IN THIS BOOK",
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
     "text": "The year",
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
     "text": "The team\nThe year\nClass photos\nNotes from friends",
     "font": "sans",
     "size": 3.8,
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
     "text": "4\n7\n11\n15",
     "font": "sans",
     "size": 3.8,
     "colour": "ink",
     "align": "right",
     "lineHeight": 2.1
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
     "kind": "text",
     "x": 14,
     "y": 36,
     "w": 72,
     "h": 6,
     "rotation": 0,
     "text": "ONE",
     "font": "sans",
     "size": 2.3,
     "colour": "ivory",
     "align": "center",
     "letterSpacing": 0.28
    },
    {
     "kind": "decoration",
     "x": 44,
     "y": 43,
     "w": 12,
     "h": 6,
     "rotation": 0,
     "decoration": "line",
     "colour": "ivory"
    },
    {
     "kind": "text",
     "x": 8,
     "y": 50,
     "w": 84,
     "h": 16,
     "rotation": 0,
     "text": "The team",
     "font": "sans",
     "size": 7.6,
     "colour": "ivory",
     "align": "center",
     "weight": 300,
     "letterSpacing": 0.06
    }
   ]
  },
  {
   "layoutId": "yearbook",
   "slots": [
    {
     "imageSlot": "s1",
     "crop": {
      "x": 31,
      "y": 52,
      "zoom": 2.8
     }
    },
    {
     "imageSlot": "s1",
     "crop": {
      "x": 40,
      "y": 52,
      "zoom": 2.8
     }
    },
    {
     "imageSlot": "s1",
     "crop": {
      "x": 51,
      "y": 50,
      "zoom": 2.8
     }
    },
    {
     "imageSlot": "s1",
     "crop": {
      "x": 62,
      "y": 52,
      "zoom": 2.8
     }
    },
    {
     "imageSlot": "s1",
     "crop": {
      "x": 76,
      "y": 52,
      "zoom": 2.8
     }
    },
    {
     "imageSlot": "s2",
     "crop": {
      "x": 40,
      "y": 40,
      "zoom": 2.4
     }
    },
    {
     "imageSlot": "s3",
     "crop": {
      "x": 13,
      "y": 42,
      "zoom": 2.6
     }
    },
    {
     "imageSlot": "s3",
     "crop": {
      "x": 28,
      "y": 40,
      "zoom": 2.6
     }
    },
    {
     "imageSlot": "s3",
     "crop": {
      "x": 52,
      "y": 40,
      "zoom": 2.6
     }
    },
    {
     "imageSlot": "s3",
     "crop": {
      "x": 74,
      "y": 40,
      "zoom": 2.6
     }
    },
    {
     "imageSlot": "s3",
     "crop": {
      "x": 88,
      "y": 44,
      "zoom": 2.6
     }
    },
    {
     "imageSlot": "s2",
     "crop": {
      "x": 63,
      "y": 42,
      "zoom": 2.4
     }
    }
   ],
   "text": "The whole team.",
   "textStyle": {
    "font": "sans",
    "size": "small",
    "colour": "ink",
    "align": "center"
   },
   "photoBorder": "thin"
  },
  {
   "layoutId": "four-caption",
   "slots": [
    {
     "imageSlot": "s3",
     "crop": {
      "x": 13,
      "y": 42,
      "zoom": 2.6
     }
    },
    {
     "imageSlot": "s3",
     "crop": {
      "x": 28,
      "y": 40,
      "zoom": 2.6
     }
    },
    {
     "imageSlot": "s3",
     "crop": {
      "x": 52,
      "y": 40,
      "zoom": 2.6
     }
    },
    {
     "imageSlot": "s3",
     "crop": {
      "x": 74,
      "y": 40,
      "zoom": 2.6
     }
    }
   ],
   "text": "Practice after school.",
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
     "x": 14,
     "y": 36,
     "w": 72,
     "h": 6,
     "rotation": 0,
     "text": "TWO",
     "font": "sans",
     "size": 2.3,
     "colour": "ivory",
     "align": "center",
     "letterSpacing": 0.28
    },
    {
     "kind": "decoration",
     "x": 44,
     "y": 43,
     "w": 12,
     "h": 6,
     "rotation": 0,
     "decoration": "line",
     "colour": "ivory"
    },
    {
     "kind": "text",
     "x": 8,
     "y": 50,
     "w": 84,
     "h": 16,
     "rotation": 0,
     "text": "The year",
     "font": "sans",
     "size": 7.6,
     "colour": "ivory",
     "align": "center",
     "weight": 300,
     "letterSpacing": 0.06
    }
   ]
  },
  {
   "layoutId": "family-collage",
   "slots": [
    {
     "imageSlot": "s1",
     "crop": {
      "x": 50,
      "y": 55,
      "zoom": 1
     }
    },
    {
     "imageSlot": "s1",
     "crop": {
      "x": 51,
      "y": 50,
      "zoom": 2.8
     }
    },
    {
     "imageSlot": "s1",
     "crop": {
      "x": 62,
      "y": 52,
      "zoom": 2.8
     }
    },
    {
     "imageSlot": "s1",
     "crop": {
      "x": 76,
      "y": 52,
      "zoom": 2.8
     }
    },
    {
     "imageSlot": "s2",
     "crop": {
      "x": 40,
      "y": 40,
      "zoom": 2.4
     }
    }
   ],
   "text": "First day back.",
   "textStyle": {
    "font": "sans",
    "size": "small",
    "colour": "ink",
    "align": "center"
   },
   "photoBorder": "thin"
  },
  {
   "layoutId": "full-caption",
   "slots": [
    {
     "imageSlot": "s1",
     "crop": {
      "x": 50,
      "y": 50,
      "zoom": 1
     }
    }
   ],
   "text": "The end of the year.",
   "textStyle": {
    "font": "sans",
    "size": "small",
    "colour": "ink",
    "align": "center"
   },
   "photoBorder": "thin"
  },
  {
   "layoutId": "six-grid",
   "slots": [
    {
     "imageSlot": "s1",
     "crop": {
      "x": 62,
      "y": 52,
      "zoom": 2.8
     }
    },
    {
     "imageSlot": "s1",
     "crop": {
      "x": 76,
      "y": 52,
      "zoom": 2.8
     }
    },
    {
     "imageSlot": "s2",
     "crop": {
      "x": 40,
      "y": 40,
      "zoom": 2.4
     }
    },
    {
     "imageSlot": "s3",
     "crop": {
      "x": 13,
      "y": 42,
      "zoom": 2.6
     }
    },
    {
     "imageSlot": "s3",
     "crop": {
      "x": 28,
      "y": 40,
      "zoom": 2.6
     }
    },
    {
     "imageSlot": "s3",
     "crop": {
      "x": 52,
      "y": 40,
      "zoom": 2.6
     }
    }
   ],
   "text": "",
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
     "x": 14,
     "y": 36,
     "w": 72,
     "h": 6,
     "rotation": 0,
     "text": "THREE",
     "font": "sans",
     "size": 2.3,
     "colour": "ivory",
     "align": "center",
     "letterSpacing": 0.28
    },
    {
     "kind": "decoration",
     "x": 44,
     "y": 43,
     "w": 12,
     "h": 6,
     "rotation": 0,
     "decoration": "line",
     "colour": "ivory"
    },
    {
     "kind": "text",
     "x": 8,
     "y": 50,
     "w": 84,
     "h": 16,
     "rotation": 0,
     "text": "Class photos",
     "font": "sans",
     "size": 7.6,
     "colour": "ivory",
     "align": "center",
     "weight": 300,
     "letterSpacing": 0.06
    }
   ]
  },
  {
   "layoutId": "yearbook",
   "slots": [
    {
     "imageSlot": "s2",
     "crop": {
      "x": 40,
      "y": 40,
      "zoom": 2.4
     }
    },
    {
     "imageSlot": "s3",
     "crop": {
      "x": 13,
      "y": 42,
      "zoom": 2.6
     }
    },
    {
     "imageSlot": "s3",
     "crop": {
      "x": 28,
      "y": 40,
      "zoom": 2.6
     }
    },
    {
     "imageSlot": "s3",
     "crop": {
      "x": 52,
      "y": 40,
      "zoom": 2.6
     }
    },
    {
     "imageSlot": "s3",
     "crop": {
      "x": 74,
      "y": 40,
      "zoom": 2.6
     }
    },
    {
     "imageSlot": "s3",
     "crop": {
      "x": 88,
      "y": 44,
      "zoom": 2.6
     }
    },
    {
     "imageSlot": "s2",
     "crop": {
      "x": 63,
      "y": 42,
      "zoom": 2.4
     }
    },
    {
     "imageSlot": "s1",
     "crop": {
      "x": 31,
      "y": 52,
      "zoom": 2.8
     }
    },
    {
     "imageSlot": "s1",
     "crop": {
      "x": 40,
      "y": 52,
      "zoom": 2.8
     }
    },
    {
     "imageSlot": "s1",
     "crop": {
      "x": 51,
      "y": 50,
      "zoom": 2.8
     }
    },
    {
     "imageSlot": "s1",
     "crop": {
      "x": 62,
      "y": 52,
      "zoom": 2.8
     }
    },
    {
     "imageSlot": "s1",
     "crop": {
      "x": 76,
      "y": 52,
      "zoom": 2.8
     }
    }
   ],
   "text": "Our class.",
   "textStyle": {
    "font": "sans",
    "size": "small",
    "colour": "ink",
    "align": "center"
   },
   "photoBorder": "thin"
  },
  {
   "layoutId": "nine-grid",
   "slots": [
    {
     "imageSlot": "s1",
     "crop": {
      "x": 40,
      "y": 52,
      "zoom": 2.8
     }
    },
    {
     "imageSlot": "s1",
     "crop": {
      "x": 51,
      "y": 50,
      "zoom": 2.8
     }
    },
    {
     "imageSlot": "s1",
     "crop": {
      "x": 62,
      "y": 52,
      "zoom": 2.8
     }
    },
    {
     "imageSlot": "s1",
     "crop": {
      "x": 76,
      "y": 52,
      "zoom": 2.8
     }
    },
    {
     "imageSlot": "s2",
     "crop": {
      "x": 40,
      "y": 40,
      "zoom": 2.4
     }
    },
    {
     "imageSlot": "s3",
     "crop": {
      "x": 13,
      "y": 42,
      "zoom": 2.6
     }
    },
    {
     "imageSlot": "s3",
     "crop": {
      "x": 28,
      "y": 40,
      "zoom": 2.6
     }
    },
    {
     "imageSlot": "s3",
     "crop": {
      "x": 52,
      "y": 40,
      "zoom": 2.6
     }
    },
    {
     "imageSlot": "s3",
     "crop": {
      "x": 74,
      "y": 40,
      "zoom": 2.6
     }
    }
   ],
   "text": "",
   "photoBorder": "thin"
  },
  {
   "layoutId": "three-caption",
   "slots": [
    {
     "imageSlot": "s3",
     "crop": {
      "x": 28,
      "y": 40,
      "zoom": 2.6
     }
    },
    {
     "imageSlot": "s3",
     "crop": {
      "x": 52,
      "y": 40,
      "zoom": 2.6
     }
    },
    {
     "imageSlot": "s3",
     "crop": {
      "x": 74,
      "y": 40,
      "zoom": 2.6
     }
    }
   ],
   "text": "A good match.",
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
     "x": 14,
     "y": 36,
     "w": 72,
     "h": 6,
     "rotation": 0,
     "text": "FOUR",
     "font": "sans",
     "size": 2.3,
     "colour": "ivory",
     "align": "center",
     "letterSpacing": 0.28
    },
    {
     "kind": "decoration",
     "x": 44,
     "y": 43,
     "w": 12,
     "h": 6,
     "rotation": 0,
     "decoration": "line",
     "colour": "ivory"
    },
    {
     "kind": "text",
     "x": 8,
     "y": 50,
     "w": 84,
     "h": 16,
     "rotation": 0,
     "text": "Notes from friends",
     "font": "sans",
     "size": 7.6,
     "colour": "ivory",
     "align": "center",
     "weight": 300,
     "letterSpacing": 0.06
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
     "y": 16,
     "w": 76,
     "h": 6,
     "rotation": 0,
     "text": "A NOTE",
     "font": "sans",
     "size": 2.3,
     "colour": "ink",
     "align": "left",
     "letterSpacing": 0.28
    },
    {
     "kind": "text",
     "x": 12,
     "y": 24,
     "w": 76,
     "h": 22,
     "rotation": 0,
     "text": "Have a great summer.",
     "font": "sans",
     "size": 6.4,
     "colour": "ink",
     "align": "left",
     "weight": 600,
     "lineHeight": 1.1
    },
    {
     "kind": "decoration",
     "x": 12,
     "y": 50,
     "w": 76,
     "h": 6,
     "rotation": 0,
     "decoration": "line",
     "colour": "ink"
    },
    {
     "kind": "decoration",
     "x": 12,
     "y": 62,
     "w": 76,
     "h": 6,
     "rotation": 0,
     "decoration": "line",
     "colour": "ink"
    },
    {
     "kind": "decoration",
     "x": 12,
     "y": 74,
     "w": 76,
     "h": 6,
     "rotation": 0,
     "decoration": "line",
     "colour": "ink"
    }
   ]
  },
  {
   "layoutId": "full-caption",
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
   "text": "A good day.",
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
   "items": [
    {
     "kind": "text",
     "x": 12,
     "y": 36,
     "w": 76,
     "h": 28,
     "rotation": 0,
     "text": "See you next year.",
     "font": "sans",
     "size": 7,
     "colour": "ink",
     "align": "center",
     "weight": 300,
     "lineHeight": 1.2
    }
   ]
  },
  {
   "layoutId": "full",
   "slots": [
    {
     "imageSlot": "s1",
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
      "opacity": 0.7,
      "gradient": true
     }
    },
    {
     "kind": "text",
     "x": 7,
     "y": 84,
     "w": 86,
     "h": 9,
     "rotation": 0,
     "text": "The year in photos",
     "font": "sans",
     "size": 4.4,
     "colour": "ivory",
     "align": "left",
     "weight": 600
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
     "font": "sans",
     "size": 5.2,
     "colour": "ink",
     "align": "center",
     "italic": false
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
   "src": "/samples/graduation-cap-toss.webp",
   "w": 1264,
   "h": 848,
   "credit": "AI-generated sample picture"
  },
  {
   "id": "s2",
   "src": "/samples/graduation.webp",
   "w": 1264,
   "h": 848,
   "credit": "AI-generated sample picture"
  },
  {
   "id": "s3",
   "src": "/samples/adult-birthday-friends.webp",
   "w": 1264,
   "h": 848,
   "credit": "AI-generated sample picture"
  }
 ]
};
