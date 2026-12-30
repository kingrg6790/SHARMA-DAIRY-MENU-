const SHEET_URL=CFG.csvLink||"https://docs.google.com/spreadsheets/d/e/2PACX-1vShIzQgcT6IdpAzpmyymj9Hur7YOPmkbpXzn9CAxI6NMbet_UoaGkc4-yfVDszwLy_oiWkjizh_3-ZI/pub?gid=1579037471&single=true&output=csv"; // Google Sheet ka "Publish to web" CSV link yahan daalein
const WHATSAPP_NUMBER=CFG.whatsapp?"91"+CFG.whatsapp:"918989900857";
const ORDER_URL=CFG.execUrl||"https://script.google.com/macros/s/AKfycbySTfyrXPXOhBB0ZvSq-2kUCB8PTiBfOx9kkYY3rOoEJu171L0Y8_uAvXPMtGnlH2PX/exec"; // Google Apps Script ka /exec link
const HOURS=""; // time limit band hai
const OPEN_AT=10*60,CLOSE_AT=21*60; // order lene ka time (India): 10:00 se 21:00
const PARCEL=true; // parcel lete hain to true karein
// name | Hindi | price (full) | half price
const DATA={
"South Indian":`Plain Dosa|प्लेन डोसा|50
Masala Dosa|मसाला डोसा|60
Paneer Dosa|पनीर डोसा|70
Onion Masala Dosa|ओनियन मसाला डोसा|70
Cheese Masala Dosa|चीज मसाला डोसा|85
Schezwan Masala Dosa|शेजवान मसाला डोसा|70
Sharma's Spl. Dosa|शर्मा डेयरी स्पे. डोसा|80
Uttapam|उत्तपम|70
Onion Uttapam|ओनियन उत्तपम|70
Tomato Uttapam|टोमेटो उत्तपम|70
Mix Uttapam|मिक्स उत्तपम|80
Idli Sambhar|इडली सांभर|45
Idli Fry|इडली फ्राई|60`,
"Sandwich":`Veg Sandwich|वेज सैंडविच|50
Cheese Sandwich|चीज सैंडविच|65
Paneer Sandwich|पनीर सैंडविच|60
Mix Sandwich|मिक्स सैंडविच|70
Schezwan Sandwich|शेजवान सैंडविच|60`,
"Burger":`Veg Burger|वेज बर्गर|50
Cheese Burger|चीज बर्गर|65
Paneer Burger|पनीर बर्गर|60
Mix Burger|मिक्स बर्गर|70
Schezwan Burger|शेजवान बर्गर|60`,
"Pizza":`Veg Cheese Pizza|वेज चीज पिज्जा|125
Paneer Pizza|पनीर पिज्जा|130
Mix Pizza|मिक्स पिज्जा|135
Onion Pizza|ओनियन पिज्जा|125`,
"Chinese":`Veg Noodles|वेज नूडल्स|60|50
Hakka Noodles|हक्का नूडल्स|60
Paneer Noodles|पनीर नूडल्स|85|65
Manchurian Noodles|मन्चूरियन नूडल्स|85|65
Schezwan Noodles|शेजवान नूडल्स|70|60
Crispy Noodles|क्रिस्पी नूडल्स|90|70
Veg Crispy|वेज क्रिस्पी|90|70
Veg Combo|वेज कॉम्बी|90|70
Veg Kothe|वेज कोथे|90|70
Veg Biryani|वेज बिरयानी|90
Fried Rice|फ्राइड राइस|85|60
Manchurian Rice|मन्चूरियन राइस|90|70
Paneer Rice|पनीर राइस|95|70
Schezwan Rice|शेजवान राइस|85|60
Manchurian Gravy|मन्चूरियन ग्रेवी|90|70
Manchurian Dry|मन्चूरियन ड्राई|90|70
Crispy Manchurian Dry|क्रिस्पी मन्चूरियन ड्राई|100|80
Chilli Paneer Gravy|चिल्ली पनीर ग्रेवी|135
Chilli Paneer Dry|चिल्ली पनीर ड्राई|135`,
"Pasta":`Veg Pasta|वेज पास्ता|80|60
Cheese Pasta|चीज पास्ता|95|75
Paneer Pasta|पनीर पास्ता|90|70
Mexican Pasta|मेक्सीकन पास्ता|100
Tomato Pasta|टोमेटो पास्ता|90|70`,
"Indian Snacks":`Pav Bhaji|पाव भाजी|45
Extra Pav|एक्स्ट्रा पाव|10
French Fries|फ्रेंच फ्राइस|70`,
"Momos":`Veg Fried Momos|वेज फ्राइड मोमोज|70
Veg Steam Momos|वेज स्टीम मोमोज|60`,
"Cold Drinks":`Cold Coffee|कोल्ड कॉफी|60
Cold Coffee With Ice Cream|कोल्ड कॉफी विथ आइसक्रीम|70
Lassi|लस्सी|35`,
"Soup":`Tomato Soup|टोमेटो सूप|60
Manchow Soup|मनचाउ सूप|60
Hot & Sour Soup|हॉट एण्ड सॉर सूप|60`};
const PICS={"South Indian": "Images/photo-south-indian.webp", "Sandwich": "Images/photo-sandwich.webp", "Burger": "Images/photo-burger.webp", "Chinese": "Images/photo-chinese.webp", "Pasta": "Images/photo-pasta.webp", "Momos": "Images/photo-momos.webp", "Soup": "Images/photo-soup.webp", "Cold Drinks": "Images/photo-cold-drinks.webp", "Indian Snacks": "Images/photo-indian-snacks.webp", "Pizza": "Images/photo-pizza.webp"};

const EMOJI={All:"🍽️",Pizza:"🍕","Indian Snacks":"🍟","Cold Drinks":"🥤"};
