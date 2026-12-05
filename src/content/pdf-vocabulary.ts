type VocabularyEntry = {
  de: string;
  vi: string;
  article?: 'der' | 'die' | 'das';
  plural?: string;
  variants: string[];
};

// Common A1 vocabulary and inflections. The PDF supplies each example and page reference.
const entries = `
Guten Morgen|chào buổi sáng
Guten Tag|xin chào
Guten Abend|chào buổi tối
Gute Nacht|chúc ngủ ngon
Auf Wiedersehen|tạm biệt
Bis später|hẹn gặp lại sau
Bis morgen|hẹn gặp ngày mai
Vielen Dank|cảm ơn rất nhiều
Danke schön|cảm ơn bạn
Wie geht es dir|bạn khỏe không
Wie geht es Ihnen|ông/bà khỏe không
Wie spät ist es|mấy giờ rồi
Entschuldigung|xin lỗi|die
Hallo|xin chào
Tschüss|tạm biệt
bitte|làm ơn / xin mời
danke|cảm ơn
gerne|sẵn lòng / thích|||gern
vielleicht|có lẽ
heute|hôm nay
morgen|ngày mai
gestern|hôm qua
jetzt|bây giờ
zusammen|cùng nhau
immer|luôn luôn
manchmal|đôi khi
nie|không bao giờ
oft|thường xuyên
hier|ở đây
dort|ở đó
links|bên trái
rechts|bên phải
geradeaus|thẳng về phía trước
viel|nhiều|||viele,vielen
wenig|ít|||wenige
schön|đẹp|||schöne,schönen,schönes
klein|nhỏ|||kleine,kleinen,kleines
groß|lớn|||große,großen,großes
alt|cũ / lớn tuổi|||alte,alten,altes
neu|mới|||neue,neuen,neues
richtig|đúng|||richtige
falsch|sai|||falsche
müde|mệt
krank|ốm / bị bệnh
gesund|khỏe mạnh
teuer|đắt
billig|rẻ
warm|ấm
kalt|lạnh
offen|mở
geschlossen|đóng cửa
heißen|tên là|||heiße,heißt
kommen|đến|||komme,kommt,kommst
wohnen|sống / cư trú|||wohne,wohnt,wohnst
leben|sống|||lebe,lebt,lebst
sprechen|nói|||spreche,spricht,sprichst
lernen|học|||lerne,lernt,lernst
arbeiten|làm việc|||arbeite,arbeitet,arbeitest
essen|ăn|||esse,isst,esst
trinken|uống|||trinke,trinkt,trinkst
kochen|nấu ăn|||koche,kocht,kochst
machen|làm|||mache,macht,machst
gehen|đi|||gehe,geht,gehst
fahren|đi bằng phương tiện / lái xe|||fahre,fährt,fährst
reisen|đi du lịch|||reise,reist
fliegen|bay / đi máy bay|||fliege,fliegt,fliegst
bleiben|ở lại|||bleibe,bleibt,bleibst
suchen|tìm kiếm|||suche,sucht,suchst
finden|tìm thấy|||finde,findet,findest
sagen|nói|||sage,sagt,sagst
fragen|hỏi|||frage,fragt,fragst
antworten|trả lời|||antworte,antwortet,antwortest
verstehen|hiểu|||verstehe,versteht,verstehst
hören|nghe|||höre,hört,hörst
lesen|đọc|||lese,liest
schreiben|viết|||schreibe,schreibt,schreibst
sehen|nhìn / xem|||sehe,sieht,siehst
kaufen|mua|||kaufe,kauft,kaufst
verkaufen|bán|||verkaufe,verkauft,verkaufst
kosten|có giá|||kostet,koste
zahlen|trả tiền|||zahle,zahlt,zahlst
bezahlen|thanh toán|||bezahle,bezahlt,bezahlst
bestellen|gọi món / đặt hàng|||bestelle,bestellt,bestellst
brauchen|cần|||brauche,braucht,brauchst
nehmen|lấy / chọn|||nehme,nimmst,nimmt
geben|cho / đưa|||gebe,gibst,gibt
bringen|mang đến|||bringe,bringt,bringst
möchten|muốn (lịch sự)|||möchte,möchtest,möchtet
mögen|thích|||mag,magst
können|có thể|||kann,kannst,könnt
müssen|phải|||muss,musst,müsst
wollen|muốn|||will,willst,wollt
dürfen|được phép|||darf,darfst,dürft
sollen|nên / có nhiệm vụ phải|||soll,sollst
haben|có|||habe,hast,hat
sein|là / ở|||bin,bist,ist,sind,seid
spielen|chơi|||spiele,spielt,spielst
schlafen|ngủ|||schlafe,schläft,schläfst
aufstehen|thức dậy / đứng dậy
anrufen|gọi điện
einkaufen|mua sắm
anfangen|bắt đầu
warten|đợi|||warte,wartet,wartest
helfen|giúp đỡ|||helfe,hilft,hilfst
besuchen|thăm / đến học|||besuche,besucht,besuchst
treffen|gặp|||treffe,trifft,triffst
sitzen|ngồi|||sitze,sitzt
stehen|đứng|||stehe,steht,stehst
liegen|nằm|||liege,liegt,liegst
öffnen|mở|||öffne,öffnet
schließen|đóng lại|||schließe,schließt
aufmachen|mở ra
mitkommen|đi cùng
zurückkommen|quay lại
ankommen|đến nơi
abfahren|khởi hành
der Name|tên||Namen
der Vorname|tên riêng||Vornamen
der Nachname|họ||Nachnamen
die Adresse|địa chỉ||Adressen
die Straße|đường phố||Straßen
die Hausnummer|số nhà||Hausnummern
die Telefonnummer|số điện thoại||Telefonnummern
die E-Mail|thư điện tử||E-Mails
die Postleitzahl|mã bưu chính||Postleitzahlen
das Land|đất nước||Länder
die Stadt|thành phố||Städte
das Dorf|ngôi làng||Dörfer
die Sprache|ngôn ngữ||Sprachen
Deutsch|tiếng Đức
Deutschland|nước Đức
Österreich|nước Áo
Schweiz|Thụy Sĩ|die
die Familie|gia đình||Familien
die Eltern|bố mẹ
die Mutter|mẹ||Mütter
der Vater|bố||Väter
die Schwester|chị / em gái||Schwestern
der Bruder|anh / em trai||Brüder
das Kind|trẻ em / con||Kinder
die Tochter|con gái||Töchter
der Sohn|con trai||Söhne
der Freund|bạn nam / bạn trai||Freunde
die Freundin|bạn nữ / bạn gái||Freundinnen
die Frau|phụ nữ / bà||Frauen
der Mann|đàn ông / ông||Männer
das Mädchen|bé gái||Mädchen
der Junge|bé trai||Jungen
der Mensch|con người||Menschen
der Nachbar|hàng xóm nam||Nachbarn
die Nachbarin|hàng xóm nữ||Nachbarinnen
die Wohnung|căn hộ||Wohnungen
das Haus|ngôi nhà||Häuser
das Zimmer|phòng||Zimmer
die Küche|nhà bếp||Küchen
das Bad|phòng tắm||Bäder
das Bett|giường||Betten
der Tisch|bàn||Tische
der Stuhl|ghế||Stühle
die Tür|cửa ra vào||Türen
das Fenster|cửa sổ||Fenster
die Lampe|đèn||Lampen
der Schlüssel|chìa khóa||Schlüssel
die Miete|tiền thuê nhà||Mieten
der Garten|khu vườn||Gärten
der Hund|chó||Hunde
die Katze|mèo||Katzen
das Buch|quyển sách||Bücher
das Heft|quyển vở||Hefte
der Bleistift|bút chì||Bleistifte
der Kugelschreiber|bút bi||Kugelschreiber
die Tasche|túi||Taschen
die Schule|trường học||Schulen
die Klasse|lớp học||Klassen
der Kurs|khóa học||Kurse
der Unterricht|buổi học
der Lehrer|giáo viên nam||Lehrer
die Lehrerin|giáo viên nữ||Lehrerinnen
der Schüler|học sinh nam||Schüler
die Schülerin|học sinh nữ||Schülerinnen
die Lektion|bài học||Lektionen
die Aufgabe|bài tập / nhiệm vụ||Aufgaben
die Frage|câu hỏi||Fragen
die Antwort|câu trả lời||Antworten
das Wort|từ||Wörter
der Satz|câu||Sätze
das Beispiel|ví dụ||Beispiele
die Seite|trang||Seiten
der Text|đoạn văn||Texte
das Bild|bức ảnh / tranh||Bilder
das Handy|điện thoại di động||Handys
der Computer|máy tính||Computer
die Arbeit|công việc||Arbeiten
der Beruf|nghề nghiệp||Berufe
das Büro|văn phòng||Büros
die Firma|công ty||Firmen
der Kollege|đồng nghiệp nam||Kollegen
die Kollegin|đồng nghiệp nữ||Kolleginnen
der Termin|lịch hẹn||Termine
der Arzt|bác sĩ nam||Ärzte
die Ärztin|bác sĩ nữ||Ärztinnen
das Krankenhaus|bệnh viện||Krankenhäuser
die Apotheke|hiệu thuốc||Apotheken
der Kopf|đầu||Köpfe
die Hand|bàn tay||Hände
der Fuß|bàn chân||Füße
das Auge|mắt||Augen
das Brot|bánh mì||Brote
das Brötchen|bánh mì ổ nhỏ||Brötchen
der Apfel|quả táo||Äpfel
die Banane|quả chuối||Bananen
die Orange|quả cam||Orangen
die Kartoffel|khoai tây||Kartoffeln
das Gemüse|rau củ
das Obst|trái cây
der Reis|gạo / cơm
der Käse|phô mai
das Ei|trứng||Eier
das Fleisch|thịt
der Fisch|cá||Fische
die Milch|sữa
das Wasser|nước
der Kaffee|cà phê||Kaffees
der Tee|trà||Tees
der Saft|nước ép||Säfte
die Suppe|súp||Suppen
das Frühstück|bữa sáng
das Mittagessen|bữa trưa
das Abendessen|bữa tối
der Hunger|cơn đói
der Durst|cơn khát
das Restaurant|nhà hàng||Restaurants
die Speisekarte|thực đơn||Speisekarten
die Rechnung|hóa đơn||Rechnungen
der Supermarkt|siêu thị||Supermärkte
die Bäckerei|tiệm bánh mì||Bäckereien
das Geschäft|cửa hàng||Geschäfte
der Laden|cửa hàng||Läden
die Kasse|quầy thanh toán||Kassen
die Karte|thẻ / bản đồ||Karten
das Geld|tiền
der Preis|giá||Preise
der Euro|đồng euro||Euro
mit Karte|bằng thẻ
bar|bằng tiền mặt
der Bahnhof|ga tàu||Bahnhöfe
die Haltestelle|trạm dừng||Haltestellen
der Bus|xe buýt||Busse
der Zug|tàu hỏa||Züge
das Fahrrad|xe đạp||Fahrräder
das Auto|ô tô||Autos
das Taxi|taxi||Taxis
die U-Bahn|tàu điện ngầm||U-Bahnen
der Flughafen|sân bay||Flughäfen
die Fahrkarte|vé xe / vé tàu||Fahrkarten
das Ticket|vé||Tickets
der Weg|đường đi||Wege
die Kreuzung|ngã tư||Kreuzungen
das Hotel|khách sạn||Hotels
der Urlaub|kỳ nghỉ||Urlaube
die Reise|chuyến đi||Reisen
der Koffer|va li||Koffer
der Pass|hộ chiếu||Pässe
das Wetter|thời tiết
die Sonne|mặt trời
der Regen|mưa
der Schnee|tuyết
der Winter|mùa đông||Winter
der Sommer|mùa hè||Sommer
der Frühling|mùa xuân||Frühlinge
der Herbst|mùa thu||Herbste
die Kleidung|quần áo
die Hose|quần dài||Hosen
das Hemd|áo sơ mi||Hemden
die Jacke|áo khoác||Jacken
der Schuh|giày||Schuhe
die Farbe|màu sắc||Farben
rot|đỏ|||rote,roten,rotes
blau|xanh dương|||blaue,blauen,blaues
grün|xanh lá|||grüne,grünen,grünes
gelb|vàng|||gelbe,gelben,gelbes
schwarz|đen|||schwarze,schwarzen,schwarzes
weiß|trắng|||weiße,weißen,weißes
die Zeit|thời gian||Zeiten
die Uhr|đồng hồ / giờ||Uhren
die Stunde|tiếng đồng hồ||Stunden
die Minute|phút||Minuten
der Tag|ngày||Tage
die Woche|tuần||Wochen
der Monat|tháng||Monate
das Jahr|năm||Jahre
das Wochenende|cuối tuần||Wochenenden
der Morgen|buổi sáng
der Mittag|buổi trưa
der Nachmittag|buổi chiều||Nachmittage
der Abend|buổi tối||Abende
die Nacht|đêm||Nächte
der Montag|thứ Hai||Montage
der Dienstag|thứ Ba||Dienstage
der Mittwoch|thứ Tư||Mittwoche
der Donnerstag|thứ Năm||Donnerstage
der Freitag|thứ Sáu||Freitage
der Samstag|thứ Bảy||Samstage
der Sonntag|Chủ nhật||Sonntage
eins|một
zwei|hai
drei|ba
vier|bốn
fünf|năm
sechs|sáu
sieben|bảy
acht|tám
neun|chín
zehn|mười
elf|mười một
zwölf|mười hai
zwanzig|hai mươi
hundert|một trăm
tausend|một nghìn
`;

export const pdfVocabulary: VocabularyEntry[] = entries.trim().split('\n').map((row) => {
  const [term, vi, gender, plural, forms = ''] = row.split('|');
  const noun = /^(der|die|das) (.+)$/.exec(term);
  const article = noun?.[1] ?? gender;
  return {
    de: noun?.[2] ?? term,
    vi,
    article: article === 'der' || article === 'die' || article === 'das' ? article : undefined,
    plural: plural || undefined,
    variants: forms ? forms.split(',') : [],
  };
});
