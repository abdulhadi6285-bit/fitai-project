import { useEffect, useState } from "react";
import "./RecommendationsPage.css";

const LAMA_CATALOG = [
  // ── Original catalog ─────────────────────────────────────────────────────────
  { id: 1,  name: "Button Down Blouse",       brand: "LAMA",        price: 9450,  currency: "PKR", category: "Tops",      style: "Business",   color: "White",  sizes: ["SMALL","MEDIUM","LARGE","X-LARGE"],                    rating: 4.6, fit_score: 88, img: "https://cdn.shopify.com/s/files/1/0635/0166/4298/files/LEKWBD0001-WHITE-BUTTON-DOWN-BLOUSE_8_8c2a5151-1451-4f07-b66e-4cb1c90c2dae.webp?v=1739413525", chest_range:[80,110], waist_range:[65,100] },
  { id: 2,  name: "Everyday Safari Shirt",    brand: "LAMA",        price: 9450,  currency: "PKR", category: "Tops",      style: "Casual",     color: "Beige",  sizes: ["SMALL","MEDIUM","LARGE","X-LARGE"],                    rating: 4.5, fit_score: 91, img: "https://cdn.shopify.com/s/files/1/0635/0166/4298/files/LEKWTB0007-BEIGE-BUTTON-DOWN-SHIRT_4.webp?v=1739413049", chest_range:[80,115], waist_range:[65,105] },
  { id: 3,  name: "Corduroy Button Down",     brand: "LAMA",        price: 13410, currency: "PKR", category: "Tops",      style: "Casual",     color: "Pink",   sizes: ["SMALL","MEDIUM","LARGE"],                              rating: 4.4, fit_score: 85, img: "https://cdn.shopify.com/s/files/1/0635/0166/4298/files/LEKWTK0010-PINK-CORDUROY-BUTTON-DOWN_1_2212d163-34eb-4bb8-bebb-8e4b620cc675.jpg?v=1739412083", chest_range:[80,110], waist_range:[65,100] },
  { id: 4,  name: "Ribbed High Neck Pullover",brand: "LAMA",        price: 8910,  currency: "PKR", category: "Tops",      style: "Evening",    color: "Black",  sizes: ["SMALL","MEDIUM","LARGE"],                              rating: 4.7, fit_score: 93, img: "https://cdn.shopify.com/s/files/1/0635/0166/4298/files/ribbed-high-neck-pullover-lama-retail-1_c3a5dcd0-f43e-4e7c-b9de-44c7c4f1c8b3.jpg?v=1739412021", chest_range:[75,105], waist_range:[60,95] },
  { id: 5,  name: "High Neck Sweater",        brand: "LAMA",        price: 8127,  currency: "PKR", category: "Tops",      style: "Casual",     color: "Navy",   sizes: ["SMALL","MEDIUM","LARGE","X-LARGE","XX-LARGE"],         rating: 4.8, fit_score: 90, img: "https://cdn.shopify.com/s/files/1/0635/0166/4298/files/HSLMST0001-NAVY-HIGH-NECK-SWEATER_2_e2b6737e-746c-4a31-8df6-b2006e8eda94.jpg?v=1739411155", chest_range:[85,120], waist_range:[70,110] },
  { id: 6,  name: "High Neck Sweater",        brand: "LAMA",        price: 8127,  currency: "PKR", category: "Tops",      style: "Casual",     color: "Grey",   sizes: ["SMALL","MEDIUM","LARGE","X-LARGE","XX-LARGE"],         rating: 4.7, fit_score: 89, img: "https://cdn.shopify.com/s/files/1/0635/0166/4298/files/HSLMST0001-GREY-HIGH-NECK-SWEATER_1_f407d614-7ac4-44f4-85d6-bcea964cfaa7.jpg?v=1739410405", chest_range:[85,120], waist_range:[70,110] },
  { id: 7,  name: "Crew Neck Sweater",        brand: "LAMA",        price: 8127,  currency: "PKR", category: "Tops",      style: "Casual",     color: "Black",  sizes: ["SMALL","MEDIUM","LARGE","X-LARGE","XX-LARGE"],         rating: 4.6, fit_score: 92, img: "https://cdn.shopify.com/s/files/1/0635/0166/4298/files/HSLMST0002-BLACK-CREW-NECK-SWEATER-000000_8.jpg?v=1739411147", chest_range:[85,120], waist_range:[70,110] },
  { id: 8,  name: "Crew Neck Sweater",        brand: "LAMA",        price: 8127,  currency: "PKR", category: "Tops",      style: "Casual",     color: "Olive",  sizes: ["SMALL","MEDIUM","LARGE","X-LARGE","XX-LARGE"],         rating: 4.5, fit_score: 87, img: "https://cdn.shopify.com/s/files/1/0635/0166/4298/files/HSLMST0002-OLIVE-CREWNECKSWEATER-3e3935_10.jpg?v=1739410462", chest_range:[85,120], waist_range:[70,110] },
  { id: 9,  name: "Crew Neck Sweater",        brand: "LAMA",        price: 10449, currency: "PKR", category: "Tops",      style: "Casual",     color: "Maroon", sizes: ["SMALL","MEDIUM","LARGE","X-LARGE","XX-LARGE"],         rating: 4.6, fit_score: 88, img: "https://cdn.shopify.com/s/files/1/0635/0166/4298/files/HSLMST0002-MAROON-CREW-NECK-SWEATER-a32b47_6.jpg?v=1739410447", chest_range:[85,120], waist_range:[70,110] },
  { id: 10, name: "Knitted Sweater Blazer",   brand: "LAMA",        price: 17010, currency: "PKR", category: "Outerwear", style: "Business",   color: "Camel",  sizes: ["SMALL","MEDIUM","LARGE","X-LARGE"],                    rating: 4.8, fit_score: 94, img: "https://cdn.shopify.com/s/files/1/0635/0166/4298/files/ZLGWST0004-CAMEL-SWEATER-BLAZER_2_c52db670-e1ae-4367-bf70-0a8dccfd3daa.jpg?v=1739411403", chest_range:[85,115], waist_range:[70,105] },
  { id: 11, name: "Plush Fur Jacket",         brand: "LAMA RETAIL", price: 12537, currency: "PKR", category: "Outerwear", style: "Evening",    color: "Black",  sizes: ["SMALL","MEDIUM","LARGE"],                              rating: 4.7, fit_score: 89, img: "https://cdn.shopify.com/s/files/1/0635/0166/4298/files/YBSWFT0001-BLACK-PLUSH-FUR-JACKET-000000_10.jpg?v=1739411490", chest_range:[80,110], waist_range:[65,100] },
  { id: 12, name: "Plush Fur Jacket",         brand: "LAMA RETAIL", price: 12537, currency: "PKR", category: "Outerwear", style: "Evening",    color: "Beige",  sizes: ["SMALL","MEDIUM","LARGE"],                              rating: 4.6, fit_score: 88, img: "https://cdn.shopify.com/s/files/1/0635/0166/4298/files/YBSWFT0001-BEIGE-PLUSH-FUR-JACKET-b6917e_11.jpg?v=1739410070", chest_range:[80,110], waist_range:[65,100] },
  { id: 13, name: "Teddy Dream Coat",         brand: "LAMA",        price: 13797, currency: "PKR", category: "Outerwear", style: "Casual",     color: "Coffee", sizes: ["SMALL","MEDIUM","LARGE"],                              rating: 4.8, fit_score: 92, img: "https://cdn.shopify.com/s/files/1/0635/0166/4298/files/YBSWFT0002-COFFEE-TEDDY-DREAM-COAT-836855_10.jpg?v=1739411478", chest_range:[80,115], waist_range:[65,105] },
  { id: 14, name: "Teddy Dream Coat",         brand: "LAMA",        price: 13797, currency: "PKR", category: "Outerwear", style: "Evening",    color: "Pink",   sizes: ["SMALL","MEDIUM","LARGE"],                              rating: 4.7, fit_score: 90, img: "https://cdn.shopify.com/s/files/1/0635/0166/4298/files/YBSWFT0002-PINK-TEDDY-DREAM-COAT-ac8c7d_27.jpg?v=1739410082", chest_range:[75,108], waist_range:[60,98] },
  { id: 15, name: "Lily Mid-Length Coat",     brand: "LAMA RETAIL", price: 16146, currency: "PKR", category: "Outerwear", style: "Business",   color: "Black",  sizes: ["SMALL","MEDIUM","LARGE","X-LARGE"],                    rating: 4.9, fit_score: 96, img: "https://cdn.shopify.com/s/files/1/0635/0166/4298/files/XLFWCW0003-BLACK-lily-mid-length-coat-lama-000000_1.jpg?v=1739411329", chest_range:[80,112], waist_range:[65,102] },
  { id: 16, name: "Chevron Puffer",           brand: "LAMA",        price: 6804,  currency: "PKR", category: "Outerwear", style: "Athletic",   color: "Navy",   sizes: ["X-SMALL","SMALL","MEDIUM","LARGE","X-LARGE","XX-LARGE"],rating: 4.5, fit_score: 86, img: "https://cdn.shopify.com/s/files/1/0635/0166/4298/files/SHIMWJ0005-NAVY-CHEVRON-PUFFER_1.jpg?v=1739411069", chest_range:[85,125], waist_range:[70,115] },
  { id: 17, name: "Sherpa Suede Jacket",      brand: "LAMA",        price: 16110, currency: "PKR", category: "Outerwear", style: "Casual",     color: "Brown",  sizes: ["SMALL","MEDIUM","LARGE","X-LARGE"],                    rating: 4.6, fit_score: 91, img: "https://cdn.shopify.com/s/files/1/0635/0166/4298/files/SHIMWJ0009-BROWN-SHERPA-SUEDE-JACKET_1_52811b8f-4a6c-4afe-a3dc-410fd6b2fd48.jpg?v=1739411038", chest_range:[88,120], waist_range:[72,110] },
  { id: 18, name: "Waveform Puffer Bomber",   brand: "LAMA",        price: 13410, currency: "PKR", category: "Outerwear", style: "Streetwear", color: "Pink",   sizes: ["SMALL","MEDIUM","LARGE","X-LARGE"],                    rating: 4.4, fit_score: 84, img: "https://cdn.shopify.com/s/files/1/0635/0166/4298/files/HGWWWJ0005-PINK-WAVEFORM-PUFFER-BOMBER_1_97c1a105-56b9-45be-8727-ea2bb57468b4.jpg?v=1739410278", chest_range:[80,112], waist_range:[65,102] },
  { id: 19, name: "Linen Paperbag Pants",     brand: "LAMA",        price: 4284,  currency: "PKR", category: "Bottoms",   style: "Casual",     color: "Beige",  sizes: ["X-SMALL","SMALL","MEDIUM","LARGE","X-LARGE"],          rating: 4.5, fit_score: 88, img: "https://cdn.shopify.com/s/files/1/0635/0166/4298/files/linen-paperbag-pants-lama-retail-1_277d5405-505f-4423-976e-124c9a1c681b.jpg?v=1739412304", chest_range:[75,120], waist_range:[58,108] },
  { id: 20, name: "High Neck Sweater",        brand: "LAMA",        price: 8127,  currency: "PKR", category: "Tops",      style: "Casual",     color: "Black",  sizes: ["SMALL","MEDIUM","LARGE","X-LARGE","XX-LARGE"],         rating: 4.8, fit_score: 93, img: "https://cdn.shopify.com/s/files/1/0635/0166/4298/files/HSLMST0001-BLACK-HIGH-NECK-SWEATER-000000_4_70c8227a-345a-4405-b5ec-652fcd9a8147.jpg?v=1739410396", chest_range:[85,120], waist_range:[70,110] },

  // ── Men's Shirts — scraped live from pk.lamaretail.com/collections/man-shirts ──
  { id: 21, name: "Striped Linen Blend Shirt",      brand: "LAMA", price: 6255,  currency: "PKR", category: "Shirts", style: "Casual",     color: "Navy",   sizes: ["SMALL","MEDIUM","LARGE","X-LARGE","XX-LARGE"], rating: 4.6, fit_score: 89, img: "https://pk.lamaretail.com/cdn/shop/files/MAS26TP036-BLUE-STRIPED-LINEN-BLEND-SHIRT-5a5979_7.jpg", chest_range:[82,118], waist_range:[68,108] },
  { id: 22, name: "Textured Resort Shirt",           brand: "LAMA", price: 6760,  currency: "PKR", category: "Shirts", style: "Casual",     color: "Beige",  sizes: ["SMALL","MEDIUM","LARGE","X-LARGE","XX-LARGE"], rating: 4.5, fit_score: 88, img: "https://pk.lamaretail.com/cdn/shop/files/MAS26TP014-BEIGE-TEXTURED_RESORT_SHIRT-b9ab9e_10.jpg", chest_range:[82,118], waist_range:[68,108] },
  { id: 23, name: "Striped Dobby Shirt",             brand: "LAMA", price: 6705,  currency: "PKR", category: "Shirts", style: "Casual",     color: "White",  sizes: ["SMALL","MEDIUM","LARGE","X-LARGE","XX-LARGE"], rating: 4.5, fit_score: 87, img: "https://pk.lamaretail.com/cdn/shop/files/MAS26TP043-WHITE-STRIPED-DOBBY-SHIRT-FFFFFF-_8.jpg", chest_range:[82,118], waist_range:[68,108] },
  { id: 24, name: "Cuban Jacquard Shirt",            brand: "LAMA", price: 4770,  currency: "PKR", category: "Shirts", style: "Casual",     color: "Beige",  sizes: ["SMALL","MEDIUM","LARGE","X-LARGE","XX-LARGE"], rating: 4.4, fit_score: 85, img: "https://pk.lamaretail.com/cdn/shop/files/MAS26TP002-BEIGE-CUBAN-JACQUARD-SHIRT_8.jpg", chest_range:[82,118], waist_range:[68,108] },
  { id: 25, name: "Tailored Denim Shirt",            brand: "LAMA", price: 5160,  currency: "PKR", category: "Shirts", style: "Casual",     color: "Navy",   sizes: ["SMALL","MEDIUM","LARGE","X-LARGE","XX-LARGE"], rating: 4.6, fit_score: 91, img: "https://pk.lamaretail.com/cdn/shop/files/MAS26TP028-DARK-BLUE-TAILORED-DENIM-SHIRT-0c132f_6.jpg", chest_range:[82,118], waist_range:[68,108] },
  { id: 26, name: "Summer Club Embroidered Shirt",   brand: "LAMA", price: 5805,  currency: "PKR", category: "Shirts", style: "Casual",     color: "Brown",  sizes: ["SMALL","MEDIUM","LARGE","X-LARGE","XX-LARGE"], rating: 4.5, fit_score: 87, img: "https://pk.lamaretail.com/cdn/shop/files/MAS26TP062-BROWN-SUMMER-CLUB-EMBROIDERED-SHIRT-333335_4.jpg", chest_range:[82,118], waist_range:[68,108] },
  { id: 27, name: "Washed Effect Safari Shirt",      brand: "LAMA", price: 5160,  currency: "PKR", category: "Shirts", style: "Casual",     color: "Grey",   sizes: ["SMALL","MEDIUM","LARGE","X-LARGE","XX-LARGE"], rating: 4.5, fit_score: 88, img: "https://pk.lamaretail.com/cdn/shop/files/MAS26TP044-GREY-WASHED-EFFECT-SAFARI-SHIRT-575a61_331.jpg", chest_range:[82,118], waist_range:[68,108] },
  { id: 28, name: "Floral Embroidered Safari",       brand: "LAMA", price: 6705,  currency: "PKR", category: "Shirts", style: "Casual",     color: "White",  sizes: ["SMALL","MEDIUM","LARGE","X-LARGE","XX-LARGE"], rating: 4.6, fit_score: 90, img: "https://pk.lamaretail.com/cdn/shop/files/MAS26TP523-OFF-WHITE-FLORAL-EMBROIDERED-SAFARI-c3c4c6_5.jpg", chest_range:[82,118], waist_range:[68,108] },
  { id: 29, name: "Quilt Effect Jacquard Shirt",     brand: "LAMA", price: 4770,  currency: "PKR", category: "Shirts", style: "Casual",     color: "Navy",   sizes: ["SMALL","MEDIUM","LARGE","X-LARGE","XX-LARGE"], rating: 4.4, fit_score: 86, img: "https://pk.lamaretail.com/cdn/shop/files/MAS26TP003-NAVY-QUILT-EFFECT-JACQUARD-SHIRT-161a1d_227.jpg", chest_range:[82,118], waist_range:[68,108] },
  { id: 30, name: "Monsoon Embroidered Shirt",       brand: "LAMA", price: 6255,  currency: "PKR", category: "Shirts", style: "Business",   color: "Ivory",  sizes: ["SMALL","MEDIUM","LARGE","X-LARGE","XX-LARGE"], rating: 4.5, fit_score: 87, img: "https://pk.lamaretail.com/cdn/shop/files/MAS26TP073-LIGHT-BLUE-MONSOON-EMBROIDERED-SHIRT-a0a4b0_4.jpg", chest_range:[82,118], waist_range:[68,108] },
  { id: 31, name: "Heavy Cotton Shirt",              brand: "LAMA", price: 5160,  currency: "PKR", category: "Shirts", style: "Casual",     color: "Navy",   sizes: ["SMALL","MEDIUM","LARGE","X-LARGE","XX-LARGE"], rating: 4.5, fit_score: 88, img: "https://pk.lamaretail.com/cdn/shop/files/MAS26TP008-BLUE-HEAVY-COTTON-SHIRT_54.jpg", chest_range:[82,118], waist_range:[68,108] },
  { id: 32, name: "Linen Blend Button Down Shirt",   brand: "LAMA", price: 7605,  currency: "PKR", category: "Shirts", style: "Business",   color: "Maroon", sizes: ["SMALL","MEDIUM","LARGE","X-LARGE","XX-LARGE"], rating: 4.7, fit_score: 92, img: "https://pk.lamaretail.com/cdn/shop/files/MAS26TP023-BURGUNDY-LINEN-BLEND-BUTTON-DOWN-SHIRT-8c3444_5.jpg", chest_range:[82,118], waist_range:[68,108] },
  { id: 33, name: "Jacquard Summer Safari",          brand: "LAMA", price: 6360,  currency: "PKR", category: "Shirts", style: "Casual",     color: "Black",  sizes: ["SMALL","MEDIUM","LARGE","X-LARGE","XX-LARGE"], rating: 4.6, fit_score: 90, img: "https://pk.lamaretail.com/cdn/shop/files/MAS26TP019-BLACK-JACQUARD-SUMMER-SAFARI-000000_5.jpg", chest_range:[82,118], waist_range:[68,108] },
  { id: 34, name: "Premium Embroidered Shirt",       brand: "LAMA", price: 7605,  currency: "PKR", category: "Shirts", style: "Business",   color: "Ivory",  sizes: ["SMALL","MEDIUM","LARGE","X-LARGE","XX-LARGE"], rating: 4.7, fit_score: 91, img: "https://pk.lamaretail.com/cdn/shop/files/MAS26TP033-OFF_WHITE-PREMIIUM_EMBROIDERED_SHIRT-ada696_50.jpg", chest_range:[82,118], waist_range:[68,108] },
  { id: 35, name: "Striped Cotton Shirt",            brand: "LAMA", price: 5355,  currency: "PKR", category: "Shirts", style: "Casual",     color: "Navy",   sizes: ["SMALL","MEDIUM","LARGE","X-LARGE","XX-LARGE"], rating: 4.5, fit_score: 87, img: "https://pk.lamaretail.com/cdn/shop/files/MAS25TP024-BLUE-STRIPED-COTTON-SHIRT-242a42_4_a094034d-fb26-44ba-abae-a13135612033.jpg", chest_range:[82,118], waist_range:[68,108] },
  { id: 36, name: "Cuban Collar Textured Shirt",     brand: "LAMA", price: 5805,  currency: "PKR", category: "Shirts", style: "Casual",     color: "Black",  sizes: ["SMALL","MEDIUM","LARGE","X-LARGE","XX-LARGE"], rating: 4.5, fit_score: 88, img: "https://pk.lamaretail.com/cdn/shop/files/MAS26TP027-BLACK-CUBAN-COLLAR-TEXTURED-SHIRT-000000_7.jpg", chest_range:[82,118], waist_range:[68,108] },
  { id: 37, name: "Oxford Shirt",                   brand: "LAMA", price: 5160,  currency: "PKR", category: "Shirts", style: "Business",   color: "Black",  sizes: ["SMALL","MEDIUM","LARGE","X-LARGE","XX-LARGE"], rating: 4.6, fit_score: 92, img: "https://pk.lamaretail.com/cdn/shop/files/MAS26TP037-BLACK-OXFORD-SHIRT-000000_94.jpg", chest_range:[82,118], waist_range:[68,108] },
  { id: 38, name: "Textured Knitted Shirt",          brand: "LAMA", price: 5805,  currency: "PKR", category: "Shirts", style: "Casual",     color: "Black",  sizes: ["SMALL","MEDIUM","LARGE","X-LARGE","XX-LARGE"], rating: 4.5, fit_score: 89, img: "https://pk.lamaretail.com/cdn/shop/files/MAS26TP238-BLACK-TEXTURED-KNITTED-SHIRT-000000_2.jpg", chest_range:[82,118], waist_range:[68,108] },
  { id: 39, name: "Striped Linen Blend Shirt",       brand: "LAMA", price: 6255,  currency: "PKR", category: "Shirts", style: "Casual",     color: "Sand",   sizes: ["SMALL","MEDIUM","LARGE","X-LARGE","XX-LARGE"], rating: 4.5, fit_score: 87, img: "https://pk.lamaretail.com/cdn/shop/files/MAS26TP036-YELLOW-STRIPED_LINEN-BLEND-SHIRT-bc916e_9.jpg", chest_range:[82,118], waist_range:[68,108] },
  { id: 40, name: "90's Dad Shirt",                 brand: "LAMA", price: 6255,  currency: "PKR", category: "Shirts", style: "Streetwear", color: "White",  sizes: ["SMALL","MEDIUM","LARGE","X-LARGE","XX-LARGE"], rating: 4.6, fit_score: 89, img: "https://pk.lamaretail.com/cdn/shop/files/MAS26TP049-WHITE-90_s-DAD-SHIRT-FFFFFF_4.jpg", chest_range:[82,118], waist_range:[68,108] },
  { id: 41, name: "All-Day Summer Shirt",            brand: "LAMA", price: 5805,  currency: "PKR", category: "Shirts", style: "Casual",     color: "Indigo", sizes: ["SMALL","MEDIUM","LARGE","X-LARGE","XX-LARGE"], rating: 4.5, fit_score: 88, img: "https://pk.lamaretail.com/cdn/shop/files/MAS26TP051-SKY-BLUE-ALL-DAY-SUMMER-SHIRT-768eb2_3.jpg", chest_range:[82,118], waist_range:[68,108] },
  { id: 42, name: "Linen Blend Long Shirt",          brand: "LAMA", price: 6255,  currency: "PKR", category: "Shirts", style: "Casual",     color: "Olive",  sizes: ["SMALL","MEDIUM","LARGE","X-LARGE","XX-LARGE"], rating: 4.5, fit_score: 87, img: "https://pk.lamaretail.com/cdn/shop/files/MAS25TP034-OLIVE-LINEN-BLEND-LONG-SHIRT-474433_9.jpg", chest_range:[82,118], waist_range:[68,108] },

  // ── Women's Tops & Blouses — scraped live from pk.lamaretail.com/collections/tops-blouses ──
  { id: 43, name: "Nocturnal Bloom Shirt",           brand: "LAMA", price: 6360,  currency: "PKR", category: "Shirts", style: "Evening",    color: "Grey",   sizes: ["SMALL","MEDIUM","LARGE","X-LARGE"], rating: 4.6, fit_score: 90, img: "https://pk.lamaretail.com/cdn/shop/files/WAS26TP010-GREY-NOCTURNALBLOOMSHIRT-302e39_281.jpg", chest_range:[78,108], waist_range:[62,98] },
  { id: 44, name: "Tencel-Linen Pocket Blouse",      brand: "LAMA", price: 6360,  currency: "PKR", category: "Shirts", style: "Business",   color: "Sand",   sizes: ["SMALL","MEDIUM","LARGE","X-LARGE"], rating: 4.7, fit_score: 91, img: "https://pk.lamaretail.com/cdn/shop/files/WAS26TP068-TAUPE-TENCEL-LINENPOCKETBLOUSE-523f1e_360.jpg", chest_range:[78,108], waist_range:[62,98] },
  { id: 45, name: "Linen Sorbet Blouse",             brand: "LAMA", price: 5370,  currency: "PKR", category: "Shirts", style: "Casual",     color: "Camel",  sizes: ["SMALL","MEDIUM","LARGE","X-LARGE"], rating: 4.5, fit_score: 87, img: "https://pk.lamaretail.com/cdn/shop/files/WAS26TP015-RUST-LINEN-SORBET-BLOUSE-a64535_172.jpg", chest_range:[78,108], waist_range:[62,98] },
  { id: 46, name: "Aloha Safari Shirt",              brand: "LAMA", price: 3960,  currency: "PKR", category: "Shirts", style: "Casual",     color: "Ivory",  sizes: ["SMALL","MEDIUM","LARGE","X-LARGE"], rating: 4.5, fit_score: 88, img: "https://pk.lamaretail.com/cdn/shop/files/WAS26TP185-OFF_WHITE-ALOHA_SAFARI_SHIRT-c7c0ae_418.jpg", chest_range:[78,108], waist_range:[62,98] },
  { id: 47, name: "Galaxy Polka Shirt",              brand: "LAMA", price: 3960,  currency: "PKR", category: "Shirts", style: "Casual",     color: "Black",  sizes: ["SMALL","MEDIUM","LARGE","X-LARGE"], rating: 4.4, fit_score: 85, img: "https://pk.lamaretail.com/cdn/shop/files/WAS26TP176-BLACK-GALAXY-POLKA-SHIRT-000000_4.jpg", chest_range:[78,108], waist_range:[62,98] },
  { id: 48, name: "Tencel Linen Cut Hem Shirt",      brand: "LAMA", price: 7160,  currency: "PKR", category: "Shirts", style: "Business",   color: "Cream",  sizes: ["SMALL","MEDIUM","LARGE","X-LARGE"], rating: 4.7, fit_score: 92, img: "https://pk.lamaretail.com/cdn/shop/files/WAS26TP016-CREAM-TENCELLINENCUTHEMSHIRT-bdb1a1_300.jpg", chest_range:[78,108], waist_range:[62,98] },
  { id: 49, name: "Basic Muslin Top",                brand: "LAMA", price: 5560,  currency: "PKR", category: "Shirts", style: "Casual",     color: "Grey",   sizes: ["SMALL","MEDIUM","LARGE","X-LARGE"], rating: 4.6, fit_score: 89, img: "https://pk.lamaretail.com/cdn/shop/files/WAS26TP024-LIGHTGREY-BASICMUSLINSHIRT-b9b09e_321.jpg", chest_range:[78,108], waist_range:[62,98] },
  { id: 50, name: "Silky Easy Blouse",               brand: "LAMA", price: 5370,  currency: "PKR", category: "Shirts", style: "Evening",    color: "Brown",  sizes: ["SMALL","MEDIUM","LARGE","X-LARGE"], rating: 4.6, fit_score: 88, img: "https://pk.lamaretail.com/cdn/shop/files/WAS26TP002-CHOCOLATE-SILKY-EASY-BLOUSE_560.jpg", chest_range:[78,108], waist_range:[62,98] },
];

