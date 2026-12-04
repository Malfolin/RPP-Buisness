// Все тексты интерфейса на трёх языках. На экране используются только ключи из этого файла.

import type { EffectKey, FieldKey, GroupKey, Industry, RatioKey, Status, Unit } from "./finance";

export type Lang = "ru" | "kk" | "en";
export const LANGS: { code: Lang; label: string }[] = [
  { code: "kk", label: "ҚАЗ" },
  { code: "ru", label: "РУС" },
  { code: "en", label: "ENG" },
];

type FieldText = { label: string; hint: string };
type RatioText = { name: string; what: string; formula: string };

export interface DictBase {
  langName: string;
  tagline: string;
  introTitle: string;
  introLead: string;
  introSteps: string[];

  dataTitle: string;
  unitsNote: string;
  companyLabel: string;
  companyPlaceholder: string;
  industryLabel: string;
  industries: Record<Industry, string>;

  samplesTitle: string;
  samplesNote: string;
  sampleTags: Record<"healthy" | "medium" | "weak", string>;

  importTitle: string;
  templateDownload: string;
  excelUpload: string;
  recognizeUpload: string;
  recognizeHint: string;
  recognizing: string;
  recognizedOk: string;
  recognizeFail: string;
  fileTooBig: string;
  excelOk: string;
  excelFail: string;

  balanceTitle: string;
  assetsTitle: string;
  passiveTitle: string;
  pnlTitle: string;
  fields: Record<FieldKey, FieldText>;

  currentAssetsTotal: string;
  totalAssets: string;
  totalPassive: string;
  balanceOk: string;
  balanceBad: string; // {diff}

  analyzeBtn: string;
  clearBtn: string;
  errNoAssets: string;
  errNoRevenue: string;
  errNotBalanced: string;

  resultTitle: string;
  editData: string;
  printBtn: string;
  zoneTitle: Record<Status, string>;
  zoneText: Record<Status, string>;
  zLabel: string;
  zScaleRed: string;
  zScaleYellow: string;
  zScaleGreen: string;
  zNoLiabilities: string;
  greenCount: string; // {n} {total}
  zParts: string;

  tableIndicator: string;
  tableValue: string;
  tableNorm: string;
  tableStatus: string;
  statusWord: Record<Status, string>;
  ratios: Record<RatioKey, RatioText>;

  aiTitle: string;
  aiSummary: string;
  aiStrengths: string;
  aiRisks: string;
  aiRecs: string;
  aiLoading: string;
  aiSourceAi: string;
  aiSourceRules: string;
  aiRetry: string;
  aiNone: string;

  chatTitle: string;
  chatLead: string;
  chatPlaceholder: string;
  chatSend: string;
  chatThinking: string;
  chatError: string;
  chatSuggestions: string[];
  chatYou: string;
  chatBot: string;

  footerMethod: string;
  footerDisclaimer: string;

  // Тексты для запасного заключения (когда ИИ недоступен)
  fbSummary: Record<Status, string>; // {company} {z} {n}
  fbStrength: string; // {name} {value}
  fbRisk: string; // {name} {value} {norm}
  fbNoStrengths: string;
  fbNoRisks: string;
  fbRecs: Record<RatioKey, string>;
  fbRecGeneral: string;
}

