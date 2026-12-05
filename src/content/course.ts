import type { Card, Question, Topic } from '@/types';

type CardText = Omit<Card, 'id'>;

function topic(id: string, title: string, german: string, description: string, cards: CardText[], questions: Question[]): Topic {
  return {
    id, title, german, description, questions,
    cards: cards.map((card, index) => ({ ...card, id: id + '-' + (index + 1) })),
  };
}

export const course: Topic[] = [
  topic('hallo', 'Chào hỏi', 'Begrüßung', 'Chào, cảm ơn và tạm biệt trong những tình huống hằng ngày.', [
    { de: 'Hallo', vi: 'Xin chào', example: 'Hallo, wie geht es dir?', translation: 'Chào, bạn khỏe không?' },
    { de: 'Guten Morgen', vi: 'Chào buổi sáng', example: 'Guten Morgen, Frau Weber!', translation: 'Chào buổi sáng, bà Weber!' },
    { de: 'Guten Tag', vi: 'Xin chào (lịch sự, ban ngày)', example: 'Guten Tag, Herr Klein!', translation: 'Xin chào, ông Klein!' },
    { de: 'Guten Abend', vi: 'Chào buổi tối', example: 'Guten Abend! Wie geht es Ihnen?', translation: 'Chào buổi tối! Ông/bà khỏe không?' },
    { de: 'Tschüss', vi: 'Tạm biệt (thân mật)', example: 'Tschüss, bis morgen!', translation: 'Tạm biệt, hẹn mai gặp lại!' },
    { de: 'Auf Wiedersehen', vi: 'Tạm biệt (lịch sự)', example: 'Vielen Dank und auf Wiedersehen!', translation: 'Cảm ơn rất nhiều và xin tạm biệt!' },
    { de: 'Danke', vi: 'Cảm ơn', example: 'Danke für deine Hilfe.', translation: 'Cảm ơn bạn đã giúp đỡ.' },
    { de: 'Entschuldigung', vi: 'Xin lỗi / xin phép', example: 'Entschuldigung, wo ist der Bahnhof?', translation: 'Xin lỗi, nhà ga ở đâu?' },
  ], [
    { prompt: 'Bạn chào đồng nghiệp lúc 8 giờ sáng. Bạn nói gì?', options: ['Guten Abend', 'Guten Morgen', 'Tschüss', 'Danke'], answer: 'Guten Morgen', explanation: 'Guten Morgen là lời chào dùng vào buổi sáng.' },
    { prompt: 'Cách tạm biệt lịch sự khi rời cửa hàng là gì?', options: ['Auf Wiedersehen', 'Hallo', 'Guten Tag', 'Entschuldigung'], answer: 'Auf Wiedersehen', explanation: 'Auf Wiedersehen phù hợp khi chào tạm biệt trong tình huống lịch sự.' },
    { prompt: 'Nghe và chọn cụm từ bạn vừa nghe.', audio: 'Guten Abend', options: ['Guten Tag', 'Guten Abend', 'Guten Morgen', 'Auf Wiedersehen'], answer: 'Guten Abend', explanation: 'Guten Abend có nghĩa là chào buổi tối.' },
    { prompt: 'Bạn muốn hỏi đường một người lạ. Mở lời thế nào?', options: ['Danke', 'Tschüss', 'Entschuldigung', 'Gute Nacht'], answer: 'Entschuldigung', explanation: 'Dùng Entschuldigung để xin phép hoặc lịch sự thu hút sự chú ý.' },
  ]),
  topic('ich', 'Giới thiệu bản thân', 'Sich vorstellen', 'Nói tên, quê quán, nơi ở và ngôn ngữ bạn nói.', [
    { de: 'ich heiße', vi: 'tôi tên là', example: 'Ich heiße Linh.', translation: 'Tôi tên là Linh.' },
    { de: 'ich bin', vi: 'tôi là', example: 'Ich bin Nam.', translation: 'Tôi là Nam.' },
    { de: 'ich komme aus', vi: 'tôi đến từ', example: 'Ich komme aus Vietnam.', translation: 'Tôi đến từ Việt Nam.' },
    { de: 'ich wohne in', vi: 'tôi sống ở', example: 'Ich wohne in Hanoi.', translation: 'Tôi sống ở Hà Nội.' },
    { de: 'ich spreche', vi: 'tôi nói (ngôn ngữ)', example: 'Ich spreche Vietnamesisch.', translation: 'Tôi nói tiếng Việt.' },
    { de: 'Deutsch', vi: 'tiếng Đức', example: 'Ich lerne Deutsch.', translation: 'Tôi học tiếng Đức.' },
    { de: 'Woher kommst du?', vi: 'Bạn đến từ đâu?', example: 'Woher kommst du? Ich komme aus Vietnam.', translation: 'Bạn đến từ đâu? Tôi đến từ Việt Nam.' },
    { de: 'Freut mich!', vi: 'Rất vui được gặp bạn!', example: 'Hallo, ich bin Mai. Freut mich!', translation: 'Chào, tôi là Mai. Rất vui được gặp bạn!' },
  ], [
    { prompt: 'Điền từ còn thiếu trong câu “Ich ___ Linh.”', options: ['heißt', 'heiße', 'heißen', 'heißt du'], answer: 'heiße', explanation: 'Động từ heißen chia với ich thành heiße.' },
    { prompt: '“Ich komme aus Vietnam.” nghĩa là gì?', options: ['Tôi sống ở Việt Nam.', 'Tôi học tiếng Việt.', 'Tôi đến từ Việt Nam.', 'Tôi đi Việt Nam.'], answer: 'Tôi đến từ Việt Nam.', explanation: 'kommen aus dùng để nói quê quán hoặc nơi xuất thân.' },
    { prompt: 'Câu nào hỏi “Bạn đến từ đâu?”', options: ['Wie geht es dir?', 'Wer ist das?', 'Wo wohnst du?', 'Woher kommst du?'], answer: 'Woher kommst du?', explanation: 'Woher hỏi về nguồn gốc hoặc điểm xuất phát.' },
    { prompt: 'Điền giới từ trong câu “Ich wohne ___ Berlin.”', options: ['aus', 'mit', 'in', 'für'], answer: 'in', explanation: 'wohnen in + tên thành phố chỉ nơi bạn sống.' },
  ]),
  topic('zahlen', 'Số đếm', 'Zahlen', 'Tập đếm và dùng số khi nói tuổi, giá hoặc số lượng.', [
    { de: 'eins', vi: 'một', example: 'Wir beginnen bei eins.', translation: 'Chúng ta bắt đầu từ số một.' },
    { de: 'zwei', vi: 'hai', example: 'Ich habe zwei Bücher.', translation: 'Tôi có hai quyển sách.' },
    { de: 'drei', vi: 'ba', example: 'Das kostet drei Euro.', translation: 'Cái này giá ba euro.' },
    { de: 'vier', vi: 'bốn', example: 'Wir sind zu viert. Es gibt vier Stühle.', translation: 'Chúng tôi có bốn người. Có bốn cái ghế.' },
    { de: 'fünf', vi: 'năm', example: 'Der Bus kommt in fünf Minuten.', translation: 'Xe buýt sẽ đến sau năm phút.' },
    { de: 'zehn', vi: 'mười', example: 'Ich habe zehn Euro.', translation: 'Tôi có mười euro.' },
    { de: 'zwanzig', vi: 'hai mươi', example: 'Ich bin zwanzig Jahre alt.', translation: 'Tôi hai mươi tuổi.' },
    { de: 'einundzwanzig', vi: 'hai mươi mốt', example: 'Das Ticket kostet einundzwanzig Euro.', translation: 'Vé có giá hai mươi mốt euro.' },
  ], [
    { prompt: '“Ich habe zwei Bücher.” nói tới bao nhiêu quyển sách?', options: ['Một', 'Ba', 'Hai', 'Bốn'], answer: 'Hai', explanation: 'zwei là số hai.' },
    { prompt: 'Từ nào tương ứng với số 20?', options: ['zehn', 'zwanzig', 'zwei', 'einundzwanzig'], answer: 'zwanzig', explanation: 'zwanzig là hai mươi, còn zehn là mười.' },
    { prompt: 'Nghe và chọn số bạn vừa nghe.', audio: 'fünf', options: ['3', '4', '5', '10'], answer: '5', explanation: 'fünf có nghĩa là năm.' },
    { prompt: 'Cách đọc số 21 là gì?', options: ['zwanzigeins', 'einsundzwanzig', 'zehnundzwanzig', 'einundzwanzig'], answer: 'einundzwanzig', explanation: 'Ở số 21, đọc hàng đơn vị trước hàng chục. Dạng dùng trong từ ghép là ein.' },
  ]),
  topic('familie', 'Gia đình', 'Familie', 'Gọi tên người thân và luyện mạo từ đi cùng danh từ.', [
    { de: 'Familie', article: 'die', plural: 'Familien', vi: 'gia đình', example: 'Meine Familie wohnt in Da Nang.', translation: 'Gia đình tôi sống ở Đà Nẵng.' },
    { de: 'Mutter', article: 'die', plural: 'Mütter', vi: 'mẹ', example: 'Meine Mutter heißt Hoa.', translation: 'Mẹ tôi tên là Hoa.' },
    { de: 'Vater', article: 'der', plural: 'Väter', vi: 'bố / cha', example: 'Mein Vater arbeitet heute.', translation: 'Hôm nay bố tôi đi làm.' },
    { de: 'Schwester', article: 'die', plural: 'Schwestern', vi: 'chị / em gái', example: 'Meine Schwester lernt Deutsch.', translation: 'Chị tôi học tiếng Đức.' },
    { de: 'Bruder', article: 'der', plural: 'Brüder', vi: 'anh / em trai', example: 'Mein Bruder wohnt in Berlin.', translation: 'Anh tôi sống ở Berlin.' },
    { de: 'Kind', article: 'das', plural: 'Kinder', vi: 'trẻ em / con', example: 'Das Kind spielt im Garten.', translation: 'Đứa trẻ chơi trong vườn.' },
    { de: 'Großmutter', article: 'die', plural: 'Großmütter', vi: 'bà', example: 'Meine Großmutter wohnt bei uns.', translation: 'Bà tôi sống cùng chúng tôi.' },
    { de: 'Großvater', article: 'der', plural: 'Großväter', vi: 'ông', example: 'Mein Großvater liest gern.', translation: 'Ông tôi thích đọc sách.' },
  ], [
    { prompt: 'Mạo từ nào đi với “Kind”?', options: ['der', 'die', 'das'], answer: 'das', explanation: 'Dạng số ít là das Kind. Số nhiều là die Kinder.' },
    { prompt: '“Meine Schwester” là ai?', options: ['Mẹ tôi', 'Chị hoặc em gái tôi', 'Anh hoặc em trai tôi', 'Bà tôi'], answer: 'Chị hoặc em gái tôi', explanation: 'Schwester nghĩa là chị gái hoặc em gái.' },
    { prompt: 'Điền vào câu “___ Vater arbeitet heute.”', options: ['Meine', 'Mein', 'Meinen', 'Meiner'], answer: 'Mein', explanation: 'Vater là danh từ giống đực. Dùng mein ở vị trí chủ ngữ.' },
    { prompt: 'Dạng số nhiều của “die Mutter” là gì?', options: ['die Muttern', 'die Mutters', 'die Mütter', 'die Mutter'], answer: 'die Mütter', explanation: 'Từ Mutter đổi u thành ü ở số nhiều.' },
  ]),
  topic('einkaufen', 'Mua sắm', 'Einkaufen', 'Hỏi giá, gọi món đơn giản và nói cách thanh toán.', [
    { de: 'Was kostet das?', vi: 'Cái này giá bao nhiêu?', example: 'Entschuldigung, was kostet das?', translation: 'Xin hỏi, cái này giá bao nhiêu?' },
    { de: 'ich möchte', vi: 'tôi muốn (lịch sự)', example: 'Ich möchte ein Brot, bitte.', translation: 'Tôi muốn một ổ bánh mì, làm ơn.' },
    { de: 'Brot', article: 'das', plural: 'Brote', vi: 'bánh mì', example: 'Das Brot kostet drei Euro.', translation: 'Ổ bánh mì giá ba euro.' },
    { de: 'Apfel', article: 'der', plural: 'Äpfel', vi: 'quả táo', example: 'Ich hätte gern zwei Äpfel.', translation: 'Tôi muốn hai quả táo.' },
    { de: 'Kasse', article: 'die', plural: 'Kassen', vi: 'quầy thanh toán', example: 'Die Kasse ist dort.', translation: 'Quầy thanh toán ở đằng kia.' },
    { de: 'bar', vi: 'bằng tiền mặt', example: 'Ich bezahle bar.', translation: 'Tôi trả bằng tiền mặt.' },
    { de: 'mit Karte', vi: 'bằng thẻ', example: 'Kann ich mit Karte bezahlen?', translation: 'Tôi có thể trả bằng thẻ không?' },
    { de: 'bitte', vi: 'làm ơn / xin mời', example: 'Ein Glas Wasser, bitte.', translation: 'Cho tôi một ly nước, làm ơn.' },
  ], [
    { prompt: 'Để hỏi giá một món đồ, bạn nói gì?', options: ['Was kostet das?', 'Woher kommst du?', 'Wie heißt du?', 'Wie geht es dir?'], answer: 'Was kostet das?', explanation: 'Động từ kosten dùng để nói giá của một thứ.' },
    { prompt: 'Điền vào câu “Ich möchte ___ Brot, bitte.”', options: ['einen', 'eine', 'ein', 'einer'], answer: 'ein', explanation: 'Brot là giống trung. Dạng Akkusativ của mạo từ không xác định vẫn là ein.' },
    { prompt: '“Ich bezahle bar.” nghĩa là gì?', options: ['Tôi thanh toán bằng thẻ.', 'Tôi trả bằng tiền mặt.', 'Tôi mua ở quán bar.', 'Tôi cần một túi.'], answer: 'Tôi trả bằng tiền mặt.', explanation: 'bar trong ngữ cảnh thanh toán có nghĩa là bằng tiền mặt.' },
    { prompt: 'Bạn muốn trả bằng thẻ. Hỏi thế nào?', options: ['Wo ist der Bahnhof?', 'Kann ich mit Karte bezahlen?', 'Wie viel Uhr ist es?', 'Ich bezahle bar.'], answer: 'Kann ich mit Karte bezahlen?', explanation: 'mit Karte bezahlen nghĩa là thanh toán bằng thẻ.' },
  ]),
];