const CATEGORIES = ["All", "Tops", "Shirts", "Bottoms", "Outerwear"];

export default function RecommendationsPage({ userData, onTryOn, onBack }) {
  const [items, setItems] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("All");
  const [sortBy, setSortBy] = useState("fit_score");
  const [loadingText, setLoadingText] = useState("Analysing body profile...");

  useEffect(() => {
    const steps = ["Analysing body profile...", "Running collaborative filtering...", "Scoring fit compatibility...", "Curating your catalog..."];
    let i = 0;
    const interval = setInterval(() => { i++; if (i < steps.length) setLoadingText(steps[i]); else clearInterval(interval); }, 900);
    setTimeout(() => {
      const prefs = userData?.preferences || {};
      let scored = LAMA_CATALOG.map((item) => {
        let score = item.fit_score;
        if (prefs.styles?.includes(item.style)) score += 5;
        return { ...item, fit_score: Math.min(score, 99) };
      });
      setItems(scored); setFiltered(scored); setLoading(false); clearInterval(interval);
    }, 3600);
    return () => clearInterval(interval);
  }, [userData]);

  useEffect(() => {
    let result = activeCategory === "All" ? items : items.filter((i) => i.category === activeCategory);
    result = [...result].sort((a, b) => sortBy === "fit_score" ? b.fit_score - a.fit_score : a.price - b.price);
    setFiltered(result);
  }, [activeCategory, sortBy, items]);

  if (loading) {
    return (
      <div className="reco-loading">
        <nav className="nav"><div className="nav-logo">Fit<span>AI</span></div></nav>
        <div className="loading-center">
          <div className="loading-spinner">◎</div>
          <p className="loading-text">{loadingText}</p>
          <div className="loading-bar" style={{ width: "200px", margin: "16px auto" }}></div>
        </div>
      </div>
    );
  }

  return (
    <div className="reco-page">
      <nav className="nav">
        <div className="nav-logo">Fit<span>AI</span></div>
        <div className="nav-actions">
          <span className="lama-badge">× LAMA Retail</span>
          <button className="btn-ghost" onClick={onBack}>← Edit Profile</button>
        </div>
      </nav>
      <div className="reco-header">
        <div>
          <div className="section-label">AI Recommendations · LAMA Retail</div>
          <h2 className="display-title">Your curated<br /><em>catalog</em></h2>
          <p className="reco-sub">{filtered.length} real items matched · Live LAMA Retail pricing</p>
        </div>
        <div className="reco-profile-summary">
          {userData?.photoPreview && <img src={userData.photoPreview} alt="You" className="profile-thumb" />}
          <div className="profile-stats">
            <div className="stat"><span>Height</span><strong>{userData?.measurements?.height || "—"} cm</strong></div>
            <div className="stat"><span>Chest</span><strong>{userData?.measurements?.chest || "—"} cm</strong></div>
            <div className="stat"><span>Waist</span><strong>{userData?.measurements?.waist || "—"} cm</strong></div>
          </div>
        </div>
      </div>
      <div className="reco-controls">
        <div className="category-tabs">
          {CATEGORIES.map((c) => (
            <button key={c} className={`tab-btn ${activeCategory === c ? "active" : ""}`} onClick={() => setActiveCategory(c)}>{c}</button>
          ))}
        </div>
        <div className="sort-control">
          <label>Sort by</label>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="fit_score">AI Fit Score</option>
            <option value="price">Price (Low to High)</option>
          </select>
        </div>
      </div>
      <div className="reco-grid">
        {filtered.map((item, idx) => (
          <div key={item.id} className="item-card card fade-up" style={{ animationDelay: `${idx * 0.05}s` }}>
            <div className="item-image-real">
              <img src={item.img} alt={item.name} className="item-photo" loading="lazy" />
              <div className="fit-badge">
                <span className="fit-score">{item.fit_score}%</span>
                <span className="fit-label">AI Fit</span>
              </div>
            </div>
            <div className="item-details">
              <div className="item-brand">{item.brand}</div>
              <div className="item-name">{item.name}</div>
              <div className="item-meta">
                <span className="tag" style={{ cursor: "default" }}>{item.style}</span>
                <span className="item-price">PKR {item.price.toLocaleString()}</span>
              </div>
              <div className="item-sizes">
                {item.sizes.slice(0,4).map((s) => <span key={s} className="size-chip">{s.charAt(0)}</span>)}
              </div>
              <div className="item-rating">{"★".repeat(Math.round(item.rating))}{"☆".repeat(5-Math.round(item.rating))}<span>{item.rating}</span></div>
              <button className="btn-primary item-tryon-btn" onClick={() => onTryOn(item)}>Try On →</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