const ru: DictBase = {
  langName: "Русский",
  tagline: "анализ финансовой отчётности для малого бизнеса",
  introTitle: "Насколько устойчива ваша компания?",
  introLead:
    "Введите 12 строк из баланса и отчёта о прибылях. Сервис посчитает основные показатели, оценит риск банкротства по модели Альтмана и объяснит результат простыми словами.",
  introSteps: [
    "Заполните цифры, загрузите Excel или фото отчёта",
    "Получите оценку риска и показатели с цветовой меткой",
    "Прочитайте выводы ИИ и задайте вопросы по своему отчёту",
  ],

  dataTitle: "Данные компании",
  unitsNote: "Все суммы в тысячах тенге",
  companyLabel: "Название компании",
  companyPlaceholder: "например, ТОО «Ваша компания»",
  industryLabel: "Отрасль",
  industries: {
    trade: "Торговля",
    services: "Услуги",
    production: "Производство",
    construction: "Строительство",
    agriculture: "Сельское хозяйство",
    it: "IT",
    other: "Другое",
  },

  samplesTitle: "Попробовать на примере",
  samplesNote: "Вымышленные компании, цифры синтетические",
  sampleTags: {
    healthy: "устойчивое положение",
    medium: "есть слабые места",
    weak: "в зоне риска",
  },

  importTitle: "Загрузить из файла",
  templateDownload: "Скачать шаблон Excel",
  excelUpload: "Загрузить Excel",
  recognizeUpload: "Распознать отчёт (PDF или фото)",
  recognizeHint: "ИИ найдёт нужные строки в документе и заполнит форму",
  recognizing: "Распознаём документ...",
  recognizedOk: "Цифры перенесены из документа. Проверьте их перед анализом.",
  recognizeFail: "Не удалось распознать документ. Попробуйте другой файл или заполните форму вручную.",
  fileTooBig: "Файл больше 4 МБ. Уменьшите его или сделайте фото меньшего размера.",
  excelOk: "Данные загружены из Excel.",
  excelFail: "Не удалось прочитать файл. Используйте наш шаблон Excel.",

  balanceTitle: "Бухгалтерский баланс",
  assetsTitle: "Активы",
  passiveTitle: "Капитал и обязательства",
  pnlTitle: "Отчёт о прибылях и убытках",
  fields: {
    cash: { label: "Денежные средства", hint: "касса и счета в банке" },
    receivables: { label: "Дебиторская задолженность", hint: "сколько должны компании" },
    inventory: { label: "Запасы", hint: "товары, сырьё, материалы" },
    otherCurrent: { label: "Прочие оборотные активы", hint: "авансы выданные, НДС к возмещению и др." },
    nonCurrent: { label: "Долгосрочные активы", hint: "здания, оборудование, транспорт" },
    equity: { label: "Собственный капитал", hint: "итог раздела «Капитал»" },
    retainedEarnings: { label: "в т.ч. нераспределённая прибыль", hint: "накопленная прибыль, убыток со знаком минус" },
    longTermLiabilities: { label: "Долгосрочные обязательства", hint: "кредиты и займы больше года" },
    shortTermLiabilities: { label: "Краткосрочные обязательства", hint: "долги со сроком до года" },
    revenue: { label: "Выручка", hint: "доход от реализации за год" },
    operatingProfit: { label: "Операционная прибыль", hint: "до процентов и налога" },
    netProfit: { label: "Чистая прибыль", hint: "убыток со знаком минус" },
  },

  currentAssetsTotal: "Итого оборотные активы",
  totalAssets: "Итого активы",
  totalPassive: "Итого капитал и обязательства",
  balanceOk: "Баланс сходится",
  balanceBad: "Баланс не сходится, разница {diff}",

  analyzeBtn: "Провести анализ",
  clearBtn: "Очистить",
  errNoAssets: "Заполните активы: без них анализ невозможен.",
  errNoRevenue: "Укажите выручку за период.",
  errNotBalanced: "Активы не равны сумме капитала и обязательств. Проверьте цифры, иначе выводы будут неточными.",

  resultTitle: "Результат анализа",
  editData: "Изменить данные",
  printBtn: "Распечатать или сохранить в PDF",
  zoneTitle: {
    green: "Низкий риск",
    yellow: "Серая зона",
    red: "Высокий риск",
    na: "Недостаточно данных",
  },
  zoneText: {
    green: "По модели Альтмана компания финансово устойчива, вероятность банкротства низкая.",
    yellow: "Компания не в опасности прямо сейчас, но запас прочности небольшой. Ухудшение пары показателей может перевести её в зону риска.",
    red: "Признаки финансовой неустойчивости. Без изменений есть риск не справиться с долгами.",
    na: "Для расчёта индекса не хватает данных.",
  },
  zLabel: "Индекс Z'' (модель Альтмана)",
  zScaleRed: "риск",
  zScaleYellow: "серая зона",
  zScaleGreen: "устойчиво",
  zNoLiabilities: "У компании нет обязательств, поэтому риска банкротства по долгам нет.",
  greenCount: "{n} из {total} показателей в норме",
  zParts: "Из чего складывается индекс",

  tableIndicator: "Показатель",
  tableValue: "Значение",
  tableNorm: "Норма",
  tableStatus: "Оценка",
  statusWord: { green: "норма", yellow: "внимание", red: "риск", na: "нет данных" },
  ratios: {
    currentRatio: {
      name: "Текущая ликвидность",
      what: "хватит ли оборотных активов, чтобы закрыть долги на ближайший год",
      formula: "оборотные активы / краткосрочные обязательства",
    },
    quickRatio: {
      name: "Быстрая ликвидность",
      what: "то же, но без запасов, которые быстро не продашь",
      formula: "(оборотные активы - запасы) / краткосрочные обязательства",
    },
    cashRatio: {
      name: "Абсолютная ликвидность",
      what: "какую часть текущих долгов можно оплатить деньгами сегодня",
      formula: "денежные средства / краткосрочные обязательства",
    },
    autonomy: {
      name: "Коэффициент автономии",
      what: "какая доля имущества приобретена на собственные средства",
      formula: "собственный капитал / активы",
    },
    debtToEquity: {
      name: "Долговая нагрузка",
      what: "сколько тенге долга приходится на 1 тенге своего капитала",
      formula: "обязательства / собственный капитал",
    },
    ros: {
      name: "Рентабельность продаж",
      what: "сколько чистой прибыли остаётся со 100 тенге выручки",
      formula: "чистая прибыль / выручка",
    },
    roa: {
      name: "Рентабельность активов",
      what: "сколько прибыли приносит имущество компании",
      formula: "чистая прибыль / активы",
    },
  },

  aiTitle: "Выводы и рекомендации",
  aiSummary: "Общий вывод",
  aiStrengths: "Сильные стороны",
  aiRisks: "Риски",
  aiRecs: "Что сделать",
  aiLoading: "ИИ готовит заключение по показателям...",
  aiSourceAi: "Текст подготовлен ИИ (Google Gemini) на основе рассчитанных показателей. Сами показатели посчитаны по формулам, без ИИ.",
  aiSourceRules: "ИИ сейчас недоступен, поэтому выводы собраны по правилам из рассчитанных показателей.",
  aiRetry: "Запросить заключение ИИ ещё раз",
  aiNone: "нет",

  chatTitle: "Спросить про свой отчёт",
  chatLead: "ИИ видит ваши цифры и показатели. Задайте вопрос своими словами.",
  chatPlaceholder: "Например: что будет, если я возьму кредит на 10 млн?",
  chatSend: "Отправить",
  chatThinking: "Думает...",
  chatError: "Не удалось получить ответ. Попробуйте ещё раз через минуту.",
  chatSuggestions: [
    "Почему у меня такая оценка риска?",
    "Что исправить в первую очередь?",
    "Дадут ли мне кредит с такими показателями?",
  ],
  chatYou: "Вы",
  chatBot: "RPP Business",

  footerMethod:
    "Методика: коэффициенты ликвидности, финансовой устойчивости и рентабельности; итоговая оценка по Z''-модели Альтмана (1995) для непубличных компаний: Z'' = 6,56·X1 + 3,26·X2 + 6,72·X3 + 1,05·X4.",
  footerDisclaimer:
    "Результат носит справочный характер и не заменяет аудит или консультацию специалиста. Введённые данные не сохраняются.",

  fbSummary: {
    green: "{company}: индекс Z'' равен {z}, это зона низкого риска. В норме {n} из 7 показателей.",
    yellow: "{company}: индекс Z'' равен {z}, это серая зона. В норме {n} из 7 показателей, остальные требуют внимания.",
    red: "{company}: индекс Z'' равен {z}, это зона высокого риска. В норме {n} из 7 показателей.",
    na: "{company}: для итоговой оценки не хватает данных. В норме {n} из 7 показателей.",
  },
  fbStrength: "{name}: {value}, в пределах нормы",
  fbRisk: "{name}: {value} при норме {norm}",
  fbNoStrengths: "Ни один показатель пока не в норме.",
  fbNoRisks: "Существенных рисков по показателям не видно.",
  fbRecs: {
    currentRatio: "Сократите краткосрочные долги или переведите часть кредитов в долгосрочные, чтобы оборотных активов хватало на текущие платежи.",
    quickRatio: "Уменьшите запасы до нужного уровня и ускорьте возврат дебиторской задолженности.",
    cashRatio: "Держите денежный резерв хотя бы на 20% текущих обязательств: это защита от кассового разрыва.",
    autonomy: "Увеличивайте собственный капитал: оставляйте прибыль в бизнесе, а не выводите её полностью.",
    debtToEquity: "Не берите новые займы, пока долговая нагрузка выше нормы. Сначала погасите самые дорогие кредиты.",
    ros: "Проверьте себестоимость и цены: возможно, часть товаров или услуг продаётся почти без наценки.",
    roa: "Найдите активы, которые не приносят дохода (простаивающее оборудование, лишние запасы), и продайте или задействуйте их.",
  },
  fbRecGeneral: "Повторяйте анализ каждый квартал, чтобы вовремя заметить ухудшение показателей.",
};

