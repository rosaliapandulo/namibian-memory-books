# Namibian Memory Books

> **Current status, priorities and decisions:** see [PROJECT.md](PROJECT.md). The text below is the original brief.

Build a modern, mobile-first personalised photo-book website inspired by the functionality of Photobubble.co.uk, but with an original brand identity and design.

Target market: Namibia.

Business model: Customers create personalised photo books online, pay for their orders and receive professionally printed books delivered to them. Printing will initially be outsourced to a local printing partner.

Website requirements

Create a beautiful homepage with sample photo books, product categories and clear calls to action.

Offer photo books for weddings, birthdays, graduations, babies, travel and family memories.

Let customers choose book size, cover type and page count.

Build a photo-book editor where customers can upload images, place images on pages, add text, change layouts, reorder pages and preview their books.

Provide a selection of attractive templates and a simple editing experience suitable for beginners.

Include a shopping cart, order summary, delivery address and order confirmation.

Support Namibian dollar pricing (NAD/N$).

Design the payment system so that a Namibian-compatible payment gateway can be integrated later. Initially, allow manual EFT payment with administrator verification.

Create an administration dashboard to view orders, download customer-uploaded images, review book designs and export print-ready PDF files.

Store customer designs and uploaded images securely. Customers must not be able to view another customer’s photos or projects.

Optimise the website for iPhones, Android phones, tablets and desktop computers.

Use an elegant, premium visual identity suitable for personalised gifts.

Start with the working storefront, product configuration, image uploads, database, customer preview and order management. Do not pretend that payment processing or print-ready PDF generation works until those features have actually been implemented and tested.

Use an architecture that allows the photo-book editor and printing workflow to be expanded later.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/3563a247-723f-55bb-b8e7-dd8831c469ff).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
