/**
 * Everything product-specific lives under src/app-ext so upstream (core)
 * changes merge without conflicts. Core files only import from here.
 */
export const brand = {
  name: "AllYourEventPhotos",
  tagline: "Every guest gets every photo they are in.",
  description:
    "Upload all your event photos once. Guests open a link, enter a PIN and take a selfie to get their photos.",
  coreRepo: "https://github.com/amaan-bhati/AllYourEventPhotos-core",
  appRepo: "https://github.com/amaan-bhati/AllYourEventPhotos-app",
};