const kk: DictBase = {
  langName: "Қазақша",
  tagline: "шағын бизнеске арналған қаржылық есептілікті талдау",
  introTitle: "Компанияңыз қаншалықты тұрақты?",
  introLead:
    "Баланс пен пайда туралы есептен 12 жолды енгізіңіз. Сервис негізгі көрсеткіштерді есептейді, Альтман моделі бойынша банкроттық тәуекелін бағалайды және нәтижені қарапайым тілмен түсіндіреді.",
  introSteps: [
    "Сандарды енгізіңіз, Excel немесе есептің фотосын жүктеңіз",
    "Тәуекел бағасын және түспен белгіленген көрсеткіштерді алыңыз",
    "ЖИ қорытындысын оқып, өз есебіңіз бойынша сұрақ қойыңыз",
  ],

  dataTitle: "Компания деректері",
  unitsNote: "Барлық сомалар мың теңгемен",
  companyLabel: "Компания атауы",
  companyPlaceholder: "мысалы, «Сіздің компания» ЖШС",
  industryLabel: "Сала",
  industries: {
    trade: "Сауда",
    services: "Қызмет көрсету",
    production: "Өндіріс",
    construction: "Құрылыс",
    agriculture: "Ауыл шаруашылығы",
    it: "IT",
    other: "Басқа",
  },

  samplesTitle: "Мысалмен көру",
  samplesNote: "Ойдан шығарылған компаниялар, сандар синтетикалық",
  sampleTags: {
    healthy: "тұрақты жағдай",
    medium: "әлсіз тұстары бар",
    weak: "тәуекел аймағында",
  },

  importTitle: "Файлдан жүктеу",
  templateDownload: "Excel үлгісін жүктеп алу",
  excelUpload: "Excel жүктеу",
  recognizeUpload: "Есепті тану (PDF немесе фото)",
  recognizeHint: "ЖИ құжаттан қажетті жолдарды тауып, форманы толтырады",
  recognizing: "Құжат танылуда...",
  recognizedOk: "Сандар құжаттан көшірілді. Талдау алдында оларды тексеріңіз.",
  recognizeFail: "Құжатты тану мүмкін болмады. Басқа файлды көріңіз немесе форманы қолмен толтырыңыз.",
  fileTooBig: "Файл 4 МБ-тан үлкен. Оны кішірейтіңіз немесе кішірек фото жасаңыз.",
  excelOk: "Деректер Excel-ден жүктелді.",
  excelFail: "Файлды оқу мүмкін болмады. Біздің Excel үлгісін пайдаланыңыз.",

  balanceTitle: "Бухгалтерлік баланс",
  assetsTitle: "Активтер",
  passiveTitle: "Капитал және міндеттемелер",
  pnlTitle: "Пайда мен залал туралы есеп",
  fields: {
    cash: { label: "Ақша қаражаты", hint: "касса және банктегі шоттар" },
    receivables: { label: "Дебиторлық берешек", hint: "компанияға қанша қарыз" },
    inventory: { label: "Қорлар", hint: "тауарлар, шикізат, материалдар" },
    otherCurrent: { label: "Басқа ағымдағы активтер", hint: "берілген аванстар, өтелетін ҚҚС және т.б." },
    nonCurrent: { label: "Ұзақ мерзімді активтер", hint: "ғимараттар, жабдықтар, көлік" },
    equity: { label: "Меншікті капитал", hint: "«Капитал» бөлімінің қорытындысы" },
    retainedEarnings: { label: "оның ішінде бөлінбеген пайда", hint: "жинақталған пайда, залал минус таңбасымен" },
    longTermLiabilities: { label: "Ұзақ мерзімді міндеттемелер", hint: "бір жылдан ұзақ кредиттер мен қарыздар" },
    shortTermLiabilities: { label: "Қысқа мерзімді міндеттемелер", hint: "мерзімі бір жылға дейінгі қарыздар" },
    revenue: { label: "Түсім", hint: "жылдағы сатудан түскен табыс" },
    operatingProfit: { label: "Операциялық пайда", hint: "пайыздар мен салыққа дейін" },
    netProfit: { label: "Таза пайда", hint: "залал минус таңбасымен" },
  },

  currentAssetsTotal: "Ағымдағы активтер жиыны",
  totalAssets: "Активтер жиыны",
  totalPassive: "Капитал мен міндеттемелер жиыны",
  balanceOk: "Баланс сәйкес келеді",
  balanceBad: "Баланс сәйкес келмейді, айырма {diff}",

  analyzeBtn: "Талдау жасау",
  clearBtn: "Тазалау",
  errNoAssets: "Активтерді толтырыңыз: оларсыз талдау мүмкін емес.",
  errNoRevenue: "Кезеңдегі түсімді көрсетіңіз.",
  errNotBalanced: "Активтер капитал мен міндеттемелер сомасына тең емес. Сандарды тексеріңіз, әйтпесе қорытынды дәл болмайды.",

  resultTitle: "Талдау нәтижесі",
  editData: "Деректерді өзгерту",
  printBtn: "Басып шығару немесе PDF-ке сақтау",
  zoneTitle: {
    green: "Тәуекел төмен",
    yellow: "Сұр аймақ",
    red: "Тәуекел жоғары",
    na: "Деректер жеткіліксіз",
  },
  zoneText: {
    green: "Альтман моделі бойынша компания қаржылық тұрғыдан тұрақты, банкроттық ықтималдығы төмен.",
    yellow: "Компания қазір қауіпте емес, бірақ беріктік қоры аз. Бірнеше көрсеткіш нашарласа, ол тәуекел аймағына өтуі мүмкін.",
    red: "Қаржылық тұрақсыздық белгілері бар. Өзгеріс болмаса, қарыздарды өтей алмау қаупі бар.",
    na: "Индексті есептеуге деректер жетпейді.",
  },
  zLabel: "Z'' индексі (Альтман моделі)",
  zScaleRed: "тәуекел",
  zScaleYellow: "сұр аймақ",
  zScaleGreen: "тұрақты",
  zNoLiabilities: "Компанияның міндеттемелері жоқ, сондықтан қарыз бойынша банкроттық тәуекелі жоқ.",
  greenCount: "Қалыпты көрсеткіштер: {n} / {total}",
  zParts: "Индекс неден құралады",

  tableIndicator: "Көрсеткіш",
  tableValue: "Мәні",
  tableNorm: "Норма",
  tableStatus: "Баға",
  statusWord: { green: "қалыпты", yellow: "назар аударыңыз", red: "тәуекел", na: "дерек жоқ" },
  ratios: {
    currentRatio: {
      name: "Ағымдағы өтімділік",
      what: "жақын жылдағы қарыздарды жабуға ағымдағы активтер жете ме",
      formula: "ағымдағы активтер / қысқа мерзімді міндеттемелер",
    },
    quickRatio: {
      name: "Жедел өтімділік",
      what: "дәл солай, бірақ тез сатылмайтын қорларсыз",
      formula: "(ағымдағы активтер - қорлар) / қысқа мерзімді міндеттемелер",
    },
    cashRatio: {
      name: "Абсолютті өтімділік",
      what: "ағымдағы қарыздардың қандай бөлігін бүгін ақшамен төлеуге болады",
      formula: "ақша қаражаты / қысқа мерзімді міндеттемелер",
    },
    autonomy: {
      name: "Дербестік коэффициенті",
      what: "мүліктің қандай үлесі өз қаражатына алынған",
      formula: "меншікті капитал / активтер",
    },
    debtToEquity: {
      name: "Қарыз жүктемесі",
      what: "өз капиталының 1 теңгесіне қанша теңге қарыз келеді",
      formula: "міндеттемелер / меншікті капитал",
    },
    ros: {
      name: "Сату рентабельділігі",
      what: "100 теңге түсімнен қанша таза пайда қалады",
      formula: "таза пайда / түсім",
    },
    roa: {
      name: "Активтер рентабельділігі",
      what: "компания мүлкі қанша пайда әкеледі",
      formula: "таза пайда / активтер",
    },
  },

  aiTitle: "Қорытынды және ұсыныстар",
  aiSummary: "Жалпы қорытынды",
  aiStrengths: "Күшті жақтары",
  aiRisks: "Тәуекелдер",
  aiRecs: "Не істеу керек",
  aiLoading: "ЖИ көрсеткіштер бойынша қорытынды дайындауда...",
  aiSourceAi: "Мәтінді есептелген көрсеткіштер негізінде ЖИ (Google Gemini) дайындады. Көрсеткіштердің өзі ЖИ-сіз, формулалар бойынша есептелген.",
  aiSourceRules: "ЖИ қазір қолжетімсіз, сондықтан қорытынды есептелген көрсеткіштерден ережелер бойынша жиналды.",
  aiRetry: "ЖИ қорытындысын қайта сұрау",
  aiNone: "жоқ",

  chatTitle: "Өз есебіңіз туралы сұрау",
  chatLead: "ЖИ сіздің сандарыңыз бен көрсеткіштеріңізді көреді. Сұрағыңызды өз сөзіңізбен жазыңыз.",
  chatPlaceholder: "Мысалы: 10 млн кредит алсам не болады?",
  chatSend: "Жіберу",
  chatThinking: "Ойлануда...",
  chatError: "Жауап алу мүмкін болмады. Бір минуттан кейін қайталап көріңіз.",
  chatSuggestions: [
    "Неге менің тәуекел бағам осындай?",
    "Ең алдымен нені түзету керек?",
    "Осындай көрсеткіштермен маған кредит бере ме?",
  ],
  chatYou: "Сіз",
  chatBot: "RPP Business",

  footerMethod:
    "Әдістеме: өтімділік, қаржылық тұрақтылық және рентабельділік коэффициенттері; қорытынды баға жария емес компанияларға арналған Альтманның Z''-моделі (1995) бойынша: Z'' = 6,56·X1 + 3,26·X2 + 6,72·X3 + 1,05·X4.",
  footerDisclaimer:
    "Нәтиже анықтамалық сипатта және аудитті немесе маман кеңесін алмастырмайды. Енгізілген деректер сақталмайды.",

  fbSummary: {
    green: "{company}: Z'' индексі {z}, бұл тәуекелі төмен аймақ. Қалыпты көрсеткіштер: {n} / 7.",
    yellow: "{company}: Z'' индексі {z}, бұл сұр аймақ. Қалыпты көрсеткіштер: {n} / 7, қалғандары назар аударуды қажет етеді.",
    red: "{company}: Z'' индексі {z}, бұл тәуекелі жоғары аймақ. Қалыпты көрсеткіштер: {n} / 7.",
    na: "{company}: қорытынды баға үшін деректер жетпейді. Қалыпты көрсеткіштер: {n} / 7.",
  },
  fbStrength: "{name}: {value}, норма шегінде",
  fbRisk: "{name}: {value}, норма {norm}",
  fbNoStrengths: "Әзірге бірде-бір көрсеткіш қалыпты емес.",
  fbNoRisks: "Көрсеткіштер бойынша елеулі тәуекелдер байқалмайды.",
  fbRecs: {
    currentRatio: "Қысқа мерзімді қарыздарды азайтыңыз немесе кредиттердің бір бөлігін ұзақ мерзімдіге ауыстырыңыз, сонда ағымдағы активтер күнделікті төлемдерге жетеді.",
    quickRatio: "Қорларды қажетті деңгейге дейін азайтып, дебиторлық берешекті тезірек қайтарыңыз.",
    cashRatio: "Ағымдағы міндеттемелердің кемінде 20%-ы көлемінде ақша резервін ұстаңыз: бұл кассалық алшақтықтан қорғайды.",
    autonomy: "Меншікті капиталды арттырыңыз: пайданы толық шығармай, бизнесте қалдырыңыз.",
    debtToEquity: "Қарыз жүктемесі нормадан жоғары болғанда жаңа қарыз алмаңыз. Алдымен ең қымбат кредиттерді өтеңіз.",
    ros: "Өзіндік құн мен бағаларды тексеріңіз: кейбір тауарлар немесе қызметтер үстемесіз дерлік сатылуы мүмкін.",
    roa: "Табыс әкелмейтін активтерді (тұрып қалған жабдық, артық қорлар) тауып, оларды сатыңыз немесе іске қосыңыз.",
  },
  fbRecGeneral: "Көрсеткіштердің нашарлауын уақытында байқау үшін талдауды әр тоқсан сайын қайталаңыз.",
};

