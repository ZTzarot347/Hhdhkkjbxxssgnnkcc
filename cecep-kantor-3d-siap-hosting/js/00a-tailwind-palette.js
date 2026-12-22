/* Palet Tailwind: kelas sky-* dan blue-* dialihkan ke skala indigo agar seluruh UI ikut warna merek.
   Dimuat tepat setelah skrip Tailwind CDN (sebelum DOM diproses). */
if (window.tailwind) {
  var INDIGO = { 50:'#eef2ff',100:'#e0e7ff',200:'#c7d2fe',300:'#a5b4fc',400:'#818cf8',500:'#6366f1',
                 600:'#4f46e5',700:'#4338ca',800:'#3730a3',900:'#312e81',950:'#1e1b4b' };
  tailwind.config = { theme: { extend: { colors: { sky: INDIGO, blue: INDIGO } } } };
}
