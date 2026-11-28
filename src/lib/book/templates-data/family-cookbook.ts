import type { StudioTemplateData } from "../template-data";

// Made by designToTemplate from the sample book builder (src/lib/book/sample-book.ts, sample-book-more.ts, sample-book-new.ts).
// Regenerate with: WRITE_SAMPLE_TEMPLATES=1 npx vitest run src/lib/book/templates-data
export const FAMILY_COOKBOOK: StudioTemplateData = {
 "v": 1,
 "id": "family-cookbook",
 "name": "Family cookbook",
 "category": "Family and heritage",
 "palette": {
  "paper": "oklch(0.978 0.014 88)",
  "ink": "oklch(0.3 0.04 35)",
  "accent": "oklch(0.56 0.16 32)",
  "cover": "oklch(0.5 0.15 32)",
  "coverText": "oklch(0.97 0.012 85)",
  "italic": false
 },
 "front": {
  "colour": "template",
  "textColour": "template",
  "placement": "bottom",
  "date": "",
  "dedication": "A sample book with AI-generated pictures",
  "style": "editorial",
  "font": "serif",
  "title": "Our kitchen",
  "subtitle": "Family recipes",
  "imageId": "s1",
  "crop": {
   "x": 40,
   "y": 55,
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
  "title": "Index",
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
   "text": "Recipes from our family",
   "textStyle": {
    "font": "serif",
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
     "colour": "terracotta"
    },
    {
     "kind": "text",
     "x": 16,
     "y": 56,
     "w": 68,
     "h": 6,
     "rotation": 0,
     "text": "FAMILY RECIPES",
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
     "font": "serif",
     "size": 3,
     "colour": "ink",
     "align": "center",
     "italic": true
    }
   ]
  },
  {
   "layoutId": "full-caption",
   "slots": [
    {
     "imageSlot": "s1",
     "crop": {
      "x": 46,
      "y": 62,
      "zoom": 1
     }
    }
   ],
   "text": "A big pot on the fire.",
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
     "text": "Recipes",
     "font": "serif",
     "size": 6.6,
     "colour": "ink",
     "align": "left",
     "weight": 500,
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
     "colour": "terracotta"
    },
    {
     "kind": "text",
     "x": 12,
     "y": 48,
     "w": 56,
     "h": 40,
     "rotation": 0,
     "text": "Starters\nMains\nSides\nBaking\nSweet things",
     "font": "serif",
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
     "text": "4\n6\n9\n11\n14",
     "font": "serif",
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
   "background": "accent",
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
     "text": "Starters",
     "font": "serif",
     "size": 8.4,
     "colour": "ivory",
     "align": "center",
     "italic": true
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
     "y": 12,
     "w": 76,
     "h": 14,
     "rotation": 0,
     "text": "Tomato soup",
     "font": "serif",
     "size": 6.4,
     "colour": "ink",
     "align": "left",
     "lineHeight": 1.05,
     "weight": 500
    },
    {
     "kind": "decoration",
     "x": 12,
     "y": 28,
     "w": 16,
     "h": 6,
     "rotation": 0,
     "decoration": "line",
     "colour": "terracotta"
    },
    {
     "kind": "text",
     "x": 12,
     "y": 38,
     "w": 34,
     "h": 6,
     "rotation": 0,
     "text": "INGREDIENTS",
     "font": "sans",
     "size": 2.3,
     "colour": "ink",
     "align": "left",
     "letterSpacing": 0.28
    },
    {
     "kind": "text",
     "x": 12,
     "y": 45,
     "w": 34,
     "h": 46,
     "rotation": 0,
     "text": "2 tins of tomatoes\n1 onion, chopped\n1 cup of stock\nSalt and pepper\nA little cream",
     "font": "serif",
     "size": 3,
     "colour": "ink",
     "align": "left",
     "lineHeight": 1.6
    },
    {
     "kind": "text",
     "x": 52,
     "y": 38,
     "w": 36,
     "h": 6,
     "rotation": 0,
     "text": "METHOD",
     "font": "sans",
     "size": 2.3,
     "colour": "ink",
     "align": "left",
     "letterSpacing": 0.28
    },
    {
     "kind": "text",
     "x": 52,
     "y": 45,
     "w": 36,
     "h": 46,
     "rotation": 0,
     "text": "Soften the onion in a pot.\nAdd the tomatoes and stock.\nSimmer for twenty minutes.\nBlend until smooth.\nStir in the cream.",
     "font": "serif",
     "size": 3,
     "colour": "ink",
     "align": "left",
     "lineHeight": 1.6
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
     "text": "Mains",
     "font": "serif",
     "size": 8.4,
     "colour": "ivory",
     "align": "center",
     "italic": true
    }
   ]
  },
  {
   "layoutId": "full-caption",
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
   "text": "Dinner is ready.",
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
   "items": [
    {
     "kind": "text",
     "x": 12,
     "y": 12,
     "w": 76,
     "h": 14,
     "rotation": 0,
     "text": "Roast chicken and potatoes",
     "font": "serif",
     "size": 6.4,
     "colour": "ink",
     "align": "left",
     "lineHeight": 1.05,
     "weight": 500
    },
    {
     "kind": "decoration",
     "x": 12,
     "y": 28,
     "w": 16,
     "h": 6,
     "rotation": 0,
     "decoration": "line",
     "colour": "terracotta"
    },
    {
     "kind": "text",
     "x": 12,
     "y": 38,
     "w": 34,
     "h": 6,
     "rotation": 0,
     "text": "INGREDIENTS",
     "font": "sans",
     "size": 2.3,
     "colour": "ink",
     "align": "left",
     "letterSpacing": 0.28
    },
    {
     "kind": "text",
     "x": 12,
     "y": 45,
     "w": 34,
     "h": 46,
     "rotation": 0,
     "text": "1 whole chicken\n6 potatoes\nOlive oil\nGarlic and herbs\nSalt and pepper",
     "font": "serif",
     "size": 3,
     "colour": "ink",
     "align": "left",
     "lineHeight": 1.6
    },
    {
     "kind": "text",
     "x": 52,
     "y": 38,
     "w": 36,
     "h": 6,
     "rotation": 0,
     "text": "METHOD",
     "font": "sans",
     "size": 2.3,
     "colour": "ink",
     "align": "left",
     "letterSpacing": 0.28
    },
    {
     "kind": "text",
     "x": 52,
     "y": 45,
     "w": 36,
     "h": 46,
     "rotation": 0,
     "text": "Heat the oven.\nRub the chicken with oil and herbs.\nCut the potatoes around it.\nRoast until golden.\nRest before carving.",
     "font": "serif",
     "size": 3,
     "colour": "ink",
     "align": "left",
     "lineHeight": 1.6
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
     "text": "Sides",
     "font": "serif",
     "size": 8.4,
     "colour": "ivory",
     "align": "center",
     "italic": true
    }
   ]
  },
  {
   "layoutId": "memory-details",
   "slots": [
    {
     "imageSlot": "s3",
     "crop": {
      "x": 32,
      "y": 45,
      "zoom": 1
     }
    }
   ],
   "text": "A handful of beans, a little butter, salt.",
   "textStyle": {
    "font": "serif",
    "size": "small",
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
     "text": "Green beans",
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
   "layoutId": "text",
   "slots": [],
   "text": "",
   "background": "accent",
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
     "text": "Baking",
     "font": "serif",
     "size": 8.4,
     "colour": "ivory",
     "align": "center",
     "italic": true
    }
   ]
  },
  {
   "layoutId": "full-caption",
   "slots": [
    {
     "imageSlot": "s4",
     "crop": {
      "x": 52,
      "y": 50,
      "zoom": 1
     }
    }
   ],
   "text": "The finished dish.",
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
   "items": [
    {
     "kind": "text",
     "x": 12,
     "y": 12,
     "w": 76,
     "h": 14,
     "rotation": 0,
     "text": "Chocolate cake",
     "font": "serif",
     "size": 6.4,
     "colour": "ink",
     "align": "left",
     "lineHeight": 1.05,
     "weight": 500
    },
    {
     "kind": "decoration",
     "x": 12,
     "y": 28,
     "w": 16,
     "h": 6,
     "rotation": 0,
     "decoration": "line",
     "colour": "terracotta"
    },
    {
     "kind": "text",
     "x": 12,
     "y": 38,
     "w": 34,
     "h": 6,
     "rotation": 0,
     "text": "INGREDIENTS",
     "font": "sans",
     "size": 2.3,
     "colour": "ink",
     "align": "left",
     "letterSpacing": 0.28
    },
    {
     "kind": "text",
     "x": 12,
     "y": 45,
     "w": 34,
     "h": 46,
     "rotation": 0,
     "text": "2 cups of flour\n1 cup of sugar\n1/2 cup of cocoa\n2 eggs\n1 cup of milk",
     "font": "serif",
     "size": 3,
     "colour": "ink",
     "align": "left",
     "lineHeight": 1.6
    },
    {
     "kind": "text",
     "x": 52,
     "y": 38,
     "w": 36,
     "h": 6,
     "rotation": 0,
     "text": "METHOD",
     "font": "sans",
     "size": 2.3,
     "colour": "ink",
     "align": "left",
     "letterSpacing": 0.28
    },
    {
     "kind": "text",
     "x": 52,
     "y": 45,
     "w": 36,
     "h": 46,
     "rotation": 0,
     "text": "Mix the dry things.\nBeat in the eggs and milk.\nPour into a tin.\nBake until a knife comes out clean.\nLet it cool.",
     "font": "serif",
     "size": 3,
     "colour": "ink",
     "align": "left",
     "lineHeight": 1.6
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
     "kind": "text",
     "x": 14,
     "y": 36,
     "w": 72,
     "h": 6,
     "rotation": 0,
     "text": "FIVE",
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
     "text": "Sweet things",
     "font": "serif",
     "size": 8.4,
     "colour": "ivory",
     "align": "center",
     "italic": true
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
     "y": 12,
     "w": 76,
     "h": 14,
     "rotation": 0,
     "text": "Pancakes",
     "font": "serif",
     "size": 6.4,
     "colour": "ink",
     "align": "left",
     "lineHeight": 1.05,
     "weight": 500
    },
    {
     "kind": "decoration",
     "x": 12,
     "y": 28,
     "w": 16,
     "h": 6,
     "rotation": 0,
     "decoration": "line",
     "colour": "terracotta"
    },
    {
     "kind": "text",
     "x": 12,
     "y": 38,
     "w": 34,
     "h": 6,
     "rotation": 0,
     "text": "INGREDIENTS",
     "font": "sans",
     "size": 2.3,
     "colour": "ink",
     "align": "left",
     "letterSpacing": 0.28
    },
    {
     "kind": "text",
     "x": 12,
     "y": 45,
     "w": 34,
     "h": 46,
     "rotation": 0,
     "text": "1 cup of flour\n1 egg\n1 cup of milk\nA pinch of salt\nButter for the pan",
     "font": "serif",
     "size": 3,
     "colour": "ink",
     "align": "left",
     "lineHeight": 1.6
    },
    {
     "kind": "text",
     "x": 52,
     "y": 38,
     "w": 36,
     "h": 6,
     "rotation": 0,
     "text": "METHOD",
     "font": "sans",
     "size": 2.3,
     "colour": "ink",
     "align": "left",
     "letterSpacing": 0.28
    },
    {
     "kind": "text",
     "x": 52,
     "y": 45,
     "w": 36,
     "h": 46,
     "rotation": 0,
     "text": "Whisk everything together.\nRest the batter for ten minutes.\nHeat the pan with butter.\nPour in a thin layer.\nTurn when golden.",
     "font": "serif",
     "size": 3,
     "colour": "ink",
     "align": "left",
     "lineHeight": 1.6
    }
   ]
  },
  {
   "layoutId": "full-caption",
   "slots": [
    {
     "imageSlot": "s5",
     "crop": {
      "x": 45,
      "y": 55,
      "zoom": 1
     }
    }
   ],
   "text": "Recipe cards in a box.",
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
   "items": [
    {
     "kind": "text",
     "x": 12,
     "y": 16,
     "w": 76,
     "h": 6,
     "rotation": 0,
     "text": "NOTES",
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
     "h": 12,
     "rotation": 0,
     "text": "Changes and tips",
     "font": "serif",
     "size": 6,
     "colour": "ink",
     "align": "left",
     "weight": 500,
     "lineHeight": 1.1
    },
    {
     "kind": "decoration",
     "x": 12,
     "y": 40,
     "w": 14,
     "h": 6,
     "rotation": 0,
     "decoration": "line",
     "colour": "terracotta"
    },
    {
     "kind": "text",
     "x": 12,
     "y": 50,
     "w": 76,
     "h": 30,
     "rotation": 0,
     "text": "Less sugar, more time in the oven.",
     "font": "serif",
     "size": 4.4,
     "colour": "ink",
     "align": "left",
     "lineHeight": 1.5,
     "dropCap": true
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
      "y": 55,
      "zoom": 1.3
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
      "opacity": 0.7,
      "gradient": true
     }
    },
    {
     "kind": "text",
     "x": 7,
     "y": 74,
     "w": 86,
     "h": 12,
     "rotation": 0,
     "text": "Dinner is ready",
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
     "y": 87,
     "w": 86,
     "h": 7,
     "rotation": 0,
     "text": "Everyone, around one table.",
     "font": "sans",
     "size": 2.7,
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
     "y": 16,
     "w": 76,
     "h": 6,
     "rotation": 0,
     "text": "INDEX",
     "font": "sans",
     "size": 2.3,
     "colour": "ink",
     "align": "left",
     "letterSpacing": 0.28
    },
    {
     "kind": "text",
     "x": 12,
     "y": 26,
     "w": 60,
     "h": 56,
     "rotation": 0,
     "text": "Tomato soup\nRoast chicken and potatoes\nGreen beans\nChocolate cake\nPancakes",
     "font": "serif",
     "size": 3.8,
     "colour": "ink",
     "align": "left",
     "lineHeight": 2
    },
    {
     "kind": "text",
     "x": 72,
     "y": 26,
     "w": 16,
     "h": 56,
     "rotation": 0,
     "text": "5\n8\n10\n13\n15",
     "font": "serif",
     "size": 3.8,
     "colour": "ink",
     "align": "right",
     "lineHeight": 2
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
   "src": "/samples/family.webp",
   "w": 1264,
   "h": 848,
   "credit": "AI-generated sample picture"
  },
  {
   "id": "s2",
   "src": "/samples/older-couple.webp",
   "w": 1264,
   "h": 848,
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
   "src": "/samples/prints-and-boxes.webp",
   "w": 1264,
   "h": 848,
   "credit": "AI-generated sample picture"
  }
 ]
};