const en: DictBase = {
  langName: "English",
  tagline: "financial statement analysis for small business",
  introTitle: "How financially stable is your company?",
  introLead:
    "Enter 12 lines from the balance sheet and income statement. The service calculates the key ratios, estimates bankruptcy risk with the Altman model and explains the result in plain language.",
  introSteps: [
    "Enter the figures, upload Excel or a photo of the statement",
    "Get a risk rating and colour-coded ratios",
    "Read the AI conclusions and ask questions about your statement",
  ],

  dataTitle: "Company data",
  unitsNote: "All amounts in thousands of tenge",
  companyLabel: "Company name",
  companyPlaceholder: "e.g. Your Company LLP",
  industryLabel: "Industry",
  industries: {
    trade: "Trade",
    services: "Services",
    production: "Manufacturing",
    construction: "Construction",
    agriculture: "Agriculture",
    it: "IT",
    other: "Other",
  },

  samplesTitle: "Try a sample",
  samplesNote: "Fictional companies, synthetic figures",
  sampleTags: {
    healthy: "stable position",
    medium: "some weak spots",
    weak: "in the risk zone",
  },

  importTitle: "Load from file",
  templateDownload: "Download Excel template",
  excelUpload: "Upload Excel",
  recognizeUpload: "Read a statement (PDF or photo)",
  recognizeHint: "AI finds the required lines in the document and fills in the form",
  recognizing: "Reading the document...",
  recognizedOk: "Figures were taken from the document. Please check them before the analysis.",
  recognizeFail: "Could not read the document. Try another file or fill in the form manually.",
  fileTooBig: "The file is larger than 4 MB. Please reduce it or take a smaller photo.",
  excelOk: "Data loaded from Excel.",
  excelFail: "Could not read the file. Please use our Excel template.",

  balanceTitle: "Balance sheet",
  assetsTitle: "Assets",
  passiveTitle: "Equity and liabilities",
  pnlTitle: "Income statement",
  fields: {
    cash: { label: "Cash", hint: "cash on hand and bank accounts" },
    receivables: { label: "Accounts receivable", hint: "what customers owe the company" },
    inventory: { label: "Inventory", hint: "goods, raw materials, supplies" },
    otherCurrent: { label: "Other current assets", hint: "advances paid, VAT recoverable, etc." },
    nonCurrent: { label: "Non-current assets", hint: "buildings, equipment, vehicles" },
    equity: { label: "Equity", hint: "total of the equity section" },
    retainedEarnings: { label: "incl. retained earnings", hint: "accumulated profit, a loss with a minus sign" },
    longTermLiabilities: { label: "Long-term liabilities", hint: "loans due in more than a year" },
    shortTermLiabilities: { label: "Current liabilities", hint: "debts due within a year" },
    revenue: { label: "Revenue", hint: "sales income for the year" },
    operatingProfit: { label: "Operating profit", hint: "before interest and tax" },
    netProfit: { label: "Net profit", hint: "a loss with a minus sign" },
  },

  currentAssetsTotal: "Total current assets",
  totalAssets: "Total assets",
  totalPassive: "Total equity and liabilities",
  balanceOk: "The balance sheet balances",
  balanceBad: "The balance sheet does not balance, difference {diff}",

  analyzeBtn: "Run analysis",
  clearBtn: "Clear",
  errNoAssets: "Please fill in the assets: the analysis is impossible without them.",
  errNoRevenue: "Please enter revenue for the period.",
  errNotBalanced: "Assets do not equal equity plus liabilities. Check the figures, otherwise the conclusions will be inaccurate.",

  resultTitle: "Analysis result",
  editData: "Edit data",
  printBtn: "Print or save as PDF",
  zoneTitle: {
    green: "Low risk",
    yellow: "Grey zone",
    red: "High risk",
    na: "Not enough data",
  },
  zoneText: {
    green: "According to the Altman model the company is financially stable, the probability of bankruptcy is low.",
    yellow: "The company is not in danger right now, but its safety margin is small. A drop in a couple of ratios could move it into the risk zone.",
    red: "There are signs of financial instability. Without changes the company may fail to cover its debts.",
    na: "There is not enough data to calculate the index.",
  },
  zLabel: "Z'' score (Altman model)",
  zScaleRed: "risk",
  zScaleYellow: "grey zone",
  zScaleGreen: "stable",
  zNoLiabilities: "The company has no liabilities, so there is no debt-driven bankruptcy risk.",
  greenCount: "{n} of {total} ratios within the norm",
  zParts: "What the score is made of",

  tableIndicator: "Ratio",
  tableValue: "Value",
  tableNorm: "Norm",
  tableStatus: "Rating",
  statusWord: { green: "normal", yellow: "watch", red: "risk", na: "no data" },
  ratios: {
    currentRatio: {
      name: "Current ratio",
      what: "whether current assets cover debts due within a year",
      formula: "current assets / current liabilities",
    },
    quickRatio: {
      name: "Quick ratio",
      what: "the same, but without inventory that cannot be sold quickly",
      formula: "(current assets - inventory) / current liabilities",
    },
    cashRatio: {
      name: "Cash ratio",
      what: "what share of current debts can be paid with cash today",
      formula: "cash / current liabilities",
    },
    autonomy: {
      name: "Equity ratio",
      what: "what share of the assets was financed with own funds",
      formula: "equity / total assets",
    },
    debtToEquity: {
      name: "Debt to equity",
      what: "how many tenge of debt fall on 1 tenge of equity",
      formula: "liabilities / equity",
    },
    ros: {
      name: "Return on sales",
      what: "how much net profit remains from 100 tenge of revenue",
      formula: "net profit / revenue",
    },
    roa: {
      name: "Return on assets",
      what: "how much profit the company's assets generate",
      formula: "net profit / total assets",
    },
  },

  aiTitle: "Conclusions and recommendations",
  aiSummary: "Summary",
  aiStrengths: "Strengths",
  aiRisks: "Risks",
  aiRecs: "What to do",
  aiLoading: "AI is preparing the conclusion...",
  aiSourceAi: "This text was written by AI (Google Gemini) from the calculated ratios. The ratios themselves are calculated by formulas, without AI.",
  aiSourceRules: "AI is unavailable right now, so the conclusions were assembled by rules from the calculated ratios.",
  aiRetry: "Request the AI conclusion again",
  aiNone: "none",

  chatTitle: "Ask about your statement",
  chatLead: "The AI sees your figures and ratios. Ask a question in your own words.",
  chatPlaceholder: "For example: what happens if I take a 10 million loan?",
  chatSend: "Send",
  chatThinking: "Thinking...",
  chatError: "Could not get a reply. Please try again in a minute.",
  chatSuggestions: [
    "Why did I get this risk rating?",
    "What should I fix first?",
    "Will a bank lend to me with these ratios?",
  ],
  chatYou: "You",
  chatBot: "RPP Business",

  footerMethod:
    "Method: liquidity, financial stability and profitability ratios; the overall rating uses Altman's Z''-model (1995) for private companies: Z'' = 6.56·X1 + 3.26·X2 + 6.72·X3 + 1.05·X4.",
  footerDisclaimer:
    "The result is for reference only and does not replace an audit or professional advice. Entered data is not stored.",

  fbSummary: {
    green: "{company}: the Z'' score is {z}, which is the low-risk zone. {n} of 7 ratios are within the norm.",
    yellow: "{company}: the Z'' score is {z}, which is the grey zone. {n} of 7 ratios are within the norm, the rest need attention.",
    red: "{company}: the Z'' score is {z}, which is the high-risk zone. {n} of 7 ratios are within the norm.",
    na: "{company}: there is not enough data for an overall rating. {n} of 7 ratios are within the norm.",
  },
  fbStrength: "{name}: {value}, within the norm",
  fbRisk: "{name}: {value} against a norm of {norm}",
  fbNoStrengths: "No ratio is within the norm yet.",
  fbNoRisks: "No significant risks are visible in the ratios.",
  fbRecs: {
    currentRatio: "Reduce short-term debt or refinance part of it into long-term loans so that current assets cover upcoming payments.",
    quickRatio: "Bring inventory down to the level you actually need and collect receivables faster.",
    cashRatio: "Keep a cash reserve of at least 20% of current liabilities to protect against cash gaps.",
    autonomy: "Grow equity: keep part of the profit in the business instead of paying it all out.",
    debtToEquity: "Avoid new borrowing while debt to equity is above the norm. Repay the most expensive loans first.",
    ros: "Review costs and prices: some products or services may be sold with almost no margin.",
    roa: "Find assets that bring no income (idle equipment, excess stock) and sell or put them to use.",
  },
  fbRecGeneral: "Repeat the analysis every quarter to notice a decline early.",
};

export interface DictV2 {
  tabs: Record<"data" | "result" | "stress" | "method", string>;
  yearsLabel: string;
  lastYearLabel: string;
  unitLabel: string;
  units: Record<Unit, string>;
  unitShort: Record<Unit, string>;
  groups: Record<GroupKey, string>;
  groupAllGreen: string;
  groupWorst: string; // {name} {value} {norm}
  dashZ: string; // {year}
  byYears: string;
  byYearsHint: string;
  chartTitle: string;
  chartRevenue: string;
  chartNet: string;
  aiDynamics: string;
  confirmHint: string;
  confirmBtn: string;
  needConfirm: string;
  noResult: string;
  stressTitle: string;
  stressLead: string;
  stressRevenue: string;
  stressCosts: string;
  stressBase: string;
  stressAfter: string;
  stressOp: string;
  stressNet: string;
  stressNote: string;
  stressBreakeven: string; // {pct}
  stressLoss: string;
  stressReset: string;
  method: { title: string; sections: { title: string; text: string }[] };
  effects: Record<EffectKey, string>; // {amount} {from} {to}
  fbDynamics: string; // {from} {to} {rev} {np0} {np1} {unit}
  printTitle: string;
  printInputs: string;
  printGenerated: string;
}

export type Dict = DictBase & DictV2;

const ru2: DictV2 & Partial<DictBase> = {
  printBtn: "Скачать PDF-отчёт",
  tagline: "финансовый анализ для малого бизнеса",
  tabs: { data: "Данные", result: "Результат", stress: "Стресс-тест", method: "Методика" },
  yearsLabel: "Сколько лет",
  lastYearLabel: "Последний год",
  unitLabel: "Единицы в отчёте",
  units: { tenge: "тенге", thousand: "тысячи тенге", million: "миллионы тенге" },
  unitShort: { tenge: "тг", thousand: "тыс. тг", million: "млн тг" },
  groups: { liquidity: "Ликвидность", stability: "Устойчивость", profitability: "Рентабельность" },
  groupAllGreen: "Все показатели группы в норме",
  groupWorst: "{name}: {value} при норме {norm}",
  dashZ: "Индекс Z'' Альтмана, {year}",
  byYears: "Показатели по годам",
  byYearsHint: "значение · норма · оценка за последний год",
  chartTitle: "Выручка и чистая прибыль",
  chartRevenue: "выручка",
  chartNet: "чистая прибыль",
  aiDynamics: "Динамика",
  confirmHint: "ИИ заполнил подсвеченные поля. Сверьте их с документом, исправьте при необходимости и нажмите «Данные верны».",
  confirmBtn: "Данные верны",
  needConfirm: "Сначала проверьте распознанные данные и нажмите «Данные верны».",
  noResult: "Сначала заполните данные или выберите пример и нажмите «Провести анализ».",
  stressTitle: "Стресс-тест",
  stressLead: "Что будет с прибылью и риском, если выручка или расходы изменятся. Расчёт по последнему году.",
  stressRevenue: "Изменение выручки",
  stressCosts: "Изменение расходов",
  stressBase: "Сейчас",
  stressAfter: "После изменений",
  stressOp: "Операционная прибыль",
  stressNet: "Чистая прибыль",
  stressNote: "Упрощённая модель: расходы = выручка минус операционная прибыль; баланс не меняется; налоги не учитываются.",
  stressBreakeven: "При нынешних расходах выручка может снизиться на {pct}, прежде чем операционная прибыль станет нулевой.",
  stressLoss: "Компания уже работает с операционным убытком.",
  stressReset: "Сбросить",
  method: {
    title: "Методика расчёта",
    sections: [
      { title: "Исходные данные", text: "12 строк баланса и отчёта о прибылях и убытках за 1-3 года. Суммы приводятся к тысячам тенге. Сервис проверяет, что активы равны сумме капитала и обязательств, допуская расхождение до 0,5% на округление." },
      { title: "Показатели", text: "Текущая ликвидность = оборотные активы / краткосрочные обязательства (норма ≥ 1,5). Быстрая ликвидность = (оборотные активы - запасы) / краткосрочные обязательства (≥ 1). Абсолютная ликвидность = денежные средства / краткосрочные обязательства (≥ 0,2). Коэффициент автономии = собственный капитал / активы (≥ 0,5). Долговая нагрузка = обязательства / собственный капитал (≤ 1). Рентабельность продаж = чистая прибыль / выручка (≥ 5%). Рентабельность активов = чистая прибыль / активы (≥ 5%). Жёлтая зона: текущая 1-1,5; быстрая 0,7-1; абсолютная 0,1-0,2; автономия 0,3-0,5; долговая нагрузка 1-2; рентабельность 0-5%. Пороги - общепринятые ориентиры финансового анализа, нормальные значения зависят от отрасли." },
      { title: "Особые случаи", text: "При делении на ноль показатель не считается и помечается «нет данных». При нулевом или отрицательном собственном капитале долговая нагрузка сразу получает оценку «риск». Убыток и непокрытый убыток вводятся со знаком минус." },
      { title: "Группы", text: "Ликвидность (3 показателя), устойчивость (2) и рентабельность (2). Группа красная, если половина или больше её показателей в красной зоне; жёлтая, если есть хотя бы один красный или жёлтый показатель; иначе зелёная." },
      { title: "Модель Альтмана", text: "Z'' = 6,56·X1 + 3,26·X2 + 6,72·X3 + 1,05·X4 - модификация 1995 года для непубличных компаний и развивающихся рынков, не требует рыночной стоимости акций. X1 = (оборотные активы - краткосрочные обязательства) / активы; X2 = нераспределённая прибыль / активы; X3 = операционная прибыль / активы; X4 = собственный капитал / обязательства. Выше 2,6 - низкий риск, 1,1-2,6 - серая зона, ниже 1,1 - высокий риск. Это статистическая оценка финансового риска, а не гарантированный прогноз банкротства." },
      { title: "Расчётный эффект действий", text: "Сервис сам считает эффект типовых мер: перевод части краткосрочного долга в долгосрочный (до достижения текущей ликвидности 1,5), возврат 30% дебиторской задолженности, сокращение запасов на 20% с погашением долга, снижение расходов на 5%. Эффект показывает изменение одного показателя при прочих равных." },
      { title: "Роль ИИ", text: "Google Gemini распознаёт PDF и фото отчётности (результат проверяет пользователь), пишет заключение и отвечает в чате. Все цифры и оценки считает код по формулам выше; ИИ получает их готовыми и не пересчитывает. Если ИИ недоступен, заключение собирается по правилам." },
      { title: "Данные", text: "Введённые данные не сохраняются на сервере. Компании в примерах вымышлены, их цифры синтетические." },
    ],
  },
  effects: {
    refinance: "Перевести {amount} краткосрочного долга в долгосрочный: текущая ликвидность {from} → {to}.",
    collect: "Вернуть 30% дебиторской задолженности ({amount}): абсолютная ликвидность {from} → {to}.",
    inventory: "Сократить запасы на {amount} и погасить этой суммой краткосрочный долг: быстрая ликвидность {from} → {to}.",
    costs: "Снизить расходы на 5% ({amount}): рентабельность продаж {from} → {to} (без учёта налогов).",
  },
  fbDynamics: "С {from} по {to} год выручка изменилась на {rev}, чистая прибыль: {np0} → {np1} {unit}.",
  printTitle: "Финансовое заключение",
  printInputs: "Исходные данные",
  printGenerated: "Сформировано в RPP Business",
};

const kk2: DictV2 & Partial<DictBase> = {
  printBtn: "PDF-есепті жүктеп алу",
  tagline: "шағын бизнеске арналған қаржылық талдау",
  tabs: { data: "Деректер", result: "Нәтиже", stress: "Стресс-тест", method: "Әдістеме" },
  yearsLabel: "Неше жыл",
  lastYearLabel: "Соңғы жыл",
  unitLabel: "Есептегі бірліктер",
  units: { tenge: "теңге", thousand: "мың теңге", million: "миллион теңге" },
  unitShort: { tenge: "тг", thousand: "мың тг", million: "млн тг" },
  groups: { liquidity: "Өтімділік", stability: "Тұрақтылық", profitability: "Рентабельділік" },
  groupAllGreen: "Топтың барлық көрсеткіштері қалыпты",
  groupWorst: "{name}: {value}, норма {norm}",
  dashZ: "Альтманның Z'' индексі, {year}",
  byYears: "Жылдар бойынша көрсеткіштер",
  byYearsHint: "мәні · норма · соңғы жылдың бағасы",
  chartTitle: "Түсім және таза пайда",
  chartRevenue: "түсім",
  chartNet: "таза пайда",
  aiDynamics: "Динамика",
  confirmHint: "ЖИ белгіленген өрістерді толтырды. Оларды құжатпен салыстырып, қажет болса түзетіп, «Деректер дұрыс» батырмасын басыңыз.",
  confirmBtn: "Деректер дұрыс",
  needConfirm: "Алдымен танылған деректерді тексеріп, «Деректер дұрыс» батырмасын басыңыз.",
  noResult: "Алдымен деректерді толтырыңыз немесе мысалды таңдап, «Талдау жасау» батырмасын басыңыз.",
  stressTitle: "Стресс-тест",
  stressLead: "Түсім немесе шығыстар өзгерсе, пайда мен тәуекелге не болады. Есеп соңғы жыл бойынша.",
  stressRevenue: "Түсімнің өзгеруі",
  stressCosts: "Шығыстардың өзгеруі",
  stressBase: "Қазір",
  stressAfter: "Өзгерістен кейін",
  stressOp: "Операциялық пайда",
  stressNet: "Таза пайда",
  stressNote: "Жеңілдетілген модель: шығыстар = түсім минус операциялық пайда; баланс өзгермейді; салықтар ескерілмейді.",
  stressBreakeven: "Қазіргі шығыстар кезінде операциялық пайда нөлге жеткенге дейін түсім {pct} төмендей алады.",
  stressLoss: "Компания қазірдің өзінде операциялық залалмен жұмыс істеп тұр.",
  stressReset: "Қалпына келтіру",
  method: {
    title: "Есептеу әдістемесі",
    sections: [
      { title: "Бастапқы деректер", text: "1-3 жылғы баланс пен пайда мен залал туралы есептің 12 жолы. Сомалар мың теңгеге келтіріледі. Сервис активтердің капитал мен міндеттемелер сомасына тең екенін тексереді, дөңгелектеу үшін 0,5%-ке дейін айырмаға жол береді." },
      { title: "Көрсеткіштер", text: "Ағымдағы өтімділік = ағымдағы активтер / қысқа мерзімді міндеттемелер (норма ≥ 1,5). Жедел өтімділік = (ағымдағы активтер - қорлар) / қысқа мерзімді міндеттемелер (≥ 1). Абсолютті өтімділік = ақша қаражаты / қысқа мерзімді міндеттемелер (≥ 0,2). Дербестік коэффициенті = меншікті капитал / активтер (≥ 0,5). Қарыз жүктемесі = міндеттемелер / меншікті капитал (≤ 1). Сату рентабельділігі = таза пайда / түсім (≥ 5%). Активтер рентабельділігі = таза пайда / активтер (≥ 5%). Сары аймақ: ағымдағы 1-1,5; жедел 0,7-1; абсолютті 0,1-0,2; дербестік 0,3-0,5; қарыз жүктемесі 1-2; рентабельділік 0-5%. Шектер - қаржылық талдаудың жалпы қабылданған бағдарлары, қалыпты мәндер салаға байланысты." },
      { title: "Ерекше жағдайлар", text: "Нөлге бөлу кезінде көрсеткіш есептелмейді және «дерек жоқ» деп белгіленеді. Меншікті капитал нөл немесе теріс болса, қарыз жүктемесі бірден «тәуекел» бағасын алады. Залал мен жабылмаған залал минус таңбасымен енгізіледі." },
      { title: "Топтар", text: "Өтімділік (3 көрсеткіш), тұрақтылық (2) және рентабельділік (2). Көрсеткіштерінің жартысы немесе одан көбі қызыл аймақта болса, топ қызыл; кемінде бір қызыл немесе сары көрсеткіш болса, сары; әйтпесе жасыл." },
      { title: "Альтман моделі", text: "Z'' = 6,56·X1 + 3,26·X2 + 6,72·X3 + 1,05·X4 - жария емес компаниялар мен дамушы нарықтарға арналған 1995 жылғы нұсқа, акциялардың нарықтық құнын қажет етпейді. X1 = (ағымдағы активтер - қысқа мерзімді міндеттемелер) / активтер; X2 = бөлінбеген пайда / активтер; X3 = операциялық пайда / активтер; X4 = меншікті капитал / міндеттемелер. 2,6-дан жоғары - тәуекел төмен, 1,1-2,6 - сұр аймақ, 1,1-ден төмен - тәуекел жоғары. Бұл қаржылық тәуекелдің статистикалық бағасы, банкроттықтың кепілдендірілген болжамы емес." },
      { title: "Әрекеттердің есептік әсері", text: "Сервис типтік шаралардың әсерін өзі есептейді: қысқа мерзімді қарыздың бір бөлігін ұзақ мерзімдіге ауыстыру (ағымдағы өтімділік 1,5-ке жеткенге дейін), дебиторлық берешектің 30%-ын қайтару, қорларды 20%-ға азайтып қарызды өтеу, шығыстарды 5%-ға азайту. Әсер басқа жағдайлар өзгермеген кезде бір көрсеткіштің өзгерісін көрсетеді." },
      { title: "ЖИ рөлі", text: "Google Gemini есептіліктің PDF мен фотосын таниды (нәтижені пайдаланушы тексереді), қорытынды жазады және чатта жауап береді. Барлық сандар мен бағаларды жоғарыдағы формулалар бойынша код есептейді; ЖИ оларды дайын күйде алады және қайта есептемейді. ЖИ қолжетімсіз болса, қорытынды ережелер бойынша жиналады." },
      { title: "Деректер", text: "Енгізілген деректер серверде сақталмайды. Мысалдағы компаниялар ойдан шығарылған, олардың сандары синтетикалық." },
    ],
  },
  effects: {
    refinance: "Қысқа мерзімді қарыздың {amount} бөлігін ұзақ мерзімдіге ауыстыру: ағымдағы өтімділік {from} → {to}.",
    collect: "Дебиторлық берешектің 30%-ын қайтару ({amount}): абсолютті өтімділік {from} → {to}.",
    inventory: "Қорларды {amount} азайтып, осы сомамен қысқа мерзімді қарызды өтеу: жедел өтімділік {from} → {to}.",
    costs: "Шығыстарды 5%-ға азайту ({amount}): сату рентабельділігі {from} → {to} (салықсыз).",
  },
  fbDynamics: "{from}-{to} жылдары түсім {rev} өзгерді, таза пайда: {np0} → {np1} {unit}.",
  printTitle: "Қаржылық қорытынды",
  printInputs: "Бастапқы деректер",
  printGenerated: "RPP Business сервисінде жасалды",
};

const en2: DictV2 & Partial<DictBase> = {
  printBtn: "Download PDF report",
  tagline: "financial analysis for small business",
  tabs: { data: "Data", result: "Result", stress: "Stress test", method: "Method" },
  yearsLabel: "Number of years",
  lastYearLabel: "Latest year",
  unitLabel: "Units in the statement",
  units: { tenge: "tenge", thousand: "thousand tenge", million: "million tenge" },
  unitShort: { tenge: "KZT", thousand: "KZT th.", million: "KZT m" },
  groups: { liquidity: "Liquidity", stability: "Stability", profitability: "Profitability" },
  groupAllGreen: "All ratios in the group are within the norm",
  groupWorst: "{name}: {value} against a norm of {norm}",
  dashZ: "Altman Z'' score, {year}",
  byYears: "Ratios by year",
  byYearsHint: "value · norm · rating for the latest year",
  chartTitle: "Revenue and net profit",
  chartRevenue: "revenue",
  chartNet: "net profit",
  aiDynamics: "Trends",
  confirmHint: "AI filled in the highlighted fields. Compare them with the document, correct if needed and press “Data is correct”.",
  confirmBtn: "Data is correct",
  needConfirm: "Please check the recognised data first and press “Data is correct”.",
  noResult: "Fill in the data or pick a sample first, then press “Run analysis”.",
  stressTitle: "Stress test",
  stressLead: "What happens to profit and risk if revenue or costs change. Based on the latest year.",
  stressRevenue: "Revenue change",
  stressCosts: "Cost change",
  stressBase: "Now",
  stressAfter: "After the change",
  stressOp: "Operating profit",
  stressNet: "Net profit",
  stressNote: "Simplified model: costs = revenue minus operating profit; the balance sheet does not change; taxes are ignored.",
  stressBreakeven: "With current costs, revenue can fall by {pct} before operating profit reaches zero.",
  stressLoss: "The company already has an operating loss.",
  stressReset: "Reset",
  method: {
    title: "Calculation method",
    sections: [
      { title: "Input data", text: "12 lines of the balance sheet and income statement for 1-3 years. Amounts are converted to thousands of tenge. The service checks that assets equal equity plus liabilities, allowing up to 0.5% difference for rounding." },
      { title: "Ratios", text: "Current ratio = current assets / current liabilities (norm ≥ 1.5). Quick ratio = (current assets - inventory) / current liabilities (≥ 1). Cash ratio = cash / current liabilities (≥ 0.2). Equity ratio = equity / total assets (≥ 0.5). Debt to equity = liabilities / equity (≤ 1). Return on sales = net profit / revenue (≥ 5%). Return on assets = net profit / total assets (≥ 5%). Yellow zone: current 1-1.5; quick 0.7-1; cash 0.1-0.2; equity ratio 0.3-0.5; debt to equity 1-2; returns 0-5%. Thresholds are common financial analysis benchmarks; normal values depend on the industry." },
      { title: "Special cases", text: "If a ratio would divide by zero it is not calculated and marked “no data”. With zero or negative equity, debt to equity is rated “risk” straight away. Losses and accumulated deficit are entered with a minus sign." },
      { title: "Groups", text: "Liquidity (3 ratios), stability (2) and profitability (2). A group is red if half or more of its ratios are red; yellow if at least one ratio is red or yellow; otherwise green." },
      { title: "Altman model", text: "Z'' = 6.56·X1 + 3.26·X2 + 6.72·X3 + 1.05·X4 is the 1995 version for private companies and emerging markets; it does not need a market value of shares. X1 = (current assets - current liabilities) / total assets; X2 = retained earnings / total assets; X3 = operating profit / total assets; X4 = equity / liabilities. Above 2.6 - low risk, 1.1-2.6 - grey zone, below 1.1 - high risk. It is a statistical estimate of financial risk, not a guaranteed bankruptcy forecast." },
      { title: "Estimated effect of actions", text: "The service calculates the effect of standard measures itself: refinancing part of short-term debt into long-term (until the current ratio reaches 1.5), collecting 30% of receivables, cutting inventory by 20% to repay debt, cutting costs by 5%. Each effect shows the change of one ratio with everything else unchanged." },
      { title: "Role of AI", text: "Google Gemini reads PDF and photo statements (the user checks the result), writes the conclusion and answers in the chat. All figures and ratings are calculated by code using the formulas above; the AI receives them ready and does not recalculate them. If the AI is unavailable, the conclusion is assembled by rules." },
      { title: "Data", text: "Entered data is not stored on the server. Sample companies are fictional and their figures are synthetic." },
    ],
  },
  effects: {
    refinance: "Move {amount} of short-term debt into long-term: current ratio {from} → {to}.",
    collect: "Collect 30% of receivables ({amount}): cash ratio {from} → {to}.",
    inventory: "Cut inventory by {amount} and use it to repay short-term debt: quick ratio {from} → {to}.",
    costs: "Cut costs by 5% ({amount}): return on sales {from} → {to} (before taxes).",
  },
  fbDynamics: "From {from} to {to}, revenue changed by {rev}; net profit went from {np0} to {np1} {unit}.",
  printTitle: "Financial conclusion",
  printInputs: "Input data",
  printGenerated: "Generated with RPP Business",
};

export const DICTS: Record<Lang, Dict> = {
  ru: { ...ru, ...ru2 } as Dict,
  kk: { ...kk, ...kk2 } as Dict,
  en: { ...en, ...en2 } as Dict,
};

export function fill(template: string, params: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k) => (k in params ? String(params[k]) : `{${k}}`));
}
