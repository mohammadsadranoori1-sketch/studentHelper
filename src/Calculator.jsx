import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
const Globe = React.lazy(() => import("react-globe.gl"));
import { MapContainer, TileLayer, GeoJSON, CircleMarker, useMap, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import * as math from "mathjs";

/* =========================================================
   CONSTANTS
========================================================= */

const CONSTANTS = {
    G: 6.67430e-11,
    c: 299792458,
    h: 6.62607015e-34,
    hbar: 1.054571817e-34,
    kB: 1.380649e-23,
    e: 1.602176634e-19,
    NA: 6.02214076e23,
    R: 8.314462618,
    epsilon0: 8.8541878128e-12,
    mu0: 1.25663706212e-6,
    me: 9.1093837e-31,
    mp: 1.67262192e-27,
    g: 9.81,
};

const CATEGORIES = [
    { id: "scientific", label: "علمی", icon: "∑" },
    { id: "algebra", label: "جبر", icon: "x" },
    { id: "sequence", label: "دنباله", icon: "↗" },
    { id: "functions", label: "توابع و نمودار", icon: "ƒ" },
    { id: "geometry", label: "هندسه", icon: "△" },
    { id: "statistics", label: "آمار", icon: "σ" },
    { id: "probability", label: "احتمال", icon: "P" },
    { id: "discrete", label: "ریاضیات گسسته", icon: "∩" },
    { id: "matrix", label: "ماتریس", icon: "▦" },
    { id: "calculus", label: "حسابان", icon: "∫" },
    { id: "physics", label: "فیزیک", icon: "PHY" },
    { id: "advancedPhysics", label: "فیزیک پیشرفته", icon: "Ψ" },
    { id: "chemistry", label: "شیمی و شیمی پیشرفته", icon: "CHEM" },
];

const MODES = {
    scientific: [
        ["expression", "محاسبه عبارت"],
    ],
    algebra: [
        ["linear", "معادله درجه اول"],
        ["quadratic", "معادله درجه دوم"],
        ["inequality", "نامعادله درجه اول"],
        ["simplify", "ساده‌سازی عبارت"],
        ["factor", "تجزیه عبارت"],
    ],
    sequence: [
        ["arithmetic", "دنباله حسابی"],
        ["geometric", "دنباله هندسی"],
        ["sequenceTerm", "جمله عمومی دنباله"],
        ["sequenceSum", "مجموع دنباله"],
    ],
    functions: [
        ["graph", "رسم نمودار"],
        ["functionValue", "محاسبه مقدار تابع"],
        ["functionDerivative", "مشتق تابع"],
    ],
    geometry: [
        ["circle", "دایره"],
        ["rectangle", "مستطیل"],
        ["triangle", "مثلث"],
        ["square", "مربع"],
        ["sphere", "کره"],
        ["cube", "مکعب"],
        ["cylinder", "استوانه"],
        ["cone", "مخروط"],
        ["pythagoras", "قضیه فیثاغورس"],
        ["thales", "قضیه تالس"],
        ["parallelogram", "متوازی‌الأضلاع"],
        ["trapezoid", "ذوزنقه"],
        ["rhombus", "لوزی"],
        ["kite", "بادبادک"],
        ["ellipse", "بیضی"],
        ["regularPolygon", "چندضلعی منتظم"],
        ["sector", "قطاع دایره"],
        ["arc", "طول کمان"],
        ["annulus", "حلقه دایره‌ای"],
        ["rectangularPrism", "مکعب مستطیل"],
        ["prism", "منشور قائم"],
        ["pyramid", "هرم"],
        ["squarePyramid", "هرم قاعده مربع"],
        ["frustum", "مخروط ناقص"],
        ["coordinateDistance", "فاصله دو نقطه"],
        ["midpoint", "نقطه میانی"],
        ["slope", "شیب خط"],
        ["lineEquation", "معادله خط از دو نقطه"],
        ["angle", "تبدیل و محاسبه زاویه"],
        ["polygonAngles", "زاویه‌های چندضلعی"],
    ],
    statistics: [
        ["statistics", "محاسبات آماری"],
        ["variance", "واریانس و انحراف معیار"],
    ],
    probability: [
        ["basicProbability", "احتمال ساده"],
        ["permutation", "جایگشت"],
        ["combination", "ترکیب"],
        ["conditional", "احتمال شرطی"],
    ],
    discrete: [
        ["gcd", "ب.م.م"],
        ["lcm", "ک.م.م"],
        ["sets", "مجموعه‌ها"],
        ["factorial", "فاکتوریل"],
        ["binary", "تبدیل مبنا"],
    ],
    matrix: [
        ["determinant", "دترمینان"],
        ["inverse", "معکوس ماتریس"],
        ["transpose", "ترانهاده"],
        ["multiply", "ضرب ماتریس‌ها"],
    ],
    calculus: [
        ["derivative", "مشتق"],
        ["integral", "انتگرال نامعین"],
        ["definiteIntegral", "انتگرال معین"],
        ["limit", "حد عددی"],
    ],
    physics: [
        ["motion", "حرکت‌شناسی"],
        ["projectile", "حرکت پرتابه"],
        ["freefall", "سقوط آزاد"],
        ["dynamics", "قوانین نیوتن"],
        ["energy", "کار و انرژی"],
        ["fluids", "فشار و شاره‌ها"],
        ["heat", "گرما و دما"],
        ["electricity", "الکتریسیته"],
        ["circuits", "مدارهای الکتریکی"],
        ["waves", "موج و صوت"],
        ["optics", "نور و عدسی"],
        ["gravity", "گرانش"],
    ],
    advancedPhysics: [
        ["rotation", "مکانیک دورانی"],
        ["circular", "حرکت دایره‌ای"],
        ["momentum", "تکانه و ضربه"],
        ["oscillation", "نوسان هماهنگ ساده"],
        ["pendulum", "آونگ ساده"],
        ["thermodynamics", "ترمودینامیک"],
        ["entropy", "آنتروپی"],
        ["coulomb", "قانون کولن"],
        ["electricField", "میدان الکتریکی"],
        ["magnetism", "مغناطیس"],
        ["capacitor", "خازن"],
        ["inductor", "القاگر"],
        ["relativity", "نسبیت خاص"],
        ["photon", "فوتون"],
        ["bohr", "مدل اتمی بوهر"],
        ["nuclear", "واپاشی هسته‌ای"],
        ["interference", "تداخل نور"],
        ["doppler", "اثر دوپلر"],
        ["orbital", "حرکت مداری"],
        ["unitConversion", "تبدیل واحدهای فیزیکی"],
    ],
    astronomy: [
        ["lightTravel", "زمان سفر نور"],
        ["astronomicalUnits", "تبدیل واحدهای نجومی"],
        ["angularDiameter", "قطر زاویه‌ای جرم آسمانی"],
        ["kepler", "قانون سوم کپلر"],
        ["surfaceGravity", "گرانش سطحی سیاره"],
        ["apparentMagnitude", "قدر ظاهری و فاصله ستاره"],
        ["parallax", "فاصله با اختلاف منظر"],
        ["moonPhase", "سن و فاز تقریبی ماه"],
    ],
    advancedAstronomy: [
        ["blackbody", "تابش جسم سیاه و قانون وین"],
        ["redshift", "انتقال به سرخ و آبی"],
        ["hubble", "قانون هابل-لومتر"],
        ["escapeVelocity", "سرعت فرار"],
        ["orbitalSpeed", "سرعت مداری"],
        ["orbitalPeriod", "دوره تناوب مدار"],
        ["stellarLuminosity", "درخشندگی ستاره"],
        ["telescopeResolution", "قدرت تفکیک تلسکوپ"],
        ["schwarzschild", "شعاع شوارتزشیلد"],
        ["stellarFlux", "شار دریافتی از ستاره"],
    ],
    chemistry: [
        ["periodicTable", "جدول تناوبی ۱۱۸ عنصر"],
        ["electronConfig", "آرایش الکترونی و یون‌ها"],
        ["moles", "مول، جرم مولی و تعداد ذرات"],
        ["solution", "مولاریته، مولالیته و نرمالیته"],
        ["dilution", "رقیق‌سازی محلول"],
        ["concentrationPercent", "درصد جرمی و حجمی"],
        ["ph", "pH و pOH اسید و باز قوی"],
        ["weakAcid", "تعادل اسید و باز ضعیف"],
        ["waterEquilibrium", "ثابت‌های Ka، Kb و Kw"],
        ["buffer", "محلول بافر هندرسون-هاسلبالخ"],
        ["commonIon", "اثر یون مشترک و انحلال‌پذیری"],
        ["equilibrium", "ثابت تعادل Kc و Kp"],
        ["gasIdeal", "قانون گازهای ایده‌آل"],
        ["gasCombined", "قانون ترکیبی گازها"],
        ["gasDalton", "قانون فشارهای جزئی دالتون"],
        ["gasVanDerWaals", "معادله واندروالس"],
        ["stoichiometry", "استوکیومتری و واکنش‌دهنده محدودکننده"],
        ["yield", "بازده نظری و درصد بازده"],
        ["balance", "موازنه واکنش شیمیایی"],
        ["thermochemistry", "آنتالپی و قانون هس"],
        ["gibbs", "آنتروپی و انرژی آزاد گیبس"],
        ["kinetics", "سرعت واکنش"],
        ["multiStepKinetics", "سینتیک واکنش دومرحله‌ای"],
        ["arrhenius", "معادله آرنیوس و انرژی فعال‌سازی"],
        ["electrochemistry", "سلول گالوانی و پتانسیل سلول"],
        ["faraday", "قانون فارادی الکترولیز"],
        ["oxidation", "عدد اکسایش"],
        ["empirical", "فرمول تجربی و مولکولی"],
        ["beerLambert", "قانون بیر-لامبرت"],
        ["solubility", "حاصل‌ضرب انحلال‌پذیری Ksp"],
        ["colligative", "خواص کولیگاتیو محلول"],
        ["bonding", "پیوند، قطبیت و نیروهای بین‌مولکولی"],
        ["vsepr", "هندسه مولکولی VSEPR"],
        ["lewis", "ساختار لوویس و الکترون‌های ظرفیت"],
        ["isomerCheck", "بررسی مقدماتی ایزومرها"],
        ["organic", "گروه‌های عاملی و شیمی آلی"],
        ["spectroscopy", "طیف‌سنجی مقدماتی"],
        ["phase", "نمودار فازی و نقطه‌های ویژه"],
        ["orbitalModel", "مدل اتمی بور و تراز انرژی"],
        ["schrodingerModel", "مدل کوانتومی شرودینگر و ابر احتمال"],
        ["moleculeModel", "مدل مولکولی دوبعدی و توپ‌ومیله"],
    ],
    arabic: [
        ["triliteral", "صرف فعل ثلاثی مجرد"], ["augmented", "صرف فعل ثلاثی مزید"],
        ["verbTenses", "ماضی، مضارع و امر"], ["nounDerivation", "مصدر، اسم فاعل و اسم مفعول"],
        ["verbVoice", "معلوم و مجهول"], ["grammarCase", "اعراب و نقش کلمات"],
        ["syntax", "نحو و تجزیه و ترکیب"], ["translation", "ترجمه عربی به فارسی"],
        ["rhetoric", "بلاغت و آرایه‌های عربی"], ["numbers", "اعداد و معدود"],
    ],
    advancedArabic: [
        ["augmented", "ده باب ثلاثی مزید و وزن فعل"], ["irregular", "افعال معتل، مثال، اجوف و ناقص"],
        ["i3lal", "اعلال و ابدال"], ["derivation", "اشتقاق و مصادر سماعی"],
        ["syntax", "اعراب تقدیری و محلی"], ["conditional", "اسلوب شرط"],
        ["exception", "استثنا و حصر"], ["rhetoric", "معانی، بیان و بدیع"],
        ["translation", "ترجمه و تحلیل متن"],
    ],
    persian: [
        ["meaning", "معنی و ترجمه آنلاین واژه"], ["translation", "ترجمه آنلاین متن"], ["synonym", "مترادف، متضاد و هم‌خانواده"],
        ["grammarRole", "نقش دستوری کلمات"], ["sentence", "اجزای جمله و گروه اسمی"],
        ["rhetoric", "آرایه‌های ادبی"], ["spelling", "املاء و درست‌نویسی"],
        ["literature", "قلمرو زبانی، ادبی و فکری"], ["prosody", "وزن، عروض و قافیه"],
        ["literaryHistory", "تاریخ ادبیات و سبک‌شناسی"], ["semanticRelation", "قرابت معنایی"],
    ],
    advancedPersian: [
        ["rhetoric", "تحلیل جامع آرایه‌های ادبی"], ["translation", "ترجمه آنلاین متن"], ["grammarRole", "نقش‌های نحوی و وابسته‌ها"],
        ["prosody", "تقطیع هجایی و وزن عروضی"], ["literaryHistory", "سبک‌شناسی دوره‌های ادبی"],
        ["semanticRelation", "تحلیل قرابت معنایی"], ["sentence", "تحلیل نحوی جمله‌های مرکب"],
        ["spelling", "دستور خط و ویرایش"], ["literature", "تحلیل متن و لایه‌های معنایی"],
    ],
    english: [
        ["meaning", "معنی و ترجمه آنلاین واژه و جمله"], ["translation", "ترجمه آنلاین متن"], ["tenses", "زمان‌های انگلیسی"],
        ["parts", "نقش کلمات و اجزای جمله"], ["passive", "معلوم و مجهول"],
        ["conditionals", "جملات شرطی"], ["modals", "افعال مُدال"],
        ["articles", "حروف تعریف و کمیت‌نماها"], ["prepositions", "حروف اضافه"],
        ["reported", "نقل‌قول مستقیم و غیرمستقیم"], ["relative", "جملات موصولی"],
        ["comparison", "صفات تفضیلی و عالی"], ["wordFormation", "ساخت واژه و مشتق‌ها"],
        ["phrasal", "افعال عبارتی"], ["sentence", "ساختار و تحلیل جمله"],
    ],
    advancedEnglish: [
        ["conditionals", "همه انواع شرطی و شرطی ترکیبی"], ["inversion", "وارونگی در جمله"],
        ["subjunctive", "وجه التزامی"], ["cleft", "جملات تأکیدی و Cleft"],
        ["participle", "عبارت‌های وصفی و وجه وصفی"], ["advancedTenses", "زمان‌های کامل و استمراری"],
        ["passive", "مجهول پیشرفته"], ["reported", "گزارش گفتار پیشرفته"],
        ["connectors", "پیونددهنده‌ها و انسجام متن"], ["academic", "واژگان آکادمیک و کالوکیشن"],
        ["sentence", "تجزیه نحوی جمله پیچیده"], ["translation", "ترجمه و بازنویسی پیشرفته"],
    ],
    advancedGeography: [
        ["globe", "کره زمین سه‌بعدی تعاملی"], ["coordinates", "مختصات جغرافیایی"],
        ["distance", "فاصله دو نقطه روی زمین"], ["bearing", "سمت و آزیموت"],
        ["timezone", "اختلاف ساعت و منطقه زمانی"], ["mapScale", "مقیاس نقشه"],
        ["gradient", "شیب و گرادیان ارتفاع"], ["population", "تراکم و رشد جمعیت"],
        ["climate", "شاخص‌های اقلیمی"], ["dayLength", "طول روز تقریبی"],
        ["projection", "تبدیل مختصات و تصویر نقشه"],
    ],


};

/* =========================================================
   INPUT DEFINITIONS
========================================================= */

const INPUTS = {
    scientific: {
        expression: [
            ["expression", "عبارت ریاضی", "text", "مثلاً sin(30 deg) + sqrt(25)"],
        ],
    },

    algebra: {
        linear: [
            ["a", "ضریب a"],
            ["b", "ضریب b"],
        ],
        quadratic: [
            ["a", "ضریب a"],
            ["b", "ضریب b"],
            ["c", "ضریب c"],
        ],
        inequality: [
            ["a", "ضریب x"],
            ["b", "عدد ثابت"],
            ["sign", "علامت نامعادله", "select", ["<", ">", "<=", ">="]],
        ],
        simplify: [
            ["expression", "عبارت ریاضی", "text"],
        ],
        factor: [
            ["expression", "عبارت ریاضی", "text"],
        ],
    },

    sequence: {
        arithmetic: [
            ["a1", "جمله اول"],
            ["d", "قدر نسبت تفاضلی"],
            ["n", "شماره جمله"],
        ],
        geometric: [
            ["a1", "جمله اول"],
            ["r", "قدر نسبت"],
            ["n", "شماره جمله"],
        ],
        sequenceTerm: [
            ["a1", "جمله اول"],
            ["d", "اختلاف یا قدر نسبت"],
            ["n", "شماره جمله"],
            ["type", "نوع دنباله", "select", ["arithmetic", "geometric"]],
        ],
        sequenceSum: [
            ["a1", "جمله اول"],
            ["d", "اختلاف یا قدر نسبت"],
            ["n", "تعداد جملات"],
            ["type", "نوع دنباله", "select", ["arithmetic", "geometric"]],
        ],
    },

    functions: {
        graph: [
            ["expression", "تابع بر حسب x", "text", "مثلاً x^2 - 4"],
            ["xmin", "حد پایین x"],
            ["xmax", "حد بالای x"],
        ],
        functionValue: [
            ["expression", "تابع بر حسب x", "text"],
            ["x", "مقدار x"],
        ],
        functionDerivative: [
            ["expression", "تابع بر حسب x", "text"],
            ["x", "مقدار x"],
        ],
    },

    geometry: {
        circle: [
            ["r", "شعاع"],
        ],
        rectangle: [
            ["a", "طول"],
            ["b", "عرض"],
        ],
        triangle: [
            ["a", "ضلع اول"],
            ["b", "ضلع دوم"],
            ["c", "ضلع سوم"],
        ],
        square: [
            ["a", "اندازه ضلع"],
        ],
        sphere: [
            ["r", "شعاع"],
        ],
        cube: [
            ["a", "اندازه ضلع"],
        ],
        cylinder: [
            ["r", "شعاع"],
            ["h", "ارتفاع"],
        ],
        cone: [
            ["r", "شعاع"],
            ["h", "ارتفاع"],
        ],
        pythagoras: [
            ["a", "ضلع اول"],
            ["b", "ضلع دوم"],
        ],
        thales: [
            ["a", "ضلع کوچک"], ["b", "ضلع بزرگ"], ["c", "ضلع متناظر"],
        ],
        parallelogram: [["a", "قاعده"], ["b", "ضلع کناری"], ["angle", "زاویه بین ضلع‌ها (درجه)"]],
        trapezoid: [["a", "قاعده بزرگ"], ["b", "قاعده کوچک"], ["h", "ارتفاع"], ["c", "ضلع کناری اول"], ["d", "ضلع کناری دوم"]],
        rhombus: [["a", "اندازه ضلع"], ["angle", "زاویه داخلی (درجه)"]],
        kite: [["a", "قطر اول"], ["b", "قطر دوم"]],
        ellipse: [["a", "نیم‌محور بزرگ"], ["b", "نیم‌محور کوچک"]],
        regularPolygon: [["n", "تعداد ضلع‌ها"], ["a", "طول هر ضلع"]],
        sector: [["r", "شعاع"], ["angle", "زاویه مرکزی (درجه)"]],
        arc: [["r", "شعاع"], ["angle", "زاویه مرکزی (درجه)"]],
        annulus: [["r", "شعاع بیرونی"], ["innerR", "شعاع داخلی"]],
        rectangularPrism: [["a", "طول"], ["b", "عرض"], ["c", "ارتفاع"]],
        prism: [["baseArea", "مساحت قاعده"], ["basePerimeter", "محیط قاعده"], ["h", "ارتفاع منشور"]],
        pyramid: [["baseArea", "مساحت قاعده"], ["h", "ارتفاع" ]],
        squarePyramid: [["a", "ضلع قاعده مربع"], ["h", "ارتفاع عمودی"]],
        frustum: [["r", "شعاع قاعده بزرگ"], ["innerR", "شعاع قاعده کوچک"], ["h", "ارتفاع"]],
        coordinateDistance: [["x1", "x نقطه اول"], ["y1", "y نقطه اول"], ["x2", "x نقطه دوم"], ["y2", "y نقطه دوم"]],
        midpoint: [["x1", "x نقطه اول"], ["y1", "y نقطه اول"], ["x2", "x نقطه دوم"], ["y2", "y نقطه دوم"]],
        slope: [["x1", "x نقطه اول"], ["y1", "y نقطه اول"], ["x2", "x نقطه دوم"], ["y2", "y نقطه دوم"]],
        lineEquation: [["x1", "x نقطه اول"], ["y1", "y نقطه اول"], ["x2", "x نقطه دوم"], ["y2", "y نقطه دوم"]],
        angle: [["angle", "زاویه بر حسب درجه"]],
        polygonAngles: [["n", "تعداد ضلع‌ها"]],
    },

    statistics: {
        statistics: [
            ["data", "داده‌ها با کاما جدا شوند", "text", "مثلاً 2,4,5,8,10"],
        ],
        variance: [
            ["data", "داده‌ها با کاما جدا شوند", "text"],
        ],
    },

    probability: {
        basicProbability: [
            ["favorable", "حالات مطلوب"],
            ["total", "کل حالات"],
        ],
        permutation: [
            ["n", "تعداد کل عناصر"],
            ["r", "تعداد انتخاب"],
        ],
        combination: [
            ["n", "تعداد کل عناصر"],
            ["r", "تعداد انتخاب"],
        ],
        conditional: [
            ["intersection", "احتمال اشتراک A و B"],
            ["event", "احتمال رویداد B"],
        ],
    },

    discrete: {
        gcd: [
            ["a", "عدد اول"],
            ["b", "عدد دوم"],
        ],
        lcm: [
            ["a", "عدد اول"],
            ["b", "عدد دوم"],
        ],
        sets: [
            ["setA", "مجموعه A", "text", "1,2,3"],
            ["setB", "مجموعه B", "text", "2,3,4"],
        ],
        factorial: [
            ["n", "عدد"],
        ],
        binary: [
            ["value", "عدد ده‌دهی"],
            ["base", "مبنای مقصد"],
        ],
    },

    matrix: {
        determinant: [
            ["matrixA", "ماتریس", "text", "1,2;3,4"],
        ],
        inverse: [
            ["matrixA", "ماتریس", "text", "1,2;3,4"],
        ],
        transpose: [
            ["matrixA", "ماتریس", "text", "1,2;3,4"],
        ],
        multiply: [
            ["matrixA", "ماتریس اول", "text", "1,2;3,4"],
            ["matrixB", "ماتریس دوم", "text", "5,6;7,8"],
        ],
    },

    calculus: {
        derivative: [
            ["expression", "تابع بر حسب x", "text"],
            ["x", "نقطه محاسبه"],
        ],
        integral: [
            ["expression", "تابع بر حسب x", "text"],
        ],
        definiteIntegral: [
            ["expression", "تابع بر حسب x", "text"],
            ["a", "حد پایین"],
            ["b", "حد بالا"],
        ],
        limit: [
            ["expression", "تابع بر حسب x", "text"],
            ["x", "نقطه حد"],
        ],
    },

    physics: {
        motion: [
            ["distance", "مسافت (m)"],
            ["time", "زمان (s)"],
            ["initialVelocity", "سرعت اولیه (m/s)"],
            ["finalVelocity", "سرعت نهایی (m/s)"],
            ["acceleration", "شتاب (m/s²)"],
        ],
        projectile: [
            ["velocity", "سرعت اولیه (m/s)"],
            ["angle", "زاویه پرتاب (درجه)"],
            ["gravity", "شتاب گرانش (m/s²)"],
        ],
        freefall: [
            ["height", "ارتفاع (m)"],
            ["initialVelocity", "سرعت اولیه (m/s)"],
            ["gravity", "شتاب گرانش (m/s²)"],
        ],
        dynamics: [
            ["mass", "جرم (kg)"],
            ["force", "نیروی خالص (N)"],
            ["friction", "نیروی اصطکاک (N)"],
            ["gravity", "شتاب گرانش (m/s²)"],
        ],
        energy: [
            ["mass", "جرم (kg)"],
            ["velocity", "سرعت (m/s)"],
            ["height", "ارتفاع (m)"],
            ["work", "کار (J)"],
            ["time", "زمان (s)"],
        ],
        fluids: [
            ["density", "چگالی (kg/m³)"],
            ["depth", "عمق (m)"],
            ["area", "مساحت (m²)"],
            ["volume", "حجم (m³)"],
            ["mass", "جرم (kg)"],
        ],
        heat: [
            ["mass", "جرم (kg)"],
            ["specificHeat", "گرمای ویژه (J/kg.K)"],
            ["temperatureChange", "تغییر دما (K)"],
            ["temperature", "دما (°C)"],
        ],
        electricity: [
            ["voltage", "ولتاژ (V)"],
            ["current", "جریان (A)"],
            ["resistance", "مقاومت (Ω)"],
            ["time", "زمان (s)"],
        ],
        circuits: [
            ["resistance", "مقاومت اول (Ω)"],
            ["resistance2", "مقاومت دوم (Ω)"],
            ["voltage", "ولتاژ (V)"],
        ],
        waves: [
            ["frequency", "بسامد (Hz)"],
            ["wavelength", "طول موج (m)"],
            ["waveSpeed", "سرعت موج (m/s)"],
        ],
        optics: [
            ["focalLength", "فاصله کانونی (cm)"],
            ["objectDistance", "فاصله جسم (cm)"],
            ["refractiveIndex", "ضریب شکست"],
            ["incidenceAngle", "زاویه تابش (درجه)"],
        ],
        gravity: [
            ["mass", "جرم اول (kg)"],
            ["mass2", "جرم دوم (kg)"],
            ["distance", "فاصله دو جرم (m)"],
        ],
    },

    advancedPhysics: {
        rotation: [
            ["angularVelocity", "سرعت زاویه‌ای (rad/s)"],
            ["angularAcceleration", "شتاب زاویه‌ای (rad/s²)"],
            ["angularTime", "زمان (s)"],
            ["momentOfInertia", "لختی دورانی (kg.m²)"],
            ["torque", "گشتاور (N.m)"],
        ],
        circular: [
            ["circleRadius", "شعاع (m)"],
            ["centripetalSpeed", "سرعت (m/s)"],
            ["mass", "جرم (kg)"],
        ],
        momentum: [
            ["mass", "جرم (kg)"],
            ["velocity", "سرعت (m/s)"],
            ["force", "نیرو (N)"],
            ["time", "زمان (s)"],
        ],
        oscillation: [
            ["springConstant", "ثابت فنر (N/m)"],
            ["springMass", "جرم (kg)"],
            ["springDisplacement", "تغییر طول (m)"],
            ["amplitude", "دامنه (m)"],
        ],
        pendulum: [
            ["pendulumLength", "طول آونگ (m)"],
            ["gravity", "شتاب گرانش (m/s²)"],
        ],
        thermodynamics: [
            ["gasPressure", "فشار (Pa)"],
            ["gasVolume", "حجم (m³)"],
            ["gasMoles", "تعداد مول"],
            ["gasTemperature", "دمای مطلق (K)"],
            ["gasGamma", "نسبت گرمای ویژه"],
            ["heatInput", "گرمای داده‌شده (J)"],
            ["workOutput", "کار انجام‌شده توسط گاز (J)"],
        ],
        entropy: [
            ["heatInput", "گرمای مبادله‌شده (J)"],
            ["entropyTemperature", "دمای مطلق (K)"],
        ],
        coulomb: [
            ["electricCharge", "بار اول (C)"],
            ["charge", "بار دوم (C)"],
            ["electricDistance", "فاصله (m)"],
        ],
        electricField: [
            ["electricCharge", "بار الکتریکی (C)"],
            ["electricDistance", "فاصله (m)"],
        ],
        magnetism: [
            ["magneticField", "میدان مغناطیسی (T)"],
            ["magneticVelocity", "سرعت بار (m/s)"],
            ["magneticAngle", "زاویه (درجه)"],
            ["electricCharge", "بار الکتریکی (C)"],
            ["wireCurrent", "جریان سیم (A)"],
            ["wireLength", "طول سیم (m)"],
        ],
        capacitor: [
            ["capacitance", "ظرفیت (F)"],
            ["voltage", "ولتاژ (V)"],
        ],
        inductor: [
            ["inductance", "اندوکتانس (H)"],
            ["current", "جریان (A)"],
        ],
        relativity: [
            ["relativisticVelocity", "سرعت (m/s)"],
            ["restMass", "جرم سکون (kg)"],
            ["properTime", "زمان ویژه (s)"],
        ],
        photon: [
            ["wavelengthQuantum", "طول موج (m)"],
            ["photonFrequency", "بسامد (Hz)"],
        ],
        bohr: [
            ["quantumN", "عدد کوانتومی اصلی n"],
        ],
        nuclear: [
            ["initialNuclei", "تعداد اولیه هسته‌ها"],
            ["decayConstant", "ثابت واپاشی (1/s)"],
            ["elapsedTime", "زمان سپری‌شده (s)"],
            ["halfLife", "نیمه‌عمر (s)"],
        ],
        interference: [
            ["slitDistance", "فاصله دو شکاف (m)"],
            ["screenDistance", "فاصله پرده (m)"],
            ["lightWavelength", "طول موج نور (m)"],
        ],
        doppler: [
            ["sourceFrequency", "بسامد منبع (Hz)"],
            ["observerVelocity", "سرعت ناظر (m/s)"],
            ["sourceVelocity", "سرعت منبع (m/s)"],
            ["soundSpeed", "سرعت صوت (m/s)"],
        ],
        orbital: [
            ["orbitalMass", "جرم جسم مرکزی (kg)"],
            ["orbitalRadius", "شعاع مدار (m)"],
        ],
        unitConversion: [
            ["advancedValue", "مقدار ورودی"],
        ],
    },
    astronomy: {
        lightTravel: [["astroDistance", "فاصله (متر)"]],
        astronomicalUnits: [["astroValue", "مقدار"], ["astroUnit", "واحد ورودی", "select", ["km", "AU", "ly", "pc"]]],
        angularDiameter: [["objectDiameter", "قطر جرم (متر)"], ["objectDistance", "فاصله از ناظر (متر)"]],
        kepler: [["orbitalPeriodDays", "دوره مداری (روز)"], ["centralMassSolar", "جرم جسم مرکزی (جرم خورشید)"]],
        surfaceGravity: [["planetMass", "جرم سیاره (kg)"], ["planetRadius", "شعاع سیاره (m)"]],
        apparentMagnitude: [["absoluteMagnitude", "قدر مطلق"], ["distanceParsec", "فاصله (پارْسِک)"]],
        parallax: [["parallaxArcsec", "اختلاف منظر (ثانیه قوسی)"]],
        moonPhase: [["moonAgeDays", "سن ماه از ماه نو (روز؛ ۰ تا ۲۹٫۵۳)"]],
    },
    advancedAstronomy: {
        blackbody: [["blackbodyTemperature", "دمای سطح (K)"]],
        redshift: [["observedWavelength", "طول موج مشاهده‌شده (m)"], ["emittedWavelength", "طول موج گسیل‌شده (m)"]],
        hubble: [["hubbleDistanceMpc", "فاصله (Mpc)"], ["hubbleConstant", "ثابت هابل (km/s/Mpc)"]],
        escapeVelocity: [["astroMass", "جرم جسم (kg)"], ["astroRadius", "فاصله از مرکز (m)"]],
        orbitalSpeed: [["orbitMass", "جرم جسم مرکزی (kg)"], ["orbitRadius", "شعاع مدار (m)"]],
        orbitalPeriod: [["periodMass", "جرم جسم مرکزی (kg)"], ["periodRadius", "شعاع مدار (m)"]],
        stellarLuminosity: [["starRadiusSolar", "شعاع ستاره (شعاع خورشید)"], ["starTemperature", "دمای سطح (K)"]],
        telescopeResolution: [["telescopeDiameter", "قطر دهانه تلسکوپ (m)"], ["telescopeWavelength", "طول موج (m)"]],
        schwarzschild: [["blackHoleMass", "جرم (kg)"]],
        stellarFlux: [["starLuminosity", "درخشندگی (W)"], ["starDistance", "فاصله (m)"]],
    },
    chemistry: {
        electronConfig: [["atomicNumber", "عدد اتمی (۱ تا ۱۱۸)"], ["ionCharge", "بار یون (مثلاً 1 یا -1)"]],
        moles: [["formula", "فرمول شیمیایی", "text", "H2O"], ["sampleMass", "جرم نمونه (g)"], ["moleCount", "تعداد مول (در صورت معلوم بودن)"]],
        solution: [["soluteMoles", "مول حل‌شونده (mol)"], ["solutionVolume", "حجم محلول (L)"], ["soluteMass", "جرم حل‌شونده (g)"], ["solventMass", "جرم حلال (kg)"], ["equivalentFactor", "فاکتور معادل" ]],
        dilution: [["initialMolarity", "غلظت اولیه (mol/L)"], ["initialVolume", "حجم اولیه (L)"], ["finalVolume", "حجم نهایی (L)"]],
        concentrationPercent: [["soluteMass", "جرم حل‌شونده (g)"], ["solutionMass", "جرم محلول (g)"], ["soluteVolume", "حجم حل‌شونده (mL)"], ["solutionVolume", "حجم محلول (mL)"]],
        ph: [["acidConcentration", "غلظت H+ یا OH- (mol/L)"], ["acidKind", "نوع محلول", "select", ["acid", "base"]]],
        weakAcid: [["weakConcentration", "غلظت اولیه اسید/باز (M)"], ["equilibriumK", "ثابت Ka یا Kb"], ["acidKind", "نوع محلول", "select", ["acid", "base"]]],
        waterEquilibrium: [["waterKw", "ثابت Kw"], ["waterHydrogen", "غلظت H+ (M)"], ["waterHydroxide", "غلظت OH- (M)"]],
        buffer: [["bufferPka", "pKa"], ["baseMoles", "مول باز مزدوج"], ["acidMoles", "مول اسید ضعیف"]],
        equilibrium: [["equilibriumK", "ثابت Kc"], ["reactionA", "غلظت تعادلی A"], ["reactionB", "غلظت تعادلی B"], ["gasTemperature", "دما (K)"], ["gasDeltaN", "Δn گازی"]],
        gasIdeal: [["gasPressure", "فشار (Pa)"], ["gasVolume", "حجم (m³)"], ["gasMoles", "تعداد مول"], ["gasTemperature", "دما (K)"]],
        gasCombined: [["initialPressure", "فشار اولیه"], ["initialVolume", "حجم اولیه"], ["initialTemperature", "دمای اولیه (K)"], ["finalPressure", "فشار نهایی"], ["finalVolume", "حجم نهایی"], ["finalTemperature", "دمای نهایی (K)"]],
        gasDalton: [["totalPressure", "فشار کل (Pa)"], ["gasMoleFraction", "کسر مولی گاز" ]],
        gasVanDerWaals: [["vdwA", "ثابت a (L²·atm/mol²)"], ["vdwB", "ثابت b (L/mol)"], ["gasMoles", "تعداد مول"], ["vdwVolume", "حجم (L)"], ["gasTemperature", "دما (K)"]],
        stoichiometry: [["reaction", "واکنش (با یک فرآورده)", "text", "2H2 + O2 -> 2H2O"], ["reactantMolesA", "مول واکنش‌دهنده اول"], ["reactantCoeffA", "ضریب واکنش‌دهنده اول"], ["reactantMolesB", "مول واکنش‌دهنده دوم"], ["reactantCoeffB", "ضریب واکنش‌دهنده دوم"]],
        yield: [["theoreticalMass", "بازده نظری (g)"], ["actualMass", "جرم واقعی محصول (g)"]],
        balance: [["reaction", "واکنش موازنه‌نشده", "text", "Fe + O2 -> Fe2O3"]],
        thermochemistry: [["enthalpyReactants", "مجموع آنتالپی واکنش‌دهنده‌ها (kJ)"], ["enthalpyProducts", "مجموع آنتالپی فرآورده‌ها (kJ)"], ["hessSteps", "آنتالپی گام‌ها با کاما (kJ)", "text", "-100,40,-20"]],
        gibbs: [["deltaH", "ΔH (kJ/mol)"], ["deltaS", "ΔS (J/mol·K)"], ["chemTemperature", "دما (K)"]],
        kinetics: [["concentrationChange", "تغییر غلظت (mol/L)"], ["reactionTime", "زمان (s)"], ["rateOrder", "مرتبه واکنش"], ["rateConstant", "ثابت سرعت"]],
        multiStepKinetics: [["initialConcentration", "غلظت اولیه A (M)"], ["stepK1", "ثابت سرعت گام اول (s⁻¹)"], ["stepK2", "ثابت سرعت گام دوم (s⁻¹)"], ["reactionTime", "زمان (s)"]],
        arrhenius: [["rateConstant1", "ثابت سرعت اول"], ["rateConstant2", "ثابت سرعت دوم"], ["temperature1", "دمای اول (K)"], ["temperature2", "دمای دوم (K)" ]],
        electrochemistry: [["cathodePotential", "پتانسیل کاتد (V)"], ["anodePotential", "پتانسیل آند (V)"], ["electronCount", "تعداد الکترون مبادله‌شده"], ["chemTemperature", "دما (K)"]],
        faraday: [["currentAmp", "جریان (A)"], ["electrolysisTime", "زمان (s)"], ["electronCount", "تعداد الکترون"], ["electroMolarMass", "جرم مولی ماده (g/mol)"]],
        oxidation: [["oxidationFormula", "فرمول/ترکیب برای تحلیل ساده", "text", "KMnO4"]],
        empirical: [["carbonMass", "جرم کربن (g)"], ["hydrogenMass", "جرم هیدروژن (g)"], ["oxygenMass", "جرم اکسیژن (g)"], ["nitrogenMass", "جرم نیتروژن (g)"], ["empiricalMolarMass", "جرم مولی واقعی (g/mol)"]],
        beerLambert: [["absorbance", "جذب نوری A"], ["molarAbsorptivity", "ضریب جذب مولی (L/mol·cm)"], ["pathLength", "طول مسیر (cm)"]],
        solubility: [["cationConcentration", "غلظت کاتیون (M)"], ["anionConcentration", "غلظت آنیون (M)"], ["ionCationPower", "توان کاتیون"], ["ionAnionPower", "توان آنیون"]],
        commonIon: [["solubilityKsp", "ثابت Ksp"], ["commonIonConcentration", "غلظت یون مشترک (M)"], ["saltCationStoich", "ضریب کاتیون"], ["saltAnionStoich", "ضریب آنیون"]],
        colligative: [["molality", "مولالیته (mol/kg)"], ["vanthoff", "ضریب وانت‌هوف i"], ["boilingConstant", "ثابت افزایش نقطه جوش"], ["freezingConstant", "ثابت کاهش نقطه انجماد"], ["chemTemperature", "دمای مطلق (K)"]],
        bonding: [["bondType", "نوع پیوند", "select", ["ionic", "covalent", "metallic", "hydrogen", "dipole", "dispersion"]], ["electronegativityA", "الکترونگاتیوی اتم اول"], ["electronegativityB", "الکترونگاتیوی اتم دوم"]],
        vsepr: [["centralElement", "اتم مرکزی", "text", "O"], ["bondedAtoms", "تعداد اتم‌های پیوندی"], ["lonePairs", "تعداد جفت‌الکترون ناپیوندی"]],
        lewis: [["moleculeFormula", "فرمول مولکولی", "text", "H2O"]],
        isomerCheck: [["isomerA", "فرمول اول", "text", "C2H6O"], ["isomerB", "فرمول دوم", "text", "C2H6O"]],
        organic: [["organicFormula", "فرمول یا نام ترکیب", "text", "CH3CH2OH"]],
        spectroscopy: [["spectralWavelength", "طول موج (nm)"], ["spectralFrequency", "بسامد (Hz)"]],
        phase: [["phaseTemperature", "دما (K)"], ["phasePressure", "فشار (Pa)"], ["tripleTemperature", "دمای نقطه سه‌گانه (K)"], ["criticalTemperature", "دمای بحرانی (K)"]],
        orbitalModel: [["atomicNumber", "عدد اتمی (۱ تا ۱۱۸)"], ["ionCharge", "بار یون (اتم خنثی = ۰)"], ["bohrN", "تراز n برای مدل بور"]],
        schrodingerModel: [["schrodingerZ", "بار هسته‌ای مؤثر Z (برای اتم هیدروژن ۱)"], ["quantumN", "عدد کوانتومی اصلی n (۱ تا ۷)"], ["quantumL", "عدد کوانتومی فرعی l (۰ تا ۳)", "select", ["0", "1", "2", "3"]], ["quantumM", "عدد کوانتومی مغناطیسی m (از -l تا +l)"], ["quantumSpin", "عدد کوانتومی اسپین ms", "select", ["+1/2", "-1/2"]]],
        moleculeModel: [["moleculeFormula", "فرمول مولکولی", "text", "H2O"]],
    },
    arabic: {
        triliteral: [["root", "ریشه سه‌حرفی با فاصله یا بدون فاصله", "text", "ك ت ب"], ["bab", "باب ثلاثی مجرد", "select", ["نَصَرَ يَنْصُرُ", "ضَرَبَ يَضْرِبُ", "فَتَحَ يَفْتَحُ", "عَلِمَ يَعْلَمُ", "كَرُمَ يَكْرُمُ", "حَسِبَ يَحْسِبُ"]], ["person", "صیغه", "select", ["هو", "هي", "أنتَ", "أنتِ", "أنا", "نحن"]]],
        augmented: [["root", "ریشه سه‌حرفی", "text", "ك ت ب"], ["form", "باب ثلاثی مزید", "select", ["II فعّل", "III فاعل", "IV أفعل", "V تفعّل", "VI تفاعل", "VII انفعل", "VIII افتعل", "IX افعلّ", "X استفعل"]]],
        verbTenses: [["root", "ریشه سه‌حرفی", "text", "ك ت ب"], ["tense", "زمان", "select", ["ماضی", "مضارع", "امر", "نهی"]], ["bab", "باب ثلاثی مجرد", "select", ["نَصَرَ يَنْصُرُ", "ضَرَبَ يَضْرِبُ", "فَتَحَ يَفْتَحُ", "عَلِمَ يَعْلَمُ", "كَرُمَ يَكْرُمُ", "حَسِبَ يَحْسِبُ"]]],
        nounDerivation: [["root", "ریشه سه‌حرفی", "text", "ك ت ب"], ["form", "باب", "select", ["I مجرد", "II فعّل", "III فاعل", "IV أفعل", "V تفعّل", "VI تفاعل", "VII انفعل", "VIII افتعل", "X استفعل"]]],
        verbVoice: [["verb", "فعل عربی", "text", "كَتَبَ" ]], grammarCase: [["sentenceText", "عبارت عربی", "text", "إنَّ الطالبَ مجتهدٌ"]],
        syntax: [["sentenceText", "جمله عربی", "text", "ذهبَ الطالبُ إلى المدرسةِ"]], translation: [["sentenceText", "متن عربی", "text", "العلم نورٌ"]],
        rhetoric: [["sentenceText", "عبارت عربی", "text", "العلم كالنور"]], numbers: [["number", "عدد", "number"]],
    },
    advancedArabic: {
        augmented: [["root", "ریشه سه‌حرفی", "text", "ع ل م"], ["form", "باب", "select", ["II فعّل", "III فاعل", "IV أفعل", "V تفعّل", "VI تفاعل", "VII انفعل", "VIII افتعل", "IX افعلّ", "X استفعل"]]],
        irregular: [["verb", "فعل نمونه", "text", "قال"], ["kind", "نوع فعل", "select", ["مثال", "اجوف", "ناقص", "لفیف مفروق", "لفیف مقرون"]]],
        i3lal: [["verb", "فعل یا ریشه", "text", "قَوَلَ"]], derivation: [["root", "ریشه", "text", "غ ف ر"]],
        syntax: [["sentenceText", "جمله", "text", "لم يذهبْ الطالبُ"]], conditional: [["sentenceText", "جمله شرطی", "text", "إن تجتهد تنجح"]],
        exception: [["sentenceText", "جمله استثنا", "text", "حضر الطلاب إلا طالباً"]], rhetoric: [["sentenceText", "عبارت", "text", "هو بحرٌ في الكرم"]],
        translation: [["sentenceText", "متن", "text", "إنما الأعمال بالنيات"]],
    },
    persian: {
        meaning: [["word", "واژه یا عبارت", "text", "خرد"], ["context", "جمله برای تشخیص معنی", "text", "خرد چراغ راه زندگی است"]],
        translation: [["sentenceText", "متن فارسی برای ترجمه", "text", "دانش راه رسیدن به آگاهی است."]],
        synonym: [["word", "واژه", "text", "زیبا"]], grammarRole: [["sentenceText", "جمله", "text", "دانش‌آموز کتاب را خواند"]],
        sentence: [["sentenceText", "جمله", "text", "هوای بهاری بسیار دل‌انگیز است"]], rhetoric: [["sentenceText", "بیت یا عبارت", "text", "ابر می‌گرید و باغ می‌خندد"]],
        spelling: [["word", "واژه یا عبارت", "text", "گزارش"]], literature: [["sentenceText", "بیت یا عبارت", "text", "توانا بود هر که دانا بود"]],
        prosody: [["sentenceText", "مصراع یا بیت", "text", "توانا بود هر که دانا بود"]], literaryHistory: [["author", "نام شاعر یا نویسنده", "text", "فردوسی"]],
        semanticRelation: [["sentenceText", "بیت یا عبارت اول", "text", "توانا بود هر که دانا بود"], ["secondText", "بیت یا عبارت دوم", "text", "ز دانش دل پیر برنا بود"]],
    },
    advancedPersian: {
        translation: [["sentenceText", "متن فارسی برای ترجمه", "text", "ادبیات آینه فرهنگ و اندیشه هر جامعه است."]],
        rhetoric: [["sentenceText", "بیت یا عبارت", "text", "ابر می‌گرید و باغ می‌خندد"]], grammarRole: [["sentenceText", "جمله", "text", "آن دانش‌آموز کوشا کتاب تازه را خواند"]],
        prosody: [["sentenceText", "مصراع یا بیت", "text", "توانا بود هر که دانا بود"]], literaryHistory: [["author", "شاعر یا نویسنده", "text", "حافظ"]],
        semanticRelation: [["sentenceText", "عبارت اول", "text", "توانا بود هر که دانا بود"], ["secondText", "عبارت دوم", "text", "ز دانش دل پیر برنا بود"]],
        sentence: [["sentenceText", "جمله مرکب", "text", "اگر بکوشی، به هدفی که داری می‌رسی"]], spelling: [["word", "عبارت برای ویرایش", "text", "می رود"]], literature: [["sentenceText", "متن ادبی", "text", "به نام خداوند جان و خرد"]],
    },
    english: {
        meaning: [["word", "Word or sentence", "text", "break the ice"]],
        translation: [["sentenceText", "Text to translate", "text", "Learning opens new opportunities." ]],
        tenses: [["subject", "Subject", "text", "She"], ["verb", "Verb", "text", "study"], ["tense", "Tense", "select", ["Present Simple", "Present Continuous", "Present Perfect", "Past Simple", "Past Continuous", "Past Perfect", "Future Simple", "Future Perfect"]]],
        parts: [["sentenceText", "Sentence", "text", "The clever student quickly solved the problem."]], passive: [["sentenceText", "Active sentence", "text", "They built the bridge in 1990."]],
        conditionals: [["sentenceText", "Conditional sentence", "text", "If I had studied, I would have passed."]], modals: [["sentenceText", "Sentence", "text", "You should have called me."]],
        articles: [["sentenceText", "Sentence", "text", "She bought an apple and a book."]], prepositions: [["sentenceText", "Sentence", "text", "The book is on the table."]],
        reported: [["sentenceText", "Direct speech", "text", "He said, 'I am tired.'"]], relative: [["sentenceText", "Sentence", "text", "The woman who lives next door is a doctor."]],
        comparison: [["sentenceText", "Sentence", "text", "This test is more difficult than that one."]], wordFormation: [["word", "Base word", "text", "happy"]], phrasal: [["word", "Phrasal verb", "text", "give up"]],
        sentence: [["sentenceText", "Sentence", "text", "Although it was raining, we went outside."]],
    },
    advancedEnglish: {
        conditionals: [["sentenceText", "Sentence", "text", "Had I known, I would have helped."]], inversion: [["sentenceText", "Sentence", "text", "Never have I seen such a view."]],
        subjunctive: [["sentenceText", "Sentence", "text", "I suggest that he be present."]], cleft: [["sentenceText", "Sentence", "text", "It was John who broke the window."]],
        participle: [["sentenceText", "Sentence", "text", "Having finished the work, she left."]], advancedTenses: [["sentenceText", "Sentence", "text", "She will have been working for five hours."]],
        passive: [["sentenceText", "Sentence", "text", "The results are expected to be announced tomorrow."]], reported: [["sentenceText", "Sentence", "text", "She said that she had been waiting."]],
        connectors: [["sentenceText", "Paragraph", "text", "Although the task was difficult, we completed it; therefore, we learned a lot."]], academic: [["word", "Word or phrase", "text", "significant"]],
        sentence: [["sentenceText", "Complex sentence", "text", "What surprised me was that nobody complained."]], translation: [["sentenceText", "Text", "text", "Despite the obstacles, the team achieved its objective."]],
    },
    advancedGeography: {
        globe: [], coordinates: [["lat", "عرض جغرافیایی", "number"], ["lon", "طول جغرافیایی", "number"]],
        distance: [["lat1", "عرض نقطه اول", "number"], ["lon1", "طول نقطه اول", "number"], ["lat2", "عرض نقطه دوم", "number"], ["lon2", "طول نقطه دوم", "number"]],
        bearing: [["lat1", "عرض مبدأ", "number"], ["lon1", "طول مبدأ", "number"], ["lat2", "عرض مقصد", "number"], ["lon2", "طول مقصد", "number"]],
        timezone: [["lon", "طول جغرافیایی", "number"], ["utc", "ساعت UTC به صورت اعشاری", "number"]],
        mapScale: [["mapDistance", "فاصله روی نقشه (سانتی‌متر)", "number"], ["scale", "مقیاس (مثلاً 50000)", "number"]],
        gradient: [["rise", "اختلاف ارتفاع (متر)", "number"], ["run", "فاصله افقی (متر)", "number"]],
        population: [["population", "جمعیت", "number"], ["area", "مساحت (کیلومتر مربع)", "number"], ["growth", "نرخ رشد سالانه درصد", "number"], ["years", "تعداد سال", "number"]],
        climate: [["tmax", "میانگین دمای گرم‌ترین ماه", "number"], ["tmin", "میانگین دمای سردترین ماه", "number"], ["rain", "بارش سالانه (میلی‌متر)", "number"]],
        dayLength: [["lat", "عرض جغرافیایی", "number"], ["declination", "میل خورشید به درجه", "number"]],
        projection: [["lat", "عرض جغرافیایی", "number"], ["lon", "طول جغرافیایی", "number"]],
    },


};

/* =========================================================
   DEFAULT VALUES
========================================================= */

const DEFAULTS = {
    expression: "sin(30 deg) + sqrt(25)",
    a: "2",
    b: "4",
    c: "2",
    d: "3",
    innerR: "2",
    baseArea: "20",
    basePerimeter: "18",
    x1: "1", y1: "2", x2: "5", y2: "6",
    n: "5",
    r: "2",
    h: "10",
    x: "2",
    xmin: "-10",
    xmax: "10",
    y: "0",
    data: "2,4,5,8,10",
    setA: "1,2,3",
    setB: "2,3,4",
    matrixA: "1,2;3,4",
    matrixB: "5,6;7,8",
    favorable: "2",
    total: "6",
    intersection: "0.2",
    event: "0.5",
    value: "10",
    base: "2",
    type: "arithmetic",
    sign: "<=",

    a1: "2",
    angle: "30",
    mass: "2",
    mass2: "5",
    velocity: "10",
    initialVelocity: "0",
    finalVelocity: "20",
    acceleration: "5",
    time: "4",
    distance: "100",
    height: "10",
    gravity: "9.81",
    force: "20",
    friction: "5",
    work: "100",
    power: "50",
    pressure: "100000",
    area: "2",
    density: "1000",
    depth: "5",
    volume: "0.01",
    temperature: "25",
    specificHeat: "4200",
    temperatureChange: "10",
    voltage: "12",
    current: "2",
    resistance: "6",
    resistance2: "12",
    charge: "10",
    frequency: "50",
    wavelength: "2",
    waveSpeed: "340",
    focalLength: "10",
    objectDistance: "30",
    refractiveIndex: "1.5",
    incidenceAngle: "30",

    angularVelocity: "5",
    angularAcceleration: "2",
    angularTime: "4",
    momentOfInertia: "3",
    torque: "10",
    circleRadius: "2",
    centripetalSpeed: "10",
    impulse: "5",
    springConstant: "100",
    springDisplacement: "0.2",
    amplitude: "0.1",
    springMass: "2",
    pendulumLength: "1",

    gasPressure: "101325",
    gasVolume: "0.02",
    gasMoles: "1",
    gasTemperature: "300", vdwVolume: "24.5",
    gasGamma: "1.4",
    heatInput: "500",
    workOutput: "200",
    entropyTemperature: "300",

    electricCharge: "0.000001",
    electricDistance: "0.1",
    magneticField: "0.5",
    magneticVelocity: "10",
    magneticAngle: "90",
    wireLength: "2",
    wireCurrent: "5",
    capacitance: "0.000001",
    inductance: "0.01",

    relativisticVelocity: "150000000",
    restMass: "1",
    properTime: "2",
    wavelengthQuantum: "5e-7",
    photonFrequency: "5e14",
    quantumN: "2",

    halfLife: "10",
    elapsedTime: "20",
    initialNuclei: "1000",
    decayConstant: "0.01",

    slitDistance: "0.001",
    screenDistance: "2",
    lightWavelength: "5.5e-7",

    sourceFrequency: "500",
    observerVelocity: "10",
    sourceVelocity: "5",
    soundSpeed: "340",

    orbitalMass: "5.972e24",
    orbitalRadius: "6.771e6",
    advancedValue: "1",
    astroDistance: "1.496e11", astroValue: "1", astroUnit: "AU", objectDiameter: "1.3927e9", objectDistance: "1.496e11",
    orbitalPeriodDays: "365.256", centralMassSolar: "1", planetMass: "5.972e24", planetRadius: "6.371e6",
    absoluteMagnitude: "4.83", distanceParsec: "10", parallaxArcsec: "0.1", moonAgeDays: "7.4",
    blackbodyTemperature: "5778", observedWavelength: "6.5e-7", emittedWavelength: "5e-7",
    hubbleDistanceMpc: "100", hubbleConstant: "70", astroMass: "5.972e24", astroRadius: "6.371e6",
    orbitMass: "5.972e24", orbitRadius: "6.771e6", periodMass: "5.972e24", periodRadius: "6.771e6",
    starRadiusSolar: "1", starTemperature: "5778", telescopeDiameter: "0.1", telescopeWavelength: "5.5e-7",
    blackHoleMass: "1.989e30", starLuminosity: "3.828e26", starDistance: "1.496e11",
    atomicNumber: "8", ionCharge: "0", formula: "H2O", sampleMass: "18", moleCount: "1",
    soluteMoles: "0.5", solutionVolume: "1", soluteMass: "10", solventMass: "0.5", equivalentFactor: "1",
    initialMolarity: "2", initialVolume: "0.1", finalVolume: "0.5", solutionMass: "100", soluteVolume: "10",
    acidConcentration: "0.001", acidKind: "acid", weakConcentration: "0.1", equilibriumK: "1.8e-5", waterKw: "1e-14", waterHydrogen: "1e-7", waterHydroxide: "1e-7",
    bufferPka: "4.76", baseMoles: "0.2", acidMoles: "0.2", reactionA: "1", reactionB: "1", gasDeltaN: "0",
    initialPressure: "101325", initialVolume: "1", initialTemperature: "300", finalPressure: "101325", finalVolume: "1", finalTemperature: "300",
    totalPressure: "101325", gasMoleFraction: "0.5", vdwA: "1.36", vdwB: "0.0318",
    reaction: "2H2 + O2 -> 2H2O", reactantMolesA: "2", reactantCoeffA: "2", reactantMolesB: "1", reactantCoeffB: "1",
    theoreticalMass: "10", actualMass: "8", enthalpyReactants: "0", enthalpyProducts: "-285.8", hessSteps: "-100,40,-20",
    deltaH: "-100", deltaS: "-150", chemTemperature: "298.15", concentrationChange: "0.2", reactionTime: "10", rateOrder: "1", rateConstant: "0.05",
    rateConstant1: "0.01", rateConstant2: "0.04", temperature1: "300", temperature2: "350", initialConcentration: "1", stepK1: "0.2", stepK2: "0.1",
    cathodePotential: "0.34", anodePotential: "-0.76", electronCount: "2", currentAmp: "2", electrolysisTime: "3600", electroMolarMass: "63.546",
    oxidationFormula: "KMnO4", carbonMass: "40", hydrogenMass: "6.7", oxygenMass: "53.3", nitrogenMass: "0", empiricalMolarMass: "180",
    absorbance: "0.5", molarAbsorptivity: "100", pathLength: "1", cationConcentration: "0.01", anionConcentration: "0.02", ionCationPower: "1", ionAnionPower: "2",
    molality: "1", vanthoff: "2", boilingConstant: "0.512", freezingConstant: "1.86", solubilityKsp: "1.8e-10", commonIonConcentration: "0.01", saltCationStoich: "1", saltAnionStoich: "1", bondType: "covalent", electronegativityA: "3.44", electronegativityB: "2.20",
    centralElement: "O", bondedAtoms: "2", lonePairs: "2", moleculeFormula: "H2O", isomerA: "C2H6O", isomerB: "C2H6O", organicFormula: "CH3CH2OH", spectralWavelength: "500", spectralFrequency: "6e14",
    phaseTemperature: "300", phasePressure: "101325", tripleTemperature: "273.16", criticalTemperature: "647.1", bohrN: "2", moleculeFormula: "H2O",
    root: "ك ت ب", person: "هو", form: "II فعّل", tense: "ماضی", verb: "كَتَبَ", kind: "اجوف", sentenceText: "العلم نورٌ", secondText: "ز دانش دل پیر برنا بود", word: "زیبا", context: "", author: "فردوسی", number: "25",
    subject: "She", growth: "2", years: "10", lat: "35.7", lon: "51.4", lat1: "35.7", lon1: "51.4", lat2: "48.85", lon2: "2.35", utc: "0", mapDistance: "3", scale: "50000", rise: "250", run: "1000", tmax: "30", tmin: "5", rain: "450", declination: "23.44", population: "100000", secondText: "ز دانش دل پیر برنا بود",
};

/* =========================================================
   HELPERS
========================================================= */

const number = (value, name = "مقدار") => {
    const result = Number(value);

    if (!Number.isFinite(result)) {
        throw new Error(`${name} باید یک عدد معتبر باشد.`);
    }

    return result;
};

const positive = (value, name) => {
    const result = number(value, name);

    if (result <= 0) {
        throw new Error(`${name} باید بزرگ‌تر از صفر باشد.`);
    }

    return result;
};

const fmt = (value, digits = 8) => {
    if (typeof value === "bigint") return value.toString();

    if (typeof value === "string") return value;

    if (Array.isArray(value)) {
        return value.map((item) => fmt(item, digits)).join(", ");
    }

    if (value === Infinity) return "∞";
    if (value === -Infinity) return "-∞";

    if (!Number.isFinite(Number(value))) return String(value);

    const n = Number(value);

    if (Math.abs(n) < 1e-12 && n !== 0) {
        return n.toExponential(5);
    }

    return Number(n.toPrecision(digits)).toString();
};

const result = (...items) =>
    items.map(([label, value, unit = ""]) => ({
        label,
        value: fmt(value),
        unit,
    }));

const parseList = (value) => {
    const items = String(value)
        .split(",")
        .map((x) => Number(x.trim()));

    if (!items.length || items.some((x) => !Number.isFinite(x))) {
        throw new Error("داده‌ها را با کاما و به‌صورت عددی وارد کن.");
    }

    return items;
};

const parseMatrix = (value) => {
    try {
        const matrix = String(value)
            .trim()
            .split(";")
            .map((row) =>
                row.split(",").map((x) => Number(x.trim()))
            );

        if (
            !matrix.length ||
            matrix.some((row) =>
                row.length !== matrix[0].length ||
                row.some((x) => !Number.isFinite(x))
            )
        ) {
            throw new Error();
        }

        return matrix;
    } catch {
        throw new Error("ماتریس را مثل 1,2;3,4 وارد کن.");
    }
};

const gcd = (a, b) => {
    a = Math.abs(Math.trunc(a));
    b = Math.abs(Math.trunc(b));

    while (b) {
        [a, b] = [b, a % b];
    }

    return a;
};

const lcm = (a, b) => {
    if (a === 0 || b === 0) return 0;
    return Math.abs(a * b) / gcd(a, b);
};

const factorial = (n) => {
    n = number(n);

    if (!Number.isInteger(n) || n < 0 || n > 170) {
        throw new Error("عدد فاکتوریل باید صحیح و بین ۰ تا ۱۷۰ باشد.");
    }

    let value = 1;

    for (let i = 2; i <= n; i++) value *= i;

    return value;
};

const permutation = (n, r) => {
    if (
        !Number.isInteger(n) ||
        !Number.isInteger(r) ||
        n < 0 ||
        r < 0 ||
        r > n
    ) {
        throw new Error("مقادیر جایگشت معتبر نیستند.");
    }

    let answer = 1;

    for (let i = n - r + 1; i <= n; i++) {
        answer *= i;
    }

    return answer;
};

const combination = (n, r) => {
    return permutation(n, r) / factorial(r);
};

const mean = (data) =>
    data.reduce((sum, x) => sum + x, 0) / data.length;

const variance = (data) => {
    const avg = mean(data);

    return data.reduce(
        (sum, x) => sum + (x - avg) ** 2,
        0
    ) / data.length;
};

const median = (data) => {
    const sorted = [...data].sort((a, b) => a - b);
    const middle = Math.floor(sorted.length / 2);

    return sorted.length % 2
        ? sorted[middle]
        : (sorted[middle - 1] + sorted[middle]) / 2;
};

const mode = (data) => {
    const counts = {};

    data.forEach((x) => {
        counts[x] = (counts[x] || 0) + 1;
    });

    const max = Math.max(...Object.values(counts));

    return Object.keys(counts)
        .filter((key) => counts[key] === max)
        .map(Number);
};

const matrixToString = (matrix) => {
    const rows = math.format(matrix, {
        notation: "fixed",
        precision: 6,
    });

    return String(rows);
};

const evalExpression = (expression, scope = {}) => {
    if (!String(expression).trim()) {
        throw new Error("عبارت ریاضی را وارد کن.");
    }

    return math.evaluate(expression, scope);
};

/* =========================================================
   CHEMISTRY DATA + CALCULATIONS
========================================================= */

const ELEMENT_ROWS = `
1|H|هیدروژن|1.008|1|1|nonmetal|s
2|He|هلیم|4.0026|18|1|noble|s
3|Li|لیتیم|6.94|1|2|alkali|s
4|Be|بریلیم|9.0122|2|2|alkaline|s
5|B|بور|10.81|13|2|metalloid|p
6|C|کربن|12.011|14|2|nonmetal|p
7|N|نیتروژن|14.007|15|2|nonmetal|p
8|O|اکسیژن|15.999|16|2|nonmetal|p
9|F|فلوئور|18.998|17|2|halogen|p
10|Ne|نئون|20.180|18|2|noble|p
11|Na|سدیم|22.990|1|3|alkali|s
12|Mg|منیزیم|24.305|2|3|alkaline|s
13|Al|آلومینیوم|26.982|13|3|post|p
14|Si|سیلیسیم|28.085|14|3|metalloid|p
15|P|فسفر|30.974|15|3|nonmetal|p
16|S|گوگرد|32.06|16|3|nonmetal|p
17|Cl|کلر|35.45|17|3|halogen|p
18|Ar|آرگون|39.948|18|3|noble|p
19|K|پتاسیم|39.098|1|4|alkali|s
20|Ca|کلسیم|40.078|2|4|alkaline|s
21|Sc|اسکاندیم|44.956|3|4|transition|d
22|Ti|تیتانیم|47.867|4|4|transition|d
23|V|وانادیم|50.942|5|4|transition|d
24|Cr|کروم|51.996|6|4|transition|d
25|Mn|منگنز|54.938|7|4|transition|d
26|Fe|آهن|55.845|8|4|transition|d
27|Co|کبالت|58.933|9|4|transition|d
28|Ni|نیکل|58.693|10|4|transition|d
29|Cu|مس|63.546|11|4|transition|d
30|Zn|روی|65.38|12|4|transition|d
31|Ga|گالیم|69.723|13|4|post|p
32|Ge|ژرمانیم|72.630|14|4|metalloid|p
33|As|آرسنیک|74.922|15|4|metalloid|p
34|Se|سلنیم|78.971|16|4|nonmetal|p
35|Br|برم|79.904|17|4|halogen|p
36|Kr|کریپتون|83.798|18|4|noble|p
37|Rb|روبیدیم|85.468|1|5|alkali|s
38|Sr|استرانسیم|87.62|2|5|alkaline|s
39|Y|ایتریم|88.906|3|5|transition|d
40|Zr|زیرکونیم|91.224|4|5|transition|d
41|Nb|نیوبیم|92.906|5|5|transition|d
42|Mo|مولیبدن|95.95|6|5|transition|d
43|Tc|تکنسیم|98|7|5|transition|d
44|Ru|روتنیم|101.07|8|5|transition|d
45|Rh|رودیم|102.91|9|5|transition|d
46|Pd|پالادیم|106.42|10|5|transition|d
47|Ag|نقره|107.87|11|5|transition|d
48|Cd|کادمیم|112.41|12|5|transition|d
49|In|ایندیم|114.82|13|5|post|p
50|Sn|قلع|118.71|14|5|post|p
51|Sb|آنتیموان|121.76|15|5|metalloid|p
52|Te|تلوریم|127.60|16|5|metalloid|p
53|I|ید|126.90|17|5|halogen|p
54|Xe|زنون|131.29|18|5|noble|p
55|Cs|سزیم|132.91|1|6|alkali|s
56|Ba|باریم|137.33|2|6|alkaline|s
57|La|لانتان|138.91|3|6|lanthanoid|f
58|Ce|سریم|140.12|4|6|lanthanoid|f
59|Pr|پرازئودیمیم|140.91|5|6|lanthanoid|f
60|Nd|نئودیمیم|144.24|6|6|lanthanoid|f
61|Pm|پرومتیم|145|7|6|lanthanoid|f
62|Sm|ساماریم|150.36|8|6|lanthanoid|f
63|Eu|یوروپیم|151.96|9|6|lanthanoid|f
64|Gd|گادولینیم|157.25|10|6|lanthanoid|f
65|Tb|تربیم|158.93|11|6|lanthanoid|f
66|Dy|دیسپروزیم|162.50|12|6|lanthanoid|f
67|Ho|هولمیم|164.93|13|6|lanthanoid|f
68|Er|اربیوم|167.26|14|6|lanthanoid|f
69|Tm|تولیم|168.93|15|6|lanthanoid|f
70|Yb|ایتربیم|173.05|16|6|lanthanoid|f
71|Lu|لوتتیم|174.97|17|6|lanthanoid|f
72|Hf|هافنیم|178.49|4|6|transition|d
73|Ta|تانتال|180.95|5|6|transition|d
74|W|تنگستن|183.84|6|6|transition|d
75|Re|رنیم|186.21|7|6|transition|d
76|Os|اسمیم|190.23|8|6|transition|d
77|Ir|ایریدیم|192.22|9|6|transition|d
78|Pt|پلاتین|195.08|10|6|transition|d
79|Au|طلا|196.97|11|6|transition|d
80|Hg|جیوه|200.59|12|6|transition|d
81|Tl|تالیم|204.38|13|6|post|p
82|Pb|سرب|207.2|14|6|post|p
83|Bi|بیسموت|208.98|15|6|post|p
84|Po|پولونیم|209|16|6|post|p
85|At|استاتین|210|17|6|halogen|p
86|Rn|رادون|222|18|6|noble|p
87|Fr|فرانسیم|223|1|7|alkali|s
88|Ra|رادیم|226|2|7|alkaline|s
89|Ac|اکتینیم|227|3|7|actinoid|f
90|Th|توریم|232.04|4|7|actinoid|f
91|Pa|پروتاکتینیم|231.04|5|7|actinoid|f
92|U|اورانیم|238.03|6|7|actinoid|f
93|Np|نپتونیم|237|7|7|actinoid|f
94|Pu|پلوتونیم|244|8|7|actinoid|f
95|Am|آمریسیم|243|9|7|actinoid|f
96|Cm|کوریم|247|10|7|actinoid|f
97|Bk|برکلیم|247|11|7|actinoid|f
98|Cf|کالیفرنیم|251|12|7|actinoid|f
99|Es|اینشتینیم|252|13|7|actinoid|f
100|Fm|فرمیم|257|14|7|actinoid|f
101|Md|مندلیفیم|258|15|7|actinoid|f
102|No|نوبلیم|259|16|7|actinoid|f
103|Lr|لارنسیم|266|17|7|actinoid|f
104|Rf|رادرفوردیم|267|4|7|transition|d
105|Db|دوبنیم|268|5|7|transition|d
106|Sg|سیبورگیم|269|6|7|transition|d
107|Bh|بوریم|270|7|7|transition|d
108|Hs|هاسیم|277|8|7|transition|d
109|Mt|مایتنریم|278|9|7|transition|d
110|Ds|دارمشتاتیم|281|10|7|transition|d
111|Rg|رونتگنیم|282|11|7|transition|d
112|Cn|کوپرنیسیم|285|12|7|transition|d
113|Nh|نیهونیم|286|13|7|post|p
114|Fl|فلروویم|289|14|7|post|p
115|Mc|موسکوویم|290|15|7|post|p
116|Lv|لیورموریم|293|16|7|post|p
117|Ts|تنسین|294|17|7|halogen|p
118|Og|اوگانسون|294|18|7|noble|p`.trim();

const ELEMENTS = ELEMENT_ROWS.split("\n").map(line => {
    const [z, symbol, name, mass, group, period, family, block] = line.split("|");
    return { z: +z, symbol, name, mass: +mass, group: +group, period: +period, family, block };
});
const ELEMENT_BY_SYMBOL = Object.fromEntries(ELEMENTS.map(e => [e.symbol, e]));
const ORBITALS = [[1,"s",2],[2,"s",2],[2,"p",6],[3,"s",2],[3,"p",6],[4,"s",2],[3,"d",10],[4,"p",6],[5,"s",2],[4,"d",10],[5,"p",6],[6,"s",2],[4,"f",14],[5,"d",10],[6,"p",6],[7,"s",2],[5,"f",14],[6,"d",10],[7,"p",6]];
const CONFIG_EXCEPTIONS = {24:[[4,"s",1],[3,"d",5]],29:[[4,"s",1],[3,"d",10]],41:[[5,"s",1],[4,"d",4]],42:[[5,"s",1],[4,"d",5]],44:[[5,"s",1],[4,"d",7]],45:[[5,"s",1],[4,"d",8]],46:[[5,"s",0],[4,"d",10]],47:[[5,"s",1],[4,"d",10]],57:[[6,"s",2],[5,"d",1]],58:[[6,"s",2],[4,"f",1],[5,"d",1]],64:[[6,"s",2],[4,"f",7],[5,"d",1]],78:[[6,"s",1],[5,"d",9]],79:[[6,"s",1],[5,"d",10]],89:[[7,"s",2],[6,"d",1]],90:[[7,"s",2],[6,"d",2]],91:[[7,"s",2],[5,"f",2],[6,"d",1]],92:[[7,"s",2],[5,"f",3],[6,"d",1]],93:[[7,"s",2],[5,"f",4],[6,"d",1]],96:[[7,"s",2],[5,"f",7],[6,"d",1]],103:[[7,"s",2],[5,"f",14],[7,"p",1]] };
function electronConfiguration(z) {
    let left = z; const occ = [];
    for (const [n, sub, cap] of ORBITALS) { if (left <= 0) break; const count = Math.min(left, cap); if (count) occ.push([n, sub, count]); left -= count; }
    if (CONFIG_EXCEPTIONS[z]) {
        const map = new Map(occ.map(x => [`${x[0]}${x[1]}`, x[2]]));
        for (const [n, sub, count] of CONFIG_EXCEPTIONS[z]) map.set(`${n}${sub}`, count);
        return ORBITALS.map(([n, sub]) => [n, sub, map.get(`${n}${sub}`) || 0]).filter(x => x[2]);
    }
    return occ;
}
const configText = conf => conf.map(([n,s,c]) => `${n}${s}${String(c).replace(/\d/g,d=>"⁰¹²³⁴⁵⁶⁷⁸⁹"[+d])}`).join(" ");
function ionConfiguration(z, charge = 0) {
    const conf=electronConfiguration(z).map(x=>[...x]);
    if(charge>0){let remove=charge;const order=[...conf].sort((a,b)=>b[0]-a[0]||((a[1]==="s"?0:a[1]==="p"?1:a[1]==="d"?2:3)-(b[1]==="s"?0:b[1]==="p"?1:b[1]==="d"?2:3)));for(const entry of order){const take=Math.min(remove,entry[2]);entry[2]-=take;remove-=take;if(!remove)break;}}
    if(charge<0){let add=-charge;for(const [nn,sub,cap] of ORBITALS){const found=conf.find(x=>x[0]===nn&&x[1]===sub);const count=found?found[2]:0;if(count<cap){const take=Math.min(add,cap-count);if(found)found[2]+=take;else conf.push([nn,sub,take]);add-=take;if(!add)break;}}}
    return conf.filter(x=>x[2]>0);
}
function electronShellCounts(z, charge=0) { const counts={};ionConfiguration(z,charge).forEach(([n,s,c])=>counts[n]=(counts[n]||0)+c);return counts; }
function parseChemicalFormula(formula) {
    const text = String(formula || "").replace(/\s+/g, "");
    if (!text) throw new Error("فرمول شیمیایی را وارد کن.");
    let i = 0;
    function group() {
        const counts = {};
        while (i < text.length && text[i] !== ")") {
            if (text[i] === "(") { i++; const inner = group(); if (text[i] !== ")") throw new Error("پرانتز فرمول بسته نشده است."); i++; const m = text.slice(i).match(/^\d+/); const mult = m ? +m[0] : 1; if (m) i += m[0].length; Object.entries(inner).forEach(([k,v])=>counts[k]=(counts[k]||0)+v*mult); continue; }
            const m = text.slice(i).match(/^([A-Z][a-z]?)(\d*)/); if (!m) throw new Error(`فرمول در بخش «${text.slice(i)}» قابل تشخیص نیست.`);
            if (!ELEMENT_BY_SYMBOL[m[1]]) throw new Error(`نماد عنصر ${m[1]} در جدول شناخته‌شده نیست.`);
            counts[m[1]] = (counts[m[1]] || 0) + (m[2] ? +m[2] : 1); i += m[0].length;
        }
        return counts;
    }
    const counts = group(); if (i !== text.length) throw new Error("ساختار فرمول معتبر نیست."); return counts;
}
function molarMass(formula) { const atoms = parseChemicalFormula(formula); return Object.entries(atoms).reduce((sum,[sym,count])=>sum+ELEMENT_BY_SYMBOL[sym].mass*count,0); }
function balanceEquation(equation) {
    const halves = String(equation).replace(/→|=/g,"->").split("->"); if (halves.length !== 2) throw new Error("واکنش را با -> بین واکنش‌دهنده و فرآورده بنویس.");
    const splitSide = side => side.split("+").map(x=>x.trim().replace(/^\d+\s*/,"")).filter(Boolean);
    const left=splitSide(halves[0]), right=splitSide(halves[1]); if (!left.length||!right.length||left.length+right.length>7) throw new Error("برای موازنه، حداقل دو ماده و حداکثر هفت ماده وارد کن.");
    const formulas=[...left,...right], elements=[...new Set(formulas.flatMap(f=>Object.keys(parseChemicalFormula(f))))];
    const rows=elements.map(el=>formulas.map((f,j)=>(parseChemicalFormula(f)[el]||0)*(j<left.length?1:-1)));
    const n=formulas.length; let solution=null;
    // Search small positive integer coefficients; practical for common classroom equations.
    function search(k, arr) { if (solution) return; if (k===n-1) { for(let v=1;v<=12;v++){const a=[...arr,v]; if(rows.every(row=>row.reduce((sum,c,j)=>sum+c*a[j],0)===0)){solution=a;return;}} return; } for(let v=1;v<=12;v++) search(k+1,[...arr,v]); }
    search(0,[]); if(!solution) throw new Error("موازنه خودکار برای این واکنش با ضرایب صحیح کوچک پیدا نشد؛ واکنش را بررسی کن.");
    const gcd=(a,b)=>b?gcd(b,a%b):a; const g=solution.reduce((a,b)=>gcd(a,b)); solution=solution.map(x=>x/g);
    return `${left.map((f,i)=>`${solution[i]===1?"":solution[i]}${f}`).join(" + ")} → ${right.map((f,i)=>`${solution[left.length+i]===1?"":solution[left.length+i]}${f}`).join(" + ")}`;
}
function calculateChemistry(type,v) {
    const n=k=>number(v[k],k), pos=k=>positive(v[k],k), R=CONSTANTS.R, NA=CONSTANTS.NA;
    switch(type) {
        case "electronConfig": case "orbitalModel": {
            const z=Math.round(pos("atomicNumber")); if(z>118) throw new Error("عدد اتمی باید بین ۱ تا ۱۱۸ باشد.");
            const charge=number(v.ionCharge||0); const element=ELEMENTS[z-1]; const electronCount=z-charge;
            if(electronCount<0||electronCount>118) throw new Error("بار یون واردشده معتبر نیست.");
            let conf=ionConfiguration(z,charge); const noble=[86,54,36,18,10,2].find(x=>x<=electronCount); const core=noble?electronConfiguration(noble):[]; const residual=conf.map(([nn,sub,count])=>[nn,sub,count-(core.find(x=>x[0]===nn&&x[1]===sub)?.[2]||0)]).filter(x=>x[2]>0); const short=noble?`[${ELEMENTS[noble-1].symbol}] ${configText(residual)}`:configText(conf);
            const highestShell=conf.length?Math.max(...conf.map(x=>x[0])):0;
            const valence=element.block==="d"?conf.filter(([nn,sub])=>sub==="d"||(sub==="s"&&nn===element.period)).reduce((a,x)=>a+x[2],0):element.block==="f"?conf.filter(([nn,sub])=>sub==="f"||(sub==="s"&&nn===element.period)).reduce((a,x)=>a+x[2],0):conf.filter(([nn])=>nn===highestShell).reduce((a,x)=>a+x[2],0);
            if(type==="orbitalModel"){const level=Math.max(1,Math.min(7,Math.round(n("bohrN"))));return result(["عنصر/یون",`${element.name} (${element.symbol}${charge?`${charge>0?"+":""}${charge}`:""})`],["تعداد الکترون",electronCount],["تراز اصلی n",level],["انرژی تقریبی تراز",-13.6*z*z/(level*level),"eV (مدل هیدروژن‌مانند)"],["شعاع تقریبی بور",0.529*level*level/z,"Å (مدل هیدروژن‌مانند)"],["تذکر", "برای اتم‌های چندالکترونی، این انرژی‌ها فقط تقریب مدل ساده بور هستند."]);}
            const orbitalBoxes=conf.map(([nn,sub,count])=>{const capacity=sub==="s"?1:sub==="p"?3:sub==="d"?5:7;let left=count;const boxes=Array.from({length:capacity},()=>{if(left<=0)return "□";left--;return "↑";});for(let i=0;i<capacity&&left>0;i++){boxes[i]="↑↓";left--;}return `${nn}${sub} ${boxes.map(x=>`[${x}]`).join("")}`;}).join(" | ");
            return result(["عنصر",`${element.name} (${element.symbol})`],["تعداد الکترون",electronCount],["آرایش کامل",configText(conf)],["آرایش فشرده",short],["الکترون‌های ظرفیت (تقریبی)",valence],["لایه اصلی",highestShell],["زیرلایه‌ها",conf.map(([nn,sub,count])=>`${nn}${sub}: ${count}`).join(" | ")],["نمودار اوربیتال (شماتیک)",orbitalBoxes],["قاعده یون",charge>0?"الکترون‌ها از لایه با n بزرگ‌تر جدا می‌شوند.":charge<0?"الکترون‌ها به زیرلایه بعدی افزوده می‌شوند.":"اتم خنثی"]);
        }
        case "schrodingerModel": {
            const z=pos("schrodingerZ"), nn=Math.round(pos("quantumN")), l=Math.round(number(v.quantumL)), m=Math.round(number(v.quantumM)), spin=String(v.quantumSpin||"+1/2");
            if(nn<1||nn>7) throw new Error("عدد کوانتومی اصلی n باید بین ۱ تا ۷ باشد.");
            if(!Number.isInteger(l)||l<0||l>3||l>=nn) throw new Error("عدد کوانتومی فرعی l باید از صفر تا n−۱ باشد و در این ابزار حداکثر ۳ است.");
            if(!Number.isInteger(m)||m < -l || m > l) throw new Error("عدد کوانتومی مغناطیسی m باید بین −l و +l باشد.");
            if(!["+1/2","-1/2"].includes(spin)) throw new Error("عدد کوانتومی اسپین معتبر نیست.");
            const orbitalNames=["s","p","d","f"], orbital=orbitalNames[l], radial=nn-l-1, angular=l;
            const energy=-13.605693*z*z/(nn*nn);
            return result(["اعداد کوانتومی",`n=${nn}, l=${l}, m=${m}, ms=${spin}`],["نوع اوربیتال",`${nn}${orbital}`],["ظرفیت زیرلایه",2*(2*l+1),"الکترون"],["تعداد اوربیتال‌های زیرلایه",2*l+1],["گره‌های شعاعی",radial],["گره‌های زاویه‌ای",angular],["مجموع گره‌ها",nn-1],["انرژی هیدروژن‌مانند",energy,"eV (تقریب با Z مؤثر واردشده)"],["تذکر مدل", "نمایش ابر احتمال آموزشی و شماتیک است؛ برای اتم‌های چندالکترونی، انرژی واقعی به برهم‌کنش الکترون‌ها و تابع موج دقیق وابسته است."]);
        }
        case "moles": { const mm=molarMass(v.formula); const hasMass=String(v.sampleMass??"").trim()!==""; const mol=hasMass?n("sampleMass")/mm:positive(v.moleCount,"تعداد مول"); const actualMass=mol*mm; return result(["جرم مولی",mm,"g/mol"],["تعداد مول",mol,"mol"],["جرم نمونه",actualMass,"g"],["تعداد ذرات",mol*NA,"ذره"],["فرمول",v.formula]); }
        case "solution": { const mol=n("soluteMoles"), vol=pos("solutionVolume"), mass=n("soluteMass"), solvent=pos("solventMass"), factor=pos("equivalentFactor"); return result(["مولاریته",mol/vol,"mol/L"],["مولالیته",mol/solvent,"mol/kg"],["نرمالیته",mol/vol*factor,"eq/L"],["غلظت جرمی",mass/vol,"g/L"]); }
        case "dilution": { const c1=n("initialMolarity"),v1=pos("initialVolume"),v2=pos("finalVolume"); if(v2<v1) throw new Error("حجم نهایی نباید از حجم اولیه کمتر باشد."); return result(["غلظت نهایی",c1*v1/v2,"mol/L"],["حجم حلال افزوده‌شده",v2-v1,"L"],["مول حل‌شونده ثابت",c1*v1,"mol"]); }
        case "concentrationPercent": { const m=n("soluteMass"),ms=pos("solutionMass"),vol=n("soluteVolume"),vs=pos("solutionVolume"); return result(["درصد جرمی",m/ms*100,"% w/w"],["درصد حجمی",vol/vs*100,"% v/v"],["غلظت جرمی",m/(vs/1000),"g/L"]); }
        case "ph": { const c=pos("acidConcentration"), acid=v.acidKind!=="base", ph=acid?-Math.log10(c):14+Math.log10(c); return result(["pH",ph],["pOH",14-ph],["ماهیت",ph<7?"اسیدی":ph>7?"بازی":"خنثی"],["فرض", "دمای ۲۵°C و رفتار ایده‌آل"]); }
        case "weakAcid": { const c=pos("weakConcentration"),k=pos("equilibriumK"); const x=(-k+Math.sqrt(k*k+4*k*c))/2; const isAcid=v.acidKind!=="base", ph=isAcid?-Math.log10(x):14+Math.log10(x); return result(["غلظت یونش‌یافته",x,"mol/L"],["درصد یونش",x/c*100,"%"],["pH تقریبی",ph],["pOH تقریبی",14-ph],["فرض", "اسید/باز تک‌پروتونی و تقریب محلول رقیق"]); }
        case "waterEquilibrium": { const kw=pos("waterKw"),h=pos("waterHydrogen"),oh=pos("waterHydroxide"); return result(["Kw واردشده",kw],["[H+][OH-]",h*oh],["pH",-Math.log10(h)],["pOH",-Math.log10(oh)],["رابطه", "Kw = [H+][OH-]"]); }
        case "buffer": { const pka=n("bufferPka"),b=pos("baseMoles"),a=pos("acidMoles"); return result(["pH بافر",pka+Math.log10(b/a)],["نسبت باز به اسید",b/a],["رابطه", "pH = pKa + log(nباز/nاسید)"]); }
        case "equilibrium": { const k=pos("equilibriumK"),t=pos("gasTemperature"),dn=n("gasDeltaN"); return result(["Kc",k],["Kp",k*Math.pow(0.082057*t,dn)],["دما",t,"K"],["Δn گازی",dn]); }
        case "gasIdeal": { const p=n("gasPressure"),vol=pos("gasVolume"),mol=pos("gasMoles"),t=pos("gasTemperature"); return result(["PV",p*vol,"J"],["فشار محاسبه‌شده",mol*R*t/vol,"Pa"],["حجم محاسبه‌شده",mol*R*t/p,"m³"],["دما محاسبه‌شده",p*vol/(mol*R),"K"]); }
        case "gasCombined": { const p1=pos("initialPressure"),v1=pos("initialVolume"),t1=pos("initialTemperature"),p2=pos("finalPressure"),v2=pos("finalVolume"),t2=pos("finalTemperature"); return result(["P1V1/T1",p1*v1/t1],["P2V2/T2",p2*v2/t2],["فشار نهایی سازگار",p1*v1*t2/(t1*v2)]); }
        case "gasDalton": { const p=pos("totalPressure"),x=n("gasMoleFraction"); if(x<0||x>1) throw new Error("کسر مولی باید بین صفر و یک باشد."); return result(["فشار جزئی",p*x,"Pa"],["کسر مولی",x],["سهم سایر گازها",p*(1-x),"Pa"]); }
        case "gasVanDerWaals": { const a=pos("vdwA"),b=pos("vdwB"),mol=pos("gasMoles"),vol=pos("vdwVolume"),t=pos("gasTemperature"); if(vol<=mol*b) throw new Error("حجم باید از nb بزرگ‌تر باشد."); return result(["فشار واندروالس",(mol*0.082057*t/(vol-mol*b)-a*mol*mol/(vol*vol))*101325,"Pa (با a بر حسب L²·atm/mol² و b بر حسب L/mol)"],["حجم مولی",vol/mol,"L/mol"]); }
        case "balance": return result(["واکنش موازنه‌شده",balanceEquation(v.reaction)]);
        case "stoichiometry": { const balanced=balanceEquation(v.reaction); const a=pos("reactantMolesA"),ca=pos("reactantCoeffA"),b=pos("reactantMolesB"),cb=pos("reactantCoeffB"); const halves=balanced.split("→"),firstProduct=halves[1].split("+")[0].trim(),product=firstProduct.replace(/^\d+/,""); const coefficient=Number(firstProduct.match(/^\d+/)?.[0]||1); const extentA=a/ca,extentB=b/cb,extent=Math.min(extentA,extentB),productMol=extent*coefficient,mm=molarMass(product); return result(["واکنش موازنه‌شده",balanced],["واکنش‌دهنده محدودکننده",extentA<extentB?"اول":extentB<extentA?"دوم":"هر دو به نسبت استوکیومتری"],["مول نظری فرآورده اول",productMol,"mol"],["جرم مولی فرآورده اول",mm,"g/mol"],["جرم نظری فرآورده اول",productMol*mm,"g"],["محدودیت", "این محاسبه برای واکنش با یک فرآورده انجام می‌شود."]); }
        case "yield": { const th=pos("theoreticalMass"),act=pos("actualMass"); return result(["درصد بازده",act/th*100,"%"],["جرم محصول ازدست‌رفته نسبت به نظری",th-act,"g"]); }
        case "thermochemistry": { const hr=n("enthalpyReactants"),hp=n("enthalpyProducts"),steps=parseList(v.hessSteps); return result(["ΔH واکنش",hp-hr,"kJ"],["مجموع گام‌های قانون هس",steps.reduce((a,b)=>a+b,0),"kJ"]); }
        case "gibbs": { const dh=n("deltaH"),ds=n("deltaS"),t=pos("chemTemperature"),dg=dh-t*ds/1000; return result(["ΔG",dg,"kJ/mol"],["جهت خودبه‌خودی در شرایط داده‌شده",dg<0?"مساعد":dg>0?"نامساعد":"در تعادل"],["دما",t,"K"]); }
        case "kinetics": { const dc=n("concentrationChange"),t=pos("reactionTime"),order=n("rateOrder"),k=n("rateConstant"); return result(["سرعت متوسط",Math.abs(dc)/t,"mol·L⁻¹·s⁻¹"],["ثابت سرعت واردشده",k],["مرتبه واکنش",order]); }
        case "multiStepKinetics": { const a0=pos("initialConcentration"),k1=pos("stepK1"),k2=pos("stepK2"),t=pos("reactionTime"); if(Math.abs(k1-k2)<1e-12) throw new Error("برای این رابطه، دو ثابت سرعت نباید برابر باشند."); const A=a0*Math.exp(-k1*t),B=a0*k1/(k2-k1)*(Math.exp(-k1*t)-Math.exp(-k2*t)),C=a0-A-B; return result(["غلظت A",A,"M"],["غلظت حدواسط B",B,"M"],["غلظت محصول C",C,"M"],["مجموع غلظت‌ها",A+B+C,"M"]); }
        case "arrhenius": { const k1=pos("rateConstant1"),k2=pos("rateConstant2"),t1=pos("temperature1"),t2=pos("temperature2"); if(t1===t2) throw new Error("دو دما نباید برابر باشند."); const ea=R*Math.log(k2/k1)/(1/t1-1/t2); return result(["انرژی فعال‌سازی",ea/1000,"kJ/mol"],["ln(k2/k1)",Math.log(k2/k1)]); }
        case "electrochemistry": { const ec=n("electronCount"),t=pos("chemTemperature"),e0=n("cathodePotential")-n("anodePotential"),dg=-ec*96485*e0/1000; return result(["پتانسیل استاندارد سلول",e0,"V"],["ΔG استاندارد",dg,"kJ/mol"],["ثابت تعادل تقریبی",Math.exp(ec*96485*e0/(R*t))]); }
        case "faraday": { const I=pos("currentAmp"),t=pos("electrolysisTime"),z=pos("electronCount"),m=pos("electroMolarMass"); const q=I*t, mass=q*m/(z*96485); return result(["بار الکتریکی",q,"C"],["جرم رسوب نظری",mass,"g"],["مول الکترون",q/96485,"mol"]); }
        case "oxidation": { const atoms=parseChemicalFormula(v.oxidationFormula); const fixed={H:1,O:-2,F:-1,Na:1,K:1,Mg:2,Ca:2,Al:3,Cl:-1}; const unknown=Object.keys(atoms).filter(sym=>fixed[sym]===undefined); const known=Object.entries(atoms).reduce((a,[sym,count])=>a+(fixed[sym]??0)*count,0); const unknownCount=unknown.reduce((a,sym)=>a+atoms[sym],0); return result(["ترکیب",v.oxidationFormula],["عدد اکسایش میانگین عنصر(های) نامشخص",unknownCount?(-known/unknownCount):"همه عناصر با قواعد ساده مشخص شدند"],["عناصر متغیر",unknown.join(", ")||"ندارد"],["فرض", "ترکیب خنثی و قواعد معمول H، O، F و فلزهای گروه اول/دوم"]); }
        case "empirical": { const masses={C:n("carbonMass"),H:n("hydrogenMass"),O:n("oxygenMass"),N:n("nitrogenMass")}; const mol={C:masses.C/12.011,H:masses.H/1.008,O:masses.O/15.999,N:masses.N/14.007}; const nonzero=Object.values(mol).filter(x=>x>0); if(!nonzero.length) throw new Error("حداقل جرم یکی از عناصر را وارد کن."); const min=Math.min(...nonzero); const ratios=Object.fromEntries(Object.entries(mol).map(([k,x])=>[k,x?x/min:0])); let factor=1,best=Infinity; for(let m=1;m<=12;m++){const err=Object.values(ratios).filter(x=>x>0).reduce((a,x)=>a+Math.abs(x*m-Math.round(x*m)),0);if(err<best){best=err;factor=m;}} const empirical=Object.entries(ratios).filter(([k,x])=>x>0).map(([k,x])=>k+(Math.round(x*factor)>1?Math.round(x*factor):"")).join(""); const mm=n("empiricalMolarMass"); return result(["نسبت مولی تقریبی",Object.entries(ratios).map(([k,x])=>`${k}:${fmt(x)}`).join(" | ")],["فرمول تجربی تقریبی",empirical||"نامشخص"],["جرم مولی فرمول تجربی",molarMass(empirical||"H2O"),"g/mol"],["ضریب فرمول مولکولی",mm>0?mm/molarMass(empirical||"H2O"):"وارد نشده"]); }
        case "beerLambert": { const a=n("absorbance"),eps=pos("molarAbsorptivity"),l=pos("pathLength"); return result(["غلظت",a/(eps*l),"mol/L"],["جذب نوری",a],["قانون", "A = εcl"]); }
        case "solubility": { const c=pos("cationConcentration"),a=pos("anionConcentration"),x=pos("ionCationPower"),y=pos("ionAnionPower"); return result(["Qsp",Math.pow(c,x)*Math.pow(a,y)],["وضعیت", "برای تعیین رسوب، Qsp را با Ksp همان نمک مقایسه کن."]); }
        case "commonIon": { const k=pos("solubilityKsp"),c=n("commonIonConcentration"),m=pos("saltCationStoich"),a=pos("saltAnionStoich"); if(m!==1||a!==1) return result(["Ksp",k],["توضیح", "حل مستقیم اثر یون مشترک در این نسخه برای نمک ۱:۱ (مانند AB) محاسبه می‌شود."]); const s=(-c+Math.sqrt(c*c+4*k))/2; const pure=Math.sqrt(k); return result(["انحلال‌پذیری بدون یون مشترک",pure,"mol/L"],["انحلال‌پذیری با یون مشترک",s,"mol/L"],["کاهش نسبی انحلال‌پذیری",(1-s/pure)*100,"%"]); }
        case "colligative": { const m=pos("molality"),i=pos("vanthoff"),kb=pos("boilingConstant"),kf=pos("freezingConstant"); return result(["افزایش نقطه جوش ΔTb",i*kb*m,"K"],["کاهش نقطه انجماد ΔTf",i*kf*m,"K"]); }
        case "bonding": { const d=Math.abs(n("electronegativityA")-n("electronegativityB")); const labels={ionic:"پیوند یونی: جاذبه میان یون‌ها",covalent:"پیوند کووالانسی: اشتراک الکترون",metallic:"پیوند فلزی: الکترون‌های گسترده",hydrogen:"پیوند هیدروژنی: جاذبه قوی بین مولکولی",dipole:"نیروی دوقطبی-دوقطبی",dispersion:"نیروی پراکندگی لاندن"}; return result(["نوع",labels[v.bondType]],["اختلاف الکترونگاتیوی",d],["برداشت تقریبی",d>1.7?"قطبیت یونی قابل توجه":d>0.4?"کووالانسی قطبی":"کووالانسی کم‌قطب/ناقطبی"]); }
        case "lewis": { const atoms=parseChemicalFormula(v.moleculeFormula); const valence={H:1,He:2,Li:1,Be:2,B:3,C:4,N:5,O:6,F:7,Ne:8,Na:1,Mg:2,Al:3,Si:4,P:5,S:6,Cl:7,Ar:8}; const total=Object.entries(atoms).reduce((sum,[sym,count])=>sum+(valence[sym]??0)*count,0); return result(["فرمول",v.moleculeFormula],["مجموع الکترون‌های ظرفیت",total],["تعداد اتم‌ها",Object.values(atoms).reduce((a,b)=>a+b,0)],["راهنمای رسم", "ابتدا اسکلت پیوندی را رسم کن؛ سپس جفت‌های پیوندی و ناپیوندی را طوری توزیع کن که قاعده هشت‌تایی (با استثناها) رعایت شود."],["محدودیت", "ساختار لوویس دقیق برای همه ترکیب‌ها به بار، اتصال اتم‌ها و استثناهای هشت‌تایی نیاز دارد."]); }
        case "vsepr": { const b=Math.round(n("bondedAtoms")),l=Math.round(n("lonePairs")),total=b+l; const names={2:"خطی (حدود 180°)",3:l===0?"مثلثی مسطح (120°)":l===1?"خمیده (کمتر از 120°)":"هندسه سه‌جفتی",4:l===0?"چهاروجهی (109.5°)":l===1?"هرمی سه‌وجهی (حدود 107°)":l===2?"خمیده (حدود 104.5°)":"آرایش چهاروجهی",5:"دوهرمی مثلثی؛ شکل به جفت‌های تنها وابسته است",6:"هشت‌وجهی؛ شکل به جفت‌های تنها وابسته است"}; return result(["نماد VSEPR",`AX${b}${l?`E${l}`:""}`],["هندسه تقریبی",names[total]||"برای این تعداد، مدل ساده کافی نیست."],["اتم مرکزی",v.centralElement],["نکته", "جفت‌های ناپیوندی معمولاً زاویه پیوند را کاهش می‌دهند."]); }
        case "isomerCheck": { const a=parseChemicalFormula(v.isomerA),b=parseChemicalFormula(v.isomerB); const same=JSON.stringify(Object.entries(a).sort())===JSON.stringify(Object.entries(b).sort()); return result(["فرمول اول",v.isomerA],["فرمول دوم",v.isomerB],["فرمول مولکولی یکسان",same?"بله":"خیر"],["نتیجه",same?"ممکن است ایزومر باشند؛ تفاوت اتصال اتم‌ها باید بررسی شود.":"این دو ترکیب ایزومر ساختاری یکدیگر نیستند."]); }
        case "organic": { const f=String(v.organicFormula).toUpperCase(); const groups=[[/COOH|CO2H/,"کربوکسیلیک اسید"],[/COO/,"استر"],[/CHO$/,"آلدهید"],[/COC|O/,"دارای پیوند C-O؛ برای تشخیص دقیق‌تر ساختار لازم است"],[/CO/,"کربونیل (کتون/آلدهید؛ نیازمند جایگاه گروه)"],[/OH/,"الکل/فنول"],[/NH2|NH/,"آمین"],[/C=C/,"آلکن"],[/C#C/,"آلکین"]]; const found=groups.filter(([re])=>re.test(f)).map(x=>x[1]); return result(["ورودی",v.organicFormula],["گروه‌های احتمالی",found.join("، ")||"از متن واردشده قابل تشخیص نیست"],["محدودیت", "نام‌گذاری رسمی IUPAC و ایزومری نیازمند ساختار دقیق مولکولی است."]); }
        case "spectroscopy": { const lam=pos("spectralWavelength")*1e-9, freq=String(v.spectralFrequency).trim()?n("spectralFrequency"):CONSTANTS.c/lam; return result(["بسامد",freq,"Hz"],["انرژی فوتون",CONSTANTS.h*freq,"J"],["انرژی مولی فوتون",CONSTANTS.h*freq*NA/1000,"kJ/mol"]); }
        case "phase": { const t=pos("phaseTemperature"),p=pos("phasePressure"),tt=pos("tripleTemperature"),tc=pos("criticalTemperature"); return result(["نسبت دما به نقطه سه‌گانه",t/tt],["نسبت دما به دمای بحرانی",t/tc],["فشار واردشده",p,"Pa"],["توضیح", "برای تعیین فاز واقعی، داده‌های ماده و منحنی تعادل فازی لازم است."]); }
        case "moleculeModel": { const atoms=parseChemicalFormula(v.moleculeFormula); return result(["فرمول",v.moleculeFormula],["ترکیب اتمی",Object.entries(atoms).map(([s,c])=>`${s}: ${c}`).join(" | ")],["تعداد کل اتم‌ها",Object.values(atoms).reduce((a,b)=>a+b,0)],["جرم مولی",molarMass(v.moleculeFormula),"g/mol"],["نمایش ساختاری", "برای مدل سه‌بعدی دقیق، اتصال اتم‌ها و آرایش فضایی باید مشخص باشد."]); }
        default: throw new Error("نوع محاسبه شیمی شناخته‌شده نیست.");
    }
}

/* =========================================================
   LANGUAGE AND GEOGRAPHY TOOLS
========================================================= */
function cleanRoot(value) {
    const letters = String(value || "").replace(/[\sًٌٍَُِّْٰـ]/g, "").split("");
    if (letters.length !== 3) throw new Error("برای این ابزار یک ریشه سه‌حرفی وارد کن.");
    return letters;
}
function arabicConjugation(root, bab = "نَصَرَ يَنْصُرُ", form = "I مجرد") {
    const [f, a, l] = root;
    const p = arabicForm(root, form, bab);
    const pastBase = p.past.slice(0, -1);
    const past = [
        ["هُوَ", p.past], ["هُمَا (مذکر)", pastBase + "َا"], ["هُمْ", pastBase + "ُوا"],
        ["هِيَ", pastBase + "َتْ"], ["هُمَا (مؤنث)", pastBase + "َتَا"], ["هُنَّ", pastBase + "ْنَ"],
        ["أَنْتَ", pastBase + "ْتَ"], ["أَنْتُمَا (مذکر)", pastBase + "ْتُمَا"], ["أَنْتُمْ", pastBase + "ْتُمْ"],
        ["أَنْتِ", pastBase + "ْتِ"], ["أَنْتُمَا (مؤنث)", pastBase + "ْتُمَا"], ["أَنْتُنَّ", pastBase + "ْتُنَّ"], ["أَنَا", pastBase + "ْتُ"], ["نَحْنُ", pastBase + "ْنَا"],
    ];
    const mudBody = p.mud.slice(1).replace(/ُ$/, "");
    const makeMud = (prefix, ending) => prefix + mudBody + ending;
    const present = [
        ["هُوَ", makeMud("ي", "ُ")], ["هُمَا (مذکر)", makeMud("ي", "َانِ")], ["هُمْ", makeMud("ي", "ُونَ")],
        ["هِيَ", makeMud("ت", "ُ")], ["هُمَا (مؤنث)", makeMud("ت", "َانِ")], ["هُنَّ", makeMud("ي", "ْنَ")],
        ["أَنْتَ", makeMud("ت", "ُ")], ["أَنْتُمَا (مذکر)", makeMud("ت", "َانِ")], ["أَنْتُمْ", makeMud("ت", "ُونَ")],
        ["أَنْتِ", makeMud("ت", "ِينَ")], ["أَنْتُمَا (مؤنث)", makeMud("ت", "َانِ")], ["أَنْتُنَّ", makeMud("ت", "ْنَ")], ["أَنَا", makeMud("أ", "ُ")], ["نَحْنُ", makeMud("ن", "ُ")],
    ];
    let imperativeStem;
    if (form === "I مجرد") {
        const vowel = ({"نَصَرَ يَنْصُرُ":"ُ", "ضَرَبَ يَضْرِبُ":"ِ", "فَتَحَ يَفْتَحُ":"َ", "عَلِمَ يَعْلَمُ":"َ", "كَرُمَ يَكْرُمُ":"ُ", "حَسِبَ يَحْسِبُ":"ِ"})[bab] || "ُ";
        imperativeStem = (vowel === "ُ" ? "اُ" : "اِ") + f + "ْ" + a + (bab === "فَتَحَ يَفْتَحُ" ? "َ" : vowel) + l + "ْ";
    } else {
        const stems = {
            "II فعّل": `${f}َ${a}ِّ${l}ْ`, "III فاعل": `${f}َا${a}ِ${l}ْ`,
            "IV أفعل": `أَ${f}ْ${a}ِ${l}ْ`, "V تفعّل": `تَ${f}َ${a}َّ${l}ْ`,
            "VI تفاعل": `تَ${f}َ${a}َا${l}ْ`, "VII انفعل": `اِنْ${f}َ${a}ِ${l}ْ`,
            "VIII افتعل": `اِ${f}ْتَ${a}ِ${l}ْ`, "IX افعلّ": `اِ${f}ْ${a}َ${l}َّ`,
            "X استفعل": `اِسْتَ${f}ْ${a}ِ${l}ْ`,
        };
        imperativeStem = stems[form] || `${f}َ${a}ِّ${l}ْ`;
    }
    const imperativeBase = imperativeStem.replace(/ْ$/, "");
    const imperatives = [["أَنْتَ", imperativeStem], ["أَنْتُمَا (مذکر)", imperativeBase + "َا"], ["أَنْتُمْ", imperativeBase + "ُوا"], ["أَنْتِ", imperativeBase + "ِي"], ["أَنْتُمَا (مؤنث)", imperativeBase + "َا"], ["أَنْتُنَّ", imperativeStem + "نَ"]];
    const prohibitives = present.slice(6, 12).map(([person, verb]) => [person, "لَا " + verb.replace(/ُ$/, "ْ").replace(/َانِ$/, "َا").replace(/ُونَ$/, "ُوا").replace(/ِينَ$/, "ِي").replace(/ْنَ$/, "ْنَ")]);
    return { past, present, imperatives, prohibitives, p };
}

function arabicForm(root, form, bab = "نَصَرَ يَنْصُرُ") {
    const [f,a,l] = root;
    const mujarrad = {
        "نَصَرَ يَنْصُرُ": ["َ", "ُ"],
        "ضَرَبَ يَضْرِبُ": ["َ", "ِ"],
        "فَتَحَ يَفْتَحُ": ["َ", "َ"],
        "عَلِمَ يَعْلَمُ": ["ِ", "َ"],
        "كَرُمَ يَكْرُمُ": ["ُ", "ُ"],
        "حَسِبَ يَحْسِبُ": ["ِ", "ِ"],
    };
    const [pastVowel, presentVowel] = mujarrad[bab] || mujarrad["نَصَرَ يَنْصُرُ"];
    const patterns = {
        "I مجرد": {past:`${f}َ${a}${pastVowel}${l}َ`, mud:`يَ${f}ْ${a}${presentVowel}${l}ُ`, masdar:"فَعْل / فِعَالَة (سماعی؛ وابسته به فعل)"},
        "II فعّل": {past:`${f}َ${a}َّ${l}َ`, mud:`${f}َ${a}ِّ${l}ُ`, masdar:`تَفْعِيل`},
        "III فاعل": {past:`${f}َا${a}َ${l}َ`, mud:`${f}َا${a}ِ${l}ُ`, masdar:`مُفَاعَلَة`},
        "IV أفعل": {past:`أَ${f}ْ${a}َ${l}َ`, mud:`يُ${f}ْ${a}ِ${l}ُ`, masdar:`إِفْعَال`},
        "V تفعّل": {past:`تَ${f}َ${a}َّ${l}َ`, mud:`يَتَ${f}َ${a}َّ${l}ُ`, masdar:`تَفَعُّل`},
        "VI تفاعل": {past:`تَ${f}َ${a}َا${l}َ`, mud:`يَتَ${f}َ${a}َا${l}ُ`, masdar:`تَفَاعُل`},
        "VII انفعل": {past:`اِنْ${f}َ${a}َ${l}َ`, mud:`يَنْ${f}َ${a}ِ${l}ُ`, masdar:`اِنْفِعَال`},
        "VIII افتعل": {past:`اِ${f}ْتَ${a}َ${l}َ`, mud:`يَ${f}ْتَ${a}ِ${l}ُ`, masdar:`اِفْتِعَال`},
        "IX افعلّ": {past:`اِ${f}ْ${a}َ${l}َّ`, mud:`يَ${f}ْ${a}َ${l}ُّ`, masdar:`اِفْعِلَال`},
        "X استفعل": {past:`اِسْتَ${f}ْ${a}َ${l}َ`, mud:`يَسْتَ${f}ْ${a}ِ${l}ُ`, masdar:`اِسْتِفْعَال`},
    };
    return patterns[form] || patterns["I مجرد"];
}
const WORD_DICTIONARIES = {
    persian: {
        "خرد": "دانش، دانایی و نیروی تشخیص درست از نادرست.",
        "دانش": "آگاهی و شناختی که از آموختن یا تجربه به دست می‌آید.",
        "زیبا": "خوشایند و دارای زیبایی؛ دل‌پسند.",
        "آزادی": "رهایی از محدودیت و اجبار؛ اختیار.",
        "فرزانگی": "خردمندی و دانایی همراه با تجربه.",
        "کوشا": "پرتلاش و پیگیر؛ کسی که برای رسیدن به هدف کوشش می‌کند.",
        "دل‌انگیز": "بسیار خوشایند و جذاب.",
        "آبادی": "جای آباد و آبادانی؛ عمران و رونق.",
        "مهربانی": "مهر ورزیدن، محبت و خوش‌رفتاری.",
        "پایداری": "استواری، مقاومت و دوام آوردن.",
        "روشن": "دارای نور؛ آشکار و واضح.",
        "شجاع": "دلیر و نترس.",
        "اندوه": "غم و ناراحتی.",
        "خِرَد": "دانایی و نیروی سنجش و تشخیص.",
        "سلام": "درود؛ واژه‌ای برای آغاز گفت‌وگو یا آرزوی سلامتی.",
        "کتاب": "نوشته‌ای چاپی یا دیجیتال که مجموعه‌ای از مطالب را در بر دارد.",
        "خانه": "محل زندگی؛ سرا.",
        "آسمان": "فضای گسترده‌ای که از سطح زمین دیده می‌شود.",
        "زمین": "سیاره‌ای که ما روی آن زندگی می‌کنیم؛ خاک و سطح خشکی.",
        "زندگی": "حیات؛ مدت و شیوه زیستن.",
        "دوست": "یار؛ کسی که با او رابطه محبت‌آمیز داریم.",
        "امید": "انتظار و باور به رخ دادن اتفاقی خوب.",
        "تلاش": "کوشش و فعالیت برای رسیدن به هدف.",
        "موفقیت": "رسیدن به هدف یا نتیجه مطلوب.",
        "آرامش": "آسودگی و نبود اضطراب یا آشفتگی.",
        "مهر": "محبت و دوستی؛ همچنین نام یکی از ماه‌های سال.",
        "دانایی": "آگاهی و خردمندی.",
        "توانا": "دارای توانایی و قدرت انجام کار.",
        "پاک": "تمیز؛ بی‌آلودگی؛ درستکار.",
        "سریع": "تند؛ دارای سرعت زیاد.",
        "آهسته": "کند؛ با سرعت کم.",
        "زیستن": "زندگی کردن.",
    },
    arabic: {
        "كِتَاب": "کتاب؛ نوشته یا مجموعه‌ای از نوشته‌ها.", "كتاب": "کتاب؛ نوشته یا مجموعه‌ای از نوشته‌ها.",
        "عِلْم": "دانش و آگاهی.", "العِلْم": "دانش و آگاهی.", "نُور": "نور، روشنایی.",
        "بَيْت": "خانه.", "مَدْرَسَة": "مدرسه.", "طَالِب": "دانش‌آموز یا دانشجو؛ جوینده.",
        "مُعَلِّم": "آموزگار و معلم.", "قَلَم": "قلم.", "سَلَام": "سلامتی و درود.",
        "جَمِيل": "زیبا.", "كَبِير": "بزرگ.", "صَغِير": "کوچک.",
        "ذَهَبَ": "رفت.", "كَتَبَ": "نوشت.", "قَرَأَ": "خواند.",
        "يَكْتُبُ": "می‌نویسد.", "يَقْرَأُ": "می‌خواند.", "السَّمَاء": "آسمان.",
        "أَرْض": "زمین.", "مَاء": "آب.", "صَدِيق": "دوست.",
        "مَرْحَبًا": "سلام؛ خوش آمدی.", "مَرْحَباً": "سلام؛ خوش آمدی.",
        "السَّلَامُ": "سلامتی و آرامش.", "السَّلَامُ عَلَيْكُمْ": "درود بر شما.",
        "وَعَلَيْكُمُ السَّلَامُ": "و بر شما درود.", "أَنَا": "من.", "أَنْتَ": "تو (برای مذکر).",
        "أَنْتِ": "تو (برای مؤنث).", "هُوَ": "او (برای مذکر).", "هِيَ": "او (برای مؤنث).",
        "نَحْنُ": "ما.", "هَذَا": "این (برای مذکر).", "هَذِهِ": "این (برای مؤنث).",
        "مِنْ": "از.", "إِلَى": "به؛ به‌سوی.", "فِي": "در.", "عَلَى": "بر؛ روی.",
        "جَدِيد": "نو؛ تازه.", "قَدِيم": "قدیمی؛ کهنه.", "سَعِيد": "خوشحال؛ شاد.",
        "حُبّ": "دوست داشتن؛ محبت.", "وَقْت": "زمان؛ وقت.", "يَوْم": "روز.",
        "لَيْل": "شب.", "شَمْس": "خورشید.", "قَمَر": "ماه.", "سَمَاء": "آسمان.",
        "يَذْهَبُ": "می‌رود.", "يَدْرُسُ": "درس می‌خواند.", "دَرَسَ": "درس خواند.",
        "فَهِمَ": "فهمید.", "يَفْهَمُ": "می‌فهمد.", "جَلَسَ": "نشست.", "يَجْلِسُ": "می‌نشیند.",
    },
    english: {
        "book": "کتاب", "school": "مدرسه", "student": "دانش‌آموز؛ دانشجو", "teacher": "معلم؛ آموزگار",
        "beautiful": "زیبا", "brave": "شجاع؛ دلیر", "knowledge": "دانش؛ آگاهی", "freedom": "آزادی",
        "run": "دویدن؛ دویدن با سرعت", "write": "نوشتن", "read": "خواندن", "learn": "یاد گرفتن؛ آموختن",
        "apple": "سیب", "water": "آب", "house": "خانه", "friend": "دوست", "happy": "خوشحال؛ شاد",
        "sad": "غمگین؛ ناراحت", "quickly": "به‌سرعت؛ سریع", "important": "مهم؛ بااهمیت",
        "break the ice": "یخ جمع را شکستن؛ آغازکردن گفت‌وگو برای رفع معذب‌بودن",
        "give up": "تسلیم شدن؛ دست کشیدن از کاری", "look after": "مراقبت کردن از", "find out": "فهمیدن؛ کشف کردن",
        "hi": "سلام؛ درود (غیررسمی).",
        "hello": "سلام؛ درود.", "hey": "سلام؛ درود (خودمانی).",
        "good morning": "صبح بخیر.", "good afternoon": "ظهر بخیر.", "good evening": "عصر بخیر؛ شب بخیر هنگام دیدار.",
        "good night": "شب بخیر (هنگام خداحافظی یا خواب).", "goodbye": "خداحافظ.", "bye": "خداحافظ (غیررسمی).",
        "please": "لطفاً؛ خواهش می‌کنم (بسته به بافت).", "thank you": "متشکرم؛ ممنون.", "thanks": "ممنون؛ سپاس.",
        "sorry": "متأسف؛ ببخشید.", "yes": "بله؛ آری.", "no": "نه؛ خیر.", "welcome": "خوش آمدید؛ خوش‌آمدگویی.",
        "i": "من (ضمیر فاعلی اول‌شخص مفرد).", "you": "تو؛ شما.", "he": "او (ضمیر مذکر).", "she": "او (ضمیر مؤنث).",
        "it": "آن؛ این (برای چیز یا حیوان).", "we": "ما.", "they": "آن‌ها.", "am": "هستم (شکل اول‌شخص فعل be).",
        "is": "است (شکل سوم‌شخص مفرد فعل be).", "are": "هستی؛ هستید؛ هستند (بسته به فاعل).",
        "was": "بود (گذشته be برای I/he/she/it).", "were": "بود؛ بودند (گذشته be برای you/we/they).",
        "be": "بودن؛ فعل ربطی be.", "have": "داشتن؛ همچنین فعل کمکی در زمان‌های کامل.", "has": "دارد؛ شکل سوم‌شخص مفرد have.",
        "do": "انجام دادن؛ همچنین فعل کمکی.", "does": "انجام می‌دهد؛ شکل سوم‌شخص مفرد do.", "did": "انجام داد؛ شکل گذشته do.",
        "go": "رفتن.", "come": "آمدن.", "make": "ساختن؛ ایجاد کردن.", "take": "گرفتن؛ بردن.", "get": "گرفتن؛ به‌دست آوردن؛ شدن (بسته به بافت).",
        "see": "دیدن.", "look": "نگاه کردن؛ به نظر رسیدن (بسته به بافت).", "watch": "تماشا کردن؛ مراقبت کردن.",
        "speak": "صحبت کردن.", "talk": "گفت‌وگو کردن.", "say": "گفتن؛ بیان کردن.", "tell": "گفتن؛ تعریف کردن؛ اطلاع دادن.",
        "eat": "خوردن.", "drink": "نوشیدن.", "sleep": "خوابیدن.", "play": "بازی کردن؛ نواختن.",
        "work": "کار کردن؛ کار.", "love": "عشق؛ دوست داشتن.", "like": "پسندیدن؛ دوست داشتن.", "want": "خواستن.", "need": "نیاز داشتن؛ نیاز.",
        "big": "بزرگ.", "small": "کوچک.", "good": "خوب.", "bad": "بد؛ نامطلوب.", "new": "جدید؛ نو.", "old": "قدیمی؛ پیر.",
        "easy": "آسان.", "difficult": "دشوار؛ سخت.", "beautiful": "زیبا.", "interesting": "جالب؛ جذاب.",
        "school": "مدرسه.", "book": "کتاب.", "teacher": "معلم؛ آموزگار.", "student": "دانش‌آموز؛ دانشجو.",
        "family": "خانواده.", "mother": "مادر.", "father": "پدر.", "child": "کودک؛ فرزند.", "water": "آب.", "food": "غذا.",
        "day": "روز.", "night": "شب.", "time": "زمان؛ وقت.", "world": "جهان؛ دنیا.", "earth": "زمین؛ خاک.",
        "computer": "رایانه؛ کامپیوتر.", "language": "زبان.", "meaning": "معنی؛ مفهوم.", "word": "واژه؛ کلمه.",
        "sentence": "جمله.", "question": "پرسش؛ سؤال.", "answer": "پاسخ؛ جواب.", "because": "زیرا؛ چون.",
        "although": "اگرچه؛ با اینکه.", "however": "بااین‌حال؛ اما.", "always": "همیشه.", "never": "هرگز.",
        "sometimes": "گاهی؛ بعضی وقت‌ها.", "often": "اغلب؛ بیشتر وقت‌ها.", "usually": "معمولاً.", "very": "بسیار؛ خیلی.",
        "quick": "سریع؛ تند.", "slow": "کند؛ آهسته.", "run": "دویدن؛ اداره کردن (بسته به بافت).",
    }
};
const PERSIAN_SYNONYMS = {
    "زیبا": "قشنگ، دل‌انگیز، خوش‌نما", "خرد": "دانایی، فرزانگی، عقل", "شاد": "خوشحال، خرسند، مسرور",
    "غمگین": "اندوهگین، محزون، افسرده", "بزرگ": "عظیم، سترگ، کلان", "کوچک": "ریز، خرد، کوچک‌جثه",
    "آغاز": "شروع، ابتدا، سرآغاز", "پایان": "انجام، انتها، فرجام", "شجاع": "دلیر، بی‌باک، نترس",
    "تند": "سریع، شتابان، پرشتاب", "دانش": "علم، آگاهی، معرفت"
};
function normalizeDictionaryKey(value, language) {
    let key = String(value || "").trim().toLocaleLowerCase();
    // حذف نشانه‌های نگارشی ابتدا و انتهای عبارت، بدون دست‌کاری فاصله‌های میان واژه‌ها
    key = key.replace(/^[\s،؛,.!?؟:;"'()\[\]{}]+|[\s،؛,.!?؟:;"'()\[\]{}]+$/g, "");
    if (language === "arabic") {
        key = key.replace(/[ًٌٍَُِّْـٰ]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي");
    }
    if (language === "english") key = key.replace(/\s+/g, " ");
    if (language === "persian") key = key.replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/ۀ/g, "ه");
    return key;
}

function lookupMeaning(language, raw) {
    const key = normalizeDictionaryKey(raw, language);
    if (!key) throw new Error("واژه یا عبارت را وارد کن.");
    const dict = WORD_DICTIONARIES[language] || {};
    const direct = dict[key];
    if (direct) return direct;
    const normalized = normalizeDictionaryKey(key, language);
    for (const [word, meaning] of Object.entries(dict)) {
        if (normalizeDictionaryKey(word, language) === normalized) return meaning;
    }
    return null;
}

function calculateLanguage(category, type, v) {
    const text = String(v.sentenceText || v.word || "").trim();
    const out = (label, value) => result([label, String(value)]);
    if (category === "arabic" || category === "advancedArabic") {
        if (["triliteral","augmented","verbTenses","nounDerivation"].includes(type)) {
            const root = cleanRoot(v.root);
            const form = type === "triliteral" ? "I مجرد" : (v.form || "II فعّل");
            const p = arabicForm(root, form, v.bab);
            if (type === "verbTenses") {
                const conjugated = arabicConjugation(root, v.bab, "I مجرد");
                const tense = v.tense || "ماضی";
                const selectedRows = tense === "ماضی"
                    ? conjugated.past
                    : tense === "مضارع"
                        ? conjugated.present
                        : tense === "امر"
                            ? conjugated.imperatives
                            : conjugated.prohibitives;
                const selectedTitle = tense === "نهی" ? "صرف نهی (لا الناهية)" : `صرف ${tense}`;
                return result(
                    ["ریشه", root.join(" - ")],
                    ["باب", "ثلاثی مجرد"],
                    [selectedTitle, ""],
                    ...selectedRows.map(([person, verb]) => [person, verb]),
                    ["صرف امر (همه صیغه‌های مخاطب)", ""],
                    ...conjugated.imperatives.map(([person, verb]) => [person, verb]),
                    ["صرف نهی (همه صیغه‌های مخاطب)", ""],
                    ...conjugated.prohibitives.map(([person, verb]) => [person, verb]),
                    ["صرف ماضی (۱۴ صیغه)", ""],
                    ...conjugated.past.map(([person, verb]) => [person, verb]),
                    ["صرف مضارع (۱۴ صیغه)", ""],
                    ...conjugated.present.map(([person, verb]) => [person, verb]),
                    ["نکته", "این صرف برای فعل ثلاثی مجرد سالم و بر اساس باب انتخابی ساخته شده است. افعال معتل، مهموز و مضاعف به قواعد جداگانه نیاز دارند."]
                );
            }
            return result(["ریشه",root.join(" - ")],["باب",form],["باب مجرد انتخابی",v.bab || "—"],["ماضی (هو)",p.past],["مضارع (هو)",p.mud],["مصدرِ قیاسی",p.masdar],["اسم فاعلِ قالبی",`مُ${root[0]}ْ${root[1]}ِ${root[2]}`],["اسم مفعولِ قالبی",`مُ${root[0]}ْ${root[1]}َ${root[2]}`],["نکته","این خروجی الگوی صرفی آموزشی است؛ حرکت و مصدر فعل‌های مجرد ممکن است سماعی باشد و باید با واژه‌نامه تطبیق داده شود."]);
        }
        if (type === "verbVoice") return out("تحلیل آموزشی",`برای تشخیص مجهول، فعل ماضی معمولاً بر وزن فُعِلَ و مضارع بر وزن يُفْعَلُ می‌آید. فعل واردشده: ${v.verb || "—"}. تشخیص قطعی به باب و زمان وابسته است.`);
        if (type === "numbers") { const n=Number(v.number); if(!Number.isFinite(n)) throw new Error("عدد معتبر وارد کن."); return result(["عدد",n],["قاعده","اعداد ۳ تا ۱۰ معمولاً با معدود جمع و مخالف جنس می‌آیند؛ ۱ و ۲ با معدود در جنس هماهنگ‌اند." ]); }
        if (type === "translation" || type === "meaning") {
            const meaning = lookupMeaning("arabic", v.word || text);
            return out("معنی", meaning || `برای «${v.word || text}» معنی قابل‌اعتماد در واژه‌نامه داخلی پیدا نشد. جمله کامل یا حرکت‌گذاری واژه را وارد کن؛ این برنامه نباید معنی حدسی بسازد.`);
        }
        const notes = {
            grammarCase:"اعراب اصلی: رفع با ضمه، نصب با فتحه، جر با کسره و جزم با سکون؛ نشانه‌ها در مثنی و جمع متفاوت‌اند.",
            syntax:"برای تجزیه، ابتدا فعل و فاعل یا مبتدا و خبر را پیدا کن؛ سپس مفعول، جار و مجرور، صفت و مضاف‌الیه را بررسی کن.",
            translation:"ترجمه را با یافتن فعل، فاعل، مفعول و نقش حروف جر آغاز کن. متن واردشده: "+text,
            rhetoric:"تشبیه دارای مشبه، مشبه‌به، ادات و وجه شبه است؛ استعاره یکی از دو طرف تشبیه را حذف می‌کند؛ کنایه معنای غیرمستقیم دارد.",
            irregular:"فعل‌های معتل بر اساس جایگاه حرف علت به مثال، اجوف، ناقص و لفیف تقسیم می‌شوند. نمونه: "+(v.verb||"—"),
            i3lal:"اعلال تغییر حرف علت برای آسانی تلفظ است؛ قلب، حذف و اسکان از صورت‌های مشهور آن‌اند.",
            derivation:"مصدر و مشتقات باید بر اساس باب و کاربرد واژه بررسی شوند؛ همه مصدرها کاملاً قیاسی نیستند.",
            conditional:"ادات شرط جازمه مانند إنْ و مَنْ فعل شرط و جواب شرط را مجزوم می‌کنند؛ برخی ادوات غیرجازم‌اند.",
            exception:"ارکان استثنا: مستثنی‌منه، ادات استثنا و مستثنی. اعراب مستثنی به نوع جمله و ادات بستگی دارد.",
        };
        return out("راهنمای تحلیل",notes[type] || ("متن برای تحلیل: "+text));
    }
    if (category === "persian" || category === "advancedPersian") {
        const notes = {
            meaning: lookupMeaning("persian", v.word || text)
                ? `«${v.word || text}»: ${lookupMeaning("persian", v.word || text)}`
                : `برای «${v.word || text}» معنی دقیق در واژه‌نامه داخلی پیدا نشد. جمله کامل را وارد کن تا بافت مشخص شود؛ از ارائه معنی ساختگی خودداری می‌شود.`,
            synonym: PERSIAN_SYNONYMS[String(v.word || "").trim()]
                ? `مترادف‌های «${v.word}»: ${PERSIAN_SYNONYMS[String(v.word).trim()]}`
                : `برای «${v.word || "این واژه"}» مترادف مطمئن در واژه‌نامه داخلی پیدا نشد.`,
            grammarRole:`جمله: ${text}. روش تشخیص: فعل را پیدا کن؛ نهاد را با پرسش «چه کسی/چه چیزی؟» و مفعول را با «چه کسی را/چه چیزی را؟» بیاب. «را» نشانه رایج مفعول است.`,
            sentence:`در جمله «${text}» فعل، نهاد، مفعول، متمم و مسند را جداگانه بررسی کن. گروه اسمی از هسته و وابسته‌های پیشین و پسین ساخته می‌شود.`,
            rhetoric:"آرایه‌ها: تشبیه (مانند/چون)، استعاره (تشبیه فشرده)، تشخیص (جان‌بخشی)، کنایه، مجاز، اغراق، تضاد، تناقض‌نما، مراعات‌نظیر، تلمیح، واج‌آرایی، جناس و سجع. تشخیص دقیق به متن کامل وابسته است.",
            spelling:`برای ویرایش «${v.word}»، نیم‌فاصله، همزه، نشانه‌گذاری و صورت معیار واژه را بررسی کن. نمونه: «می‌رود» با نیم‌فاصله نوشته می‌شود.`,
            literature:"سه قلمرو: زبانی (واژگان و دستور)، ادبی (آرایه و موسیقی)، فکری (مفهوم و پیام). متن را در هر سه سطح تحلیل کن.",
            prosody:`برای تقطیع «${text}»، ابتدا تلفظ واقعی را بنویس، سپس هجاهای کوتاه، بلند و کشیده را جدا کن. وزن دقیق به خوانش درست وابسته است.`,
            literaryHistory:`برای ${v.author}، دوره، آثار شاخص، قالب شعری و ویژگی سبکی را بررسی کن. اطلاعات کلی باید با منبع درسی تطبیق داده شود.`,
            semanticRelation:`دو متن: «${text}» و «${v.secondText}». برای قرابت، موضوع، پیام مشترک، کلیدواژه‌ها و رابطه علت و معلول را مقایسه کن.`,
        };
        return out("تحلیل و راهنما",notes[type] || "متن را از نظر معنا، دستور و آرایه بررسی کن.");
    }
    if (category === "english" || category === "advancedEnglish") {
        const tips = {
            meaning: lookupMeaning("english", v.word || text) || `معنی «${v.word || text}» هنوز در واژه‌نامه داخلی ثبت نشده است. می‌توانی یک واژه یا عبارت کوتاه‌تر وارد کنی.`,
            tenses:`الگوی ${v.tense}: زمان فعل را بر اساس ساختار انتخاب کن. Present Simple: subject + base verb (با s برای سوم‌شخص مفرد).`,
            parts:"اجزای اصلی: subject, verb, object, complement, adverbial. نقش کلمات: noun, verb, adjective, adverb, pronoun, preposition, conjunction.",
            passive:"مجهول: object + مناسبِ be + past participle (+ by + agent). زمان فعل کمکی be باید با زمان جمله معلوم هماهنگ باشد.",
            conditionals:"Zero: if + present, present. First: if + present, will + verb. Second: if + past, would + verb. Third: if + past perfect, would have + p.p. Mixed conditionals زمان شرط و نتیجه را ترکیب می‌کنند.",
            modals:"توانایی: can/could؛ اجبار: must/have to؛ توصیه: should/ought to؛ احتمال: may/might/could؛ استنتاج: must/can’t. بعد از modal فعل ساده می‌آید.",
            articles:"a/an برای اسم مفرد قابل‌شمارش و نامعین؛ the برای مورد مشخص؛ بدون article در کاربردهای کلی و برخی نام‌ها.",
            prepositions:"حروف اضافه زمان: at (ساعت)، on (روز/تاریخ)، in (ماه/سال/بازه). مکان و کاربردهای دیگر وابسته به ترکیب واژگانی‌اند.",
            reported:"در نقل‌قول غیرمستقیم، ضمیر و قید زمان/مکان و گاهی زمان فعل تغییر می‌کند؛ say و tell الگوهای متفاوت دارند.",
            relative:"who برای انسان، which برای چیز، that در جمله‌های محدودکننده، whose برای مالکیت و where برای مکان.",
            comparison:"صفات کوتاه: -er / -est؛ صفات بلند: more / most؛ بی‌قاعده: good-better-best, bad-worse-worst.",
            wordFormation:"پسوندها: -ness, -ment, -tion, -able؛ پیشوندها: un-, re-, dis-, mis-. نقش دستوری واژه جدید را بررسی کن.",
            phrasal:`فعل عبارتی «${v.word}» معمولاً معنایی اصطلاحی دارد؛ معنی و جداشدنی‌بودن آن باید در فرهنگ بررسی شود.`,
            sentence:"در جمله‌های پیچیده، clause مستقل و وابسته، فاعل و فعل هر بند و نقش پیونددهنده‌ها را مشخص کن.",
            inversion:"پس از قیدهای منفی مانند never و rarely، در ساختار رسمی وارونگی کمکی و فاعل رخ می‌دهد: Never have I seen...",
            subjunctive:"در ساختارهایی مانند suggest, insist, demand می‌توان از base form استفاده کرد: They suggested that he be present.",
            cleft:"ساختار تأکیدی: It is/was + focus + that/who... یا What-clause برای برجسته‌کردن بخش جمله.",
            participle:"عبارت‌های participle با V-ing یا V3 می‌توانند اطلاعات زمانی، علّی یا وصفی بدهند؛ فاعل ضمنی باید با فاعل جمله اصلی هماهنگ باشد.",
            advancedTenses:"Present perfect continuous: have/has been + V-ing؛ Past perfect: had + V3؛ Future perfect: will have + V3.",
            connectors:"برای انسجام: however, moreover, consequently, whereas, nevertheless, in contrast, therefore. رابطه منطقی را درست انتخاب کن.",
            academic:"واژگان آکادمیک را در قالب collocation یاد بگیر؛ مانند conduct research, significant impact, pose a challenge.",
            translation:`ترجمه متن «${text}» باید معنا، لحن و ساختار را منتقل کند؛ ترجمه واژه‌به‌واژه همیشه درست نیست.`,
        };
        return out("Grammar / Explanation",tips[type] || "جمله را از نظر زمان، نقش کلمات و ساختار بندها بررسی کن.");
    }
    if (category === "advancedGeography") {
        const num=k=>{const x=Number(v[k]);if(!Number.isFinite(x))throw new Error("همه ورودی‌ها باید عدد معتبر باشند.");return x;};
        const rad=x=>x*Math.PI/180, R=6371;
        if(type==="globe") return out("راهنما","کره تعاملی در بخش پایین نمایش داده می‌شود.");
        if(type==="coordinates"||type==="projection") {const lat=num("lat"),lon=num("lon");if(Math.abs(lat)>90||Math.abs(lon)>180)throw new Error("عرض باید بین ۹۰- تا ۹۰ و طول بین ۱۸۰- تا ۱۸۰ باشد.");const x=R*rad(lon)*Math.cos(rad(lat)),y=R*rad(lat);return result(["عرض جغرافیایی",lat,"°"],["طول جغرافیایی",lon,"°"],["فاصله از استوا",Math.abs(lat)*111.32,"km"],["فاصله تقریبی از نصف‌النهار مبدأ",Math.abs(x),"km"],["مختصات مرکاتور ساده X",x,"km"],["مختصات مرکاتور ساده Y",y,"km"]);}
        if(["distance","bearing"].includes(type)){const a=rad(num("lat1")),b=rad(num("lat2")),dl=rad(num("lon2")-num("lon1")),dp=b-a;const h=Math.sin(dp/2)**2+Math.cos(a)*Math.cos(b)*Math.sin(dl/2)**2;const d=2*R*Math.asin(Math.sqrt(Math.min(1,h)));const y=Math.sin(dl)*Math.cos(b),x=Math.cos(a)*Math.sin(b)-Math.sin(a)*Math.cos(b)*Math.cos(dl);const az=(Math.atan2(y,x)*180/Math.PI+360)%360;return result(["فاصله سطحی",d,"km"],["آزیموت آغازین",az,"°"]);}
        if(type==="timezone"){const lon=num("lon"),utc=num("utc"),offset=Math.round(lon/15);return result(["منطقه زمانی خورشیدی تقریبی",lon/15,"ساعت نسبت به UTC"],["اختلاف ساعت استاندارد تقریبی",offset,"ساعت"],["ساعت محلی تخمینی",((utc+offset)%24+24)%24,"ساعت"]);}
        if(type==="mapScale"){const d=num("mapDistance"),scale=num("scale");if(d<0||scale<=0)throw new Error("فاصله باید نامنفی و مقیاس مثبت باشد.");return result(["فاصله واقعی",d*scale/100000,"km"],["فاصله واقعی",d*scale,"cm"]);}
        if(type==="gradient"){const rise=num("rise"),run=num("run");if(run===0)throw new Error("فاصله افقی نمی‌تواند صفر باشد.");return result(["شیب درصدی",rise/run*100,"%"],["زاویه شیب",Math.atan(rise/run)*180/Math.PI,"°"],["گرادیان",rise/run]);}
        if(type==="population"){const pop=num("population"),area=num("area"),g=num("growth"),years=num("years");if(area<=0||pop<0||g<=-100)throw new Error("مساحت باید مثبت باشد و نرخ رشد بیشتر از ۱۰۰- درصد باشد.");return result(["تراکم جمعیت",pop/area,"نفر/km²"],["جمعیت پس از دوره",pop*(1+g/100)**years,"نفر"]);}
        if(type==="climate"){const a=num("tmax"),b=num("tmin"),rain=num("rain");return result(["دامنه دمای سالانه",a-b,"°C"],["میانگین دو حد دما",(a+b)/2,"°C"],["بارش سالانه",rain,"mm"],["رده بارش",rain<250?"خشک":rain<500?"نیمه‌خشک":"مرطوب"]);}
        if(type==="dayLength"){const lat=rad(num("lat")),dec=rad(num("declination"));const c=-Math.tan(lat)*Math.tan(dec);const h=c<=-1?180:c>=1?0:Math.acos(c)*180/Math.PI;return result(["طول روز تقریبی",2*h/15,"ساعت"]);}
    }
    throw new Error("این ابزار هنوز برای این حالت تعریف نشده است.");
}


const WORLD_GEOJSON_URL = "https://raw.githubusercontent.com/datasets/geo-countries/master/data/countries.geojson";
const REST_COUNTRIES_URL = "https://restcountries.com/v3.1";

function MapClickHandler({ onPick }) {
    useMapEvents({
        click(event) {
            onPick(event.latlng.lat, event.latlng.lng);
        },
    });
    return null;
}

function MapViewController({ point }) {
    const map = useMap();
    useEffect(() => {
        if (point) map.flyTo([point.lat, point.lng], Math.max(map.getZoom(), 5), { duration: 1.1 });
    }, [point?.lat, point?.lng, map]);
    return null;
}

function Globe3D() {
    const [view, setView] = useState("globe");
    const [world, setWorld] = useState(null);
    const [worldLoading, setWorldLoading] = useState(false);
    const [worldError, setWorldError] = useState("");
    const [selectedCountry, setSelectedCountry] = useState(null);
    const [selectedPoint, setSelectedPoint] = useState({ lat: 20, lng: 0 });
    const [pointInfo, setPointInfo] = useState(null);
    const [searchText, setSearchText] = useState("");
    const [searchLoading, setSearchLoading] = useState(false);
    const [detailLoading, setDetailLoading] = useState(false);
    const [isExpanded, setIsExpanded] = useState(false);
    const [satellite, setSatellite] = useState(false);
    const [showBorders, setShowBorders] = useState(false);
    const [autoRotate, setAutoRotate] = useState(true);
    const globeWrapRef = useRef(null);
    const [globeSize, setGlobeSize] = useState({ width: 900, height: 520 });

    useEffect(() => {
        if (view !== "map" || !showBorders || world) return undefined;
        let active = true;
        const controller = new AbortController();
        setWorldLoading(true);
        setWorldError("");
        fetch(WORLD_GEOJSON_URL, { signal: controller.signal })
            .then((response) => {
                if (!response.ok) throw new Error("دریافت مرز کشورها ناموفق بود.");
                return response.json();
            })
            .then((data) => {
                if (active) setWorld(data);
            })
            .catch((error) => {
                if (active && error.name !== "AbortError") {
                    setWorldError(error.message || "نقشه کشورها بارگذاری نشد.");
                }
            })
            .finally(() => { if (active) setWorldLoading(false); });
        return () => { active = false; controller.abort(); };
    }, [view, showBorders, world]);

    useEffect(() => {
        const element = globeWrapRef.current;
        if (!element) return undefined;
        const updateSize = () => {
            const width = Math.max(280, Math.floor(element.clientWidth));
            const height = isExpanded
                ? Math.max(420, Math.floor(window.innerHeight * 0.68))
                : Math.max(360, Math.min(560, Math.floor(width * 0.62)));
            setGlobeSize({ width, height });
        };
        updateSize();
        const observer = new ResizeObserver(updateSize);
        observer.observe(element);
        window.addEventListener("resize", updateSize);
        return () => {
            observer.disconnect();
            window.removeEventListener("resize", updateSize);
        };
    }, [isExpanded, view]);

    useEffect(() => {
        if (!isExpanded) return undefined;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        const onKeyDown = (event) => {
            if (event.key === "Escape") setIsExpanded(false);
        };
        window.addEventListener("keydown", onKeyDown);
        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener("keydown", onKeyDown);
        };
    }, [isExpanded]);

    const features = useMemo(() => world?.features || [], [world]);
    const selectedCountryName = selectedCountry?.name?.common || selectedCountry?.name || "";

    const getFeatureName = (feature) =>
        feature?.properties?.ADMIN ||
        feature?.properties?.name ||
        feature?.properties?.NAME ||
        feature?.properties?.name_en ||
        "کشور ناشناخته";

    const countryNameFa = (country) =>
        country?.translations?.fas?.common ||
        country?.translations?.per?.common ||
        country?.name?.common ||
        country?.name ||
        "نامشخص";

    const loadCountry = async (nameOrCode, moveToCapital = true) => {
        if (!nameOrCode) return;
        setDetailLoading(true);
        try {
            let response = await fetch(`${REST_COUNTRIES_URL}/name/${encodeURIComponent(nameOrCode)}?fullText=true`);
            if (!response.ok) {
                response = await fetch(`${REST_COUNTRIES_URL}/name/${encodeURIComponent(nameOrCode)}`);
            }
            if (!response.ok) throw new Error("اطلاعات این کشور پیدا نشد.");
            const countries = await response.json();
            const country = Array.isArray(countries) ? countries[0] : countries;
            setSelectedCountry(country);
            if (moveToCapital && country?.capitalInfo?.latlng?.length === 2) {
                setSelectedPoint({ lat: country.capitalInfo.latlng[0], lng: country.capitalInfo.latlng[1] });
            }
        } catch (error) {
            setSelectedCountry({
                name: { common: nameOrCode, official: nameOrCode },
                fallback: true,
            });
        } finally {
            setDetailLoading(false);
        }
    };

    const reverseLookup = async (lat, lng) => {
        const point = { lat: Number(lat), lng: Number(lng) };
        setSelectedPoint(point);
        setPointInfo({ loading: true, displayName: "در حال دریافت اطلاعات مکان..." });
        try {
            const response = await fetch(
                `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${point.lat}&lon=${point.lng}&zoom=10&addressdetails=1&accept-language=fa`
            );
            if (!response.ok) throw new Error("اطلاعات مکان در دسترس نیست.");
            const data = await response.json();
            const address = data.address || {};
            setPointInfo({
                displayName: data.display_name || "نام مکان ثبت نشده است",
                country: address.country || "",
                state: address.state || address.region || address.province || "",
                city: address.city || address.town || address.village || address.municipality || "",
                postcode: address.postcode || "",
                type: data.type || data.category || "",
            });
            if (address.country) loadCountry(address.country, false);
        } catch (error) {
            setPointInfo({
                displayName: "نام مکان دریافت نشد؛ مختصات دقیق در دسترس است.",
                error: true,
            });
        }
    };

    const selectCountryFeature = (feature) => {
        const name = getFeatureName(feature);
        setPointInfo(null);
        loadCountry(name);
        const center = feature?.properties?.LABEL_X && feature?.properties?.LABEL_Y
            ? { lat: Number(feature.properties.LABEL_Y), lng: Number(feature.properties.LABEL_X) }
            : null;
        if (center && Number.isFinite(center.lat) && Number.isFinite(center.lng)) {
            setSelectedPoint(center);
        }
    };

    const searchPlace = async (event) => {
        event?.preventDefault();
        const query = searchText.trim();
        if (!query) return;
        setSearchLoading(true);
        try {
            const response = await fetch(
                `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(query)}&limit=1&addressdetails=1&accept-language=fa`
            );
            if (!response.ok) throw new Error("جست‌وجوی مکان انجام نشد.");
            const results = await response.json();
            if (!results.length) throw new Error("مکان موردنظر پیدا نشد.");
            const item = results[0];
            const lat = Number(item.lat);
            const lng = Number(item.lon);
            await reverseLookup(lat, lng);
            setView("map");
        } catch (error) {
            setPointInfo({ error: true, displayName: error.message || "مکان پیدا نشد." });
        } finally {
            setSearchLoading(false);
        }
    };

    const countryStyle = (feature) => {
        const isSelected = selectedCountryName &&
            getFeatureName(feature).toLowerCase() === selectedCountryName.toLowerCase();
        return {
            color: isSelected ? "#f59e0b" : "#64748b",
            weight: isSelected ? 2.2 : 0.7,
            opacity: showBorders ? 0.9 : 0,
            fillColor: isSelected ? "#f59e0b" : "#3b82f6",
            fillOpacity: isSelected ? 0.34 : 0.08,
        };
    };

    const currencies = selectedCountry?.currencies
        ? Object.values(selectedCountry.currencies).map((item) => `${item.name}${item.symbol ? ` (${item.symbol})` : ""}`).join("، ")
        : "";
    const languages = selectedCountry?.languages
        ? Object.values(selectedCountry.languages).join("، ")
        : "";
    const formatNumber = (value) => Number.isFinite(Number(value))
        ? new Intl.NumberFormat("fa-IR").format(Number(value))
        : "نامشخص";


    const panelClass = `globe-explorer ${isExpanded ? "globe-explorer-expanded" : ""}`;

    return (
        <section className={panelClass}>
            <div className="globe-explorer-heading">
                <div>
                    <h2 className="calc-section-title">اطلس تعاملی زمین</h2>
                    <p className="calc-subtitle">کشورها را انتخاب کن یا روی هر نقطه از زمین بزن تا مختصات و اطلاعات مکان را ببینی.</p>
                </div>
                <button type="button" className="calc-button secondary" onClick={() => setIsExpanded((value) => !value)}>
                    {isExpanded ? "بستن نمای گسترده" : "باز کردن نقشه در اندازه بزرگ"}
                </button>
            </div>

            <form className="globe-search" onSubmit={searchPlace}>
                <input
                    value={searchText}
                    onChange={(event) => setSearchText(event.target.value)}
                    placeholder="نام کشور، شهر یا مکان را جست‌وجو کن..."
                    aria-label="جست‌وجوی مکان"
                />
                <button className="calc-button primary" type="submit" disabled={searchLoading}>
                    {searchLoading ? "در حال جست‌وجو..." : "جست‌وجو"}
                </button>
            </form>

            <div className="globe-toolbar">
                <div className="globe-view-switch">
                    <button type="button" className={`calc-button ${view === "globe" ? "primary" : "secondary"}`} onClick={() => setView("globe")}>کره سه‌بعدی</button>
                    <button type="button" className={`calc-button ${view === "map" ? "primary" : "secondary"}`} onClick={() => setView("map")}>نقشه تخت</button>
                </div>
                <div className="globe-view-switch">
                    {view === "globe" && (
                        <button type="button" className="calc-button secondary" onClick={() => setAutoRotate((value) => !value)}>
                            {autoRotate ? "توقف چرخش خودکار" : "چرخش خودکار"}
                        </button>
                    )}
                    {view === "map" && (
                        <button type="button" className="calc-button secondary" onClick={() => setSatellite((value) => !value)}>
                            {satellite ? "نقشه خیابانی" : "نمای ماهواره‌ای"}
                        </button>
                    )}
                    <button type="button" className="calc-button secondary" onClick={() => setShowBorders((value) => !value)}>
                        {showBorders ? "پنهان‌کردن مرزها" : "نمایش مرز کشورها"}
                    </button>
                </div>
            </div>

            {worldLoading && <div className="globe-status">در حال بارگذاری مرز کشورها...</div>}
            {worldError && <div className="calc-error">{worldError} ممکن است اتصال اینترنت یا منبع نقشه در دسترس نباشد.</div>}

            <div className="globe-visual-area" ref={globeWrapRef}>
                {view === "globe" ? (
                    <div className="globe-renderer">
                        <Suspense fallback={<div className="globe-status">در حال آماده‌سازی کره سه‌بعدی...</div>}>
                        <Globe
                            width={globeSize.width}
                            height={globeSize.height}
                            backgroundColor="#071426"
                            globeImageUrl="https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
                            bumpImageUrl="https://unpkg.com/three-globe/example/img/earth-topology.png"
                            backgroundImageUrl="https://unpkg.com/three-globe/example/img/night-sky.png"
                            showAtmosphere
                            atmosphereColor="#75bfff"
                            atmosphereAltitude={0.18}
                            onGlobeClick={({ lat, lng }) => reverseLookup(lat, lng)}
                            pointsData={selectedPoint ? [selectedPoint] : []}
                            pointLat={(point) => point.lat}
                            pointLng={(point) => point.lng}
                            pointColor={() => "#f59e0b"}
                            pointRadius={0.42}
                            pointAltitude={0.02}
                            atmosphereTransitionDuration={500}
                            animateIn
                            autoRotate={autoRotate}
                            autoRotateSpeed={0.45}
                        />
                        </Suspense>
                    </div>
                ) : (
                    <div className="globe-leaflet-wrap">
                        <MapContainer
                            center={[selectedPoint.lat, selectedPoint.lng]}
                            zoom={2}
                            scrollWheelZoom
                            worldCopyJump
                            minZoom={2}
                            maxZoom={18}
                            className="globe-leaflet"
                        >
                            <TileLayer
                                attribution={satellite
                                    ? '&copy; Esri, Maxar, Earthstar Geographics'
                                    : '&copy; OpenStreetMap contributors'}
                                url={satellite
                                    ? "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                                    : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"}
                            />
                            {showBorders && world && (
                                <GeoJSON
                                    key={`${selectedCountryName}-${showBorders}`}
                                    data={world}
                                    style={countryStyle}
                                    onEachFeature={(feature, layer) => {
                                        layer.on({
                                            click: (event) => { event.originalEvent?.stopPropagation(); selectCountryFeature(feature); },
                                        });
                                        layer.bindTooltip(getFeatureName(feature), { sticky: true });
                                    }}
                                />
                            )}
                            {selectedPoint && (
                                <CircleMarker
                                    center={[selectedPoint.lat, selectedPoint.lng]}
                                    radius={8}
                                    pathOptions={{ color: "#ffffff", weight: 2, fillColor: "#f59e0b", fillOpacity: 1 }}
                                />
                            )}
                            <MapClickHandler onPick={reverseLookup} />
                            <MapViewController point={selectedPoint} />
                        </MapContainer>
                    </div>
                )}
            </div>

            <div className="globe-coordinate-strip">
                <div><span>عرض جغرافیایی</span><strong>{selectedPoint.lat.toFixed(5)}°</strong></div>
                <div><span>طول جغرافیایی</span><strong>{selectedPoint.lng.toFixed(5)}°</strong></div>
                <button type="button" className="calc-button secondary" onClick={() => {
                    navigator.clipboard?.writeText(`${selectedPoint.lat}, ${selectedPoint.lng}`);
                }}>کپی مختصات</button>
            </div>

            <div className="globe-details-grid">
                <section className="globe-info-card">
                    <h3>اطلاعات نقطه انتخاب‌شده</h3>
                    {pointInfo?.loading ? <p>در حال دریافت اطلاعات...</p> : (
                        <>
                            <p><b>مکان:</b> {pointInfo?.displayName || "برای انتخاب مکان روی کره یا نقشه کلیک کن."}</p>
                            {pointInfo?.country && <p><b>کشور:</b> {pointInfo.country}</p>}
                            {pointInfo?.state && <p><b>استان / منطقه:</b> {pointInfo.state}</p>}
                            {pointInfo?.city && <p><b>شهر:</b> {pointInfo.city}</p>}
                            {pointInfo?.postcode && <p><b>کد پستی:</b> {pointInfo.postcode}</p>}
                        </>
                    )}
                </section>

                <section className="globe-info-card">
                    <h3>مشخصات کشور</h3>
                    {detailLoading ? <p>در حال دریافت اطلاعات کشور...</p> : selectedCountry ? (
                        selectedCountry.fallback ? (
                            <p>{selectedCountry.name?.common || "کشور انتخاب‌شده"}؛ اطلاعات تکمیلی این کشور دریافت نشد.</p>
                        ) : (
                            <>
                                <p className="globe-country-name">{selectedCountry.flag || ""} {countryNameFa(selectedCountry)}</p>
                                <p><b>نام رسمی:</b> {selectedCountry.name?.official || "نامشخص"}</p>
                                <p><b>پایتخت:</b> {(selectedCountry.capital || []).join("، ") || "ندارد / ثبت نشده"}</p>
                                <p><b>قاره:</b> {selectedCountry.region || "نامشخص"} / {selectedCountry.subregion || "نامشخص"}</p>
                                <p><b>جمعیت:</b> {formatNumber(selectedCountry.population)} نفر</p>
                                <p><b>مساحت:</b> {formatNumber(selectedCountry.area)} کیلومتر مربع</p>
                                <p><b>زبان‌ها:</b> {languages || "نامشخص"}</p>
                                <p><b>واحد پول:</b> {currencies || "نامشخص"}</p>
                                <p><b>منطقه زمانی:</b> {(selectedCountry.timezones || []).join("، ") || "نامشخص"}</p>
                                <p><b>کد کشور:</b> {selectedCountry.cca2 || "—"} / {selectedCountry.cca3 || "—"}</p>
                            </>
                        )
                    ) : <p>روی یکی از کشورها کلیک کن تا مشخصات آن نمایش داده شود.</p>}
                </section>
            </div>
            <p className="globe-data-note">برای کاهش فشار مرورگر، مرز کشورها فقط در نمای نقشه تخت و پس از فعال‌کردن گزینه نمایش مرزها بارگذاری می‌شوند. در کره سه‌بعدی می‌توانی نقطه‌ها را انتخاب کنی و برای انتخاب کشور از جست‌وجو یا نقشه تخت استفاده کنی. نقشه و نام مکان‌ها از منابع آنلاین دریافت می‌شوند. اطلاعات کشورها از پایگاه REST Countries و نام مکان انتخابی از OpenStreetMap می‌آید؛ ممکن است بعضی جزئیات برای همه نقاط موجود نباشد.</p>
        </section>
    );
}

/* =========================================================
   MATHEMATICS CALCULATIONS
========================================================= */

function tokenizeLogicFormula(source) {
    const normalized = String(source)
        .replace(/\bAND\b/gi, " ∧ ").replace(/\bOR\b/gi, " ∨ ")
        .replace(/\bNOT\b/gi, " ¬ ").replace(/\bIMPLIES\b/gi, " → ")
        .replace(/\bIFF\b/gi, " ↔ ")
        .replace(/<=>|<->|↔|⇔/g, " ↔ ")
        .replace(/->|=>|→|⇒/g, " → ")
        .replace(/&&|∧/g, " ∧ ").replace(/\|\||∨/g, " ∨ ")
        .replace(/[!~¬]/g, " ¬ ").replace(/[()]/g, (x) => ` ${x} `);
    const tokens = normalized.match(/[A-Za-z][A-Za-z0-9_]*|[\u0600-\u06FF]+|[()¬∧∨→↔]/g) || [];
    const compact = normalized.replace(/\s/g, "");
    if (!tokens.length || tokens.join("").replace(/[()]/g, "") !== compact.replace(/[()]/g, "").replace(/[،,]/g, "")) {
        throw new Error("فرمول منطقی نامعتبر است. از متغیرهای p، q، r و عملگرهای ¬، ∧، ∨، →، ↔ استفاده کن.");
    }
    return tokens;
}

function parseLogicFormula(source) {
    const tokens = tokenizeLogicFormula(source);
    let index = 0;
    const peek = () => tokens[index];
    const take = () => tokens[index++];
    const parsePrimary = () => {
        if (peek() === "¬") { take(); return { op: "not", value: parsePrimary() }; }
        if (peek() === "(") {
            take(); const node = parseIff();
            if (take() !== ")") throw new Error("پرانتز بسته در فرمول پیدا نشد.");
            return node;
        }
        const token = take();
        if (!token || ["∧", "∨", "→", "↔", ")"].includes(token)) throw new Error("در فرمول، یک گزاره یا متغیر کم است.");
        if (/^(true|درست)$/i.test(token)) return { op: "const", value: true };
        if (/^(false|نادرست)$/i.test(token)) return { op: "const", value: false };
        return { op: "var", name: token };
    };
    const parseAnd = () => { let node = parsePrimary(); while (peek() === "∧") { take(); node = { op: "and", left: node, right: parsePrimary() }; } return node; };
    const parseOr = () => { let node = parseAnd(); while (peek() === "∨") { take(); node = { op: "or", left: node, right: parseAnd() }; } return node; };
    const parseImplies = () => { let node = parseOr(); if (peek() === "→") { take(); node = { op: "implies", left: node, right: parseImplies() }; } return node; };
    const parseIff = () => { let node = parseImplies(); while (peek() === "↔") { take(); node = { op: "iff", left: node, right: parseImplies() }; } return node; };
    const ast = parseIff();
    if (index !== tokens.length) throw new Error(`بخش اضافی در فرمول: ${tokens.slice(index).join(" ")}`);
    return ast;
}

function evaluateLogicAst(node, assignment) {
    if (node.op === "const") return node.value;
    if (node.op === "var") {
        if (!(node.name in assignment)) throw new Error(`برای گزاره ${node.name} مقدار تعیین نشده است.`);
        return assignment[node.name];
    }
    if (node.op === "not") return !evaluateLogicAst(node.value, assignment);
    const a = evaluateLogicAst(node.left, assignment), b = evaluateLogicAst(node.right, assignment);
    if (node.op === "and") return a && b;
    if (node.op === "or") return a || b;
    if (node.op === "implies") return !a || b;
    return a === b;
}

function extractLogicArgument(raw) {
    const lines = String(raw || "").split(/\r?\n/).map(x => x.trim()).filter(Boolean);
    if (lines.length < 2) throw new Error("هر مقدمه را در یک خط بنویس و خط آخر را با «نتیجه:» مشخص کن. حداقل یک مقدمه و یک نتیجه لازم است.");
    const conclusionIndex = lines.findIndex(x => /^(نتیجه|نتیجه‌گیری|conclusion)\s*[:：]/i.test(x));
    let conclusion, premises;
    if (conclusionIndex >= 0) {
        conclusion = lines[conclusionIndex].replace(/^(نتیجه|نتیجه‌گیری|conclusion)\s*[:：]\s*/i, "");
        premises = lines.filter((_, i) => i !== conclusionIndex).map(x => x.replace(/^(مقدمه\s*\d*|premise\s*\d*)\s*[:：]\s*/i, ""));
    } else {
        conclusion = lines[lines.length - 1].replace(/^(نتیجه|نتیجه‌گیری|conclusion)\s*[:：]\s*/i, "");
        premises = lines.slice(0, -1).map(x => x.replace(/^(مقدمه\s*\d*|premise\s*\d*)\s*[:：]\s*/i, ""));
    }
    if (!conclusion || !premises.length || premises.some(x => !x)) throw new Error("مقدمه‌ها و نتیجه نباید خالی باشند.");
    return { premises, conclusion };
}

function analyzeLogicArgument(raw) {
    const { premises, conclusion } = extractLogicArgument(raw);
    const premiseAsts = premises.map(parseLogicFormula);
    const conclusionAst = parseLogicFormula(conclusion);
    const names = [...new Set([...premiseAsts, conclusionAst].flatMap(ast => {
        const found = []; const walk = n => { if (n.op === "var") found.push(n.name); else if (n.op === "not") walk(n.value); else if (n.left) { walk(n.left); walk(n.right); } }; walk(ast); return found;
    }))].sort();
    if (!names.length) throw new Error("استدلال باید دست‌کم یک گزاره متغیر داشته باشد.");
    if (names.length > 8) throw new Error("برای ساخت جدول کامل، حداکثر ۸ متغیر گزاره‌ای مجاز است.");
    const rows = [];
    for (let mask = 0; mask < 2 ** names.length; mask++) {
        const assignment = Object.fromEntries(names.map((name, i) => [name, Boolean(mask & (1 << (names.length - i - 1)))]));
        const premiseValues = premiseAsts.map(ast => evaluateLogicAst(ast, assignment));
        const conclusionValue = evaluateLogicAst(conclusionAst, assignment);
        const allPremisesTrue = premiseValues.every(Boolean);
        rows.push({ assignment, premiseValues, conclusionValue, counterexample: allPremisesTrue && !conclusionValue });
    }
    const counterexamples = rows.filter(row => row.counterexample);
    return { premises, conclusion, names, rows, valid: counterexamples.length === 0, counterexamples };
}

function calculateHumanities(category, type, v) {
    const textValue = String(v.text || "").trim();
    const guides = {
        logic: {
            concept: "منطق دانشی برای سنجش درست‌بودن تعریف‌ها و استدلال‌هاست. در پاسخ، مفهوم را با تعریف، مثال و مرزبندی از مفاهیم مشابه بررسی کن.",
            fallacy: "برای تشخیص مغالطه، نتیجه را از مقدمه‌ها جدا کن؛ سپس ارتباط منطقی آن‌ها، ابهام واژه‌ها و فرض‌های پنهان را بررسی کن. صرف قانع‌کننده‌بودن یک جمله دلیل اعتبار آن نیست.",
            argument: "استدلال را به مقدمه‌ها و نتیجه تقسیم کن. اعتبار صوری و درستی مقدمات دو موضوع جدا هستند؛ ممکن است ساختار معتبر باشد اما یکی از مقدمات نادرست باشد.",
        },
        literaryArts: {
            rhetoric: "برای یافتن آرایه‌ها، معنی ظاهری و کنایی واژه‌ها را مقایسه کن؛ سپس نشانه‌های تشبیه، استعاره، کنایه، مجاز، تضاد، مراعات‌نظیر و جناس را بررسی کن. تشخیص قطعی به بافت بیت نیاز دارد.",
            prosody: "عروض فارسی بر پایه هجاهای کوتاه، بلند و کشیده بررسی می‌شود. متن ورودی را باید با تلفظ درست و پیوستگی آوایی تقطیع کرد؛ این ابزار به‌تنهایی وزن قطعی اعلام نمی‌کند.",
            rhyme: "قافیه از بخش آوایی مشترک پایانی ساخته می‌شود و ردیف واژه یا عبارت تکرارشونده پس از قافیه است. برای تشخیص، پایان مصراع‌ها را از نظر آوا و تکرار بررسی کن.",
            style: "سبک‌شناسی را در سه سطح زبانی، ادبی و فکری بررسی کن: واژگان و نحو، تصویرها و آرایه‌ها، و جهان‌بینی و مضمون متن.",
            literature: "برای تحلیل اثر، پدیدآورنده، دوره تاریخی، گونه ادبی، مضمون، زبان و ویژگی‌های شاخص اثر را کنار هم قرار بده.",
        },
        philosophy: { concept: "یک مفهوم فلسفی را با تعریف دقیق، مسئله اصلی، دیدگاه‌های موافق و مخالف و یک مثال روشن بررسی کن.", branches: "فلسفه شاخه‌هایی مانند هستی‌شناسی، معرفت‌شناسی، منطق، اخلاق، زیبایی‌شناسی و فلسفه سیاسی دارد.", argument: "استدلال فلسفی را به ادعا، مقدمات، دلیل ارتباط مقدمات با نتیجه و اعتراض‌های ممکن تقسیم کن.", schools: "برای مقایسه مکاتب فلسفی، مسئله محوری، فرض‌های پایه، چهره‌های شاخص و نقدهای وارد بر هر مکتب را مشخص کن." },
        sociology: { concept: "مفهوم جامعه‌شناختی را در سطح فردی، گروهی و نهادی بررسی کن و برای آن نمونه‌ای از زندگی اجتماعی بیاور.", culture: "فرهنگ شامل ارزش‌ها، هنجارها، نمادها، زبان و شیوه‌های آموخته‌شده زندگی است؛ هویت نیز به احساس تعلق و تعریف فرد یا گروه از خود مربوط می‌شود.", institutions: "نهادهای اجتماعی مانند خانواده، آموزش، اقتصاد، دین و سیاست نیازهای پایدار جامعه را سامان می‌دهند.", theories: "نظریه‌ها را از نظر سطح تحلیل، مفهوم کلیدی، نگاه به نظم یا تعارض اجتماعی و نقدهای واردشده مقایسه کن." },
        psychology: { concept: "مفهوم روان‌شناختی را با تعریف علمی، نمونه رفتاری و تفاوت آن با اصطلاحات نزدیک توضیح بده.", learning: "یادگیری تغییر نسبتاً پایدار در دانش یا رفتار بر اثر تجربه است. حافظه معمولاً با رمزگردانی، نگهداری و بازیابی بررسی می‌شود.", perception: "ادراک سازمان‌دهی و تفسیر اطلاعات حسی است؛ توجه فرایند گزینش بخشی از اطلاعات برای پردازش بیشتر است.", personality: "شخصیت الگوهای نسبتاً پایدار فکر، هیجان و رفتار است؛ نظریه‌های مختلف بر صفات، یادگیری، شناخت یا عوامل زیستی تأکید می‌کنند." },
        history: { timeline: "رویدادها را بر اساس تاریخ مرتب کن و برای هرکدام زمینه، بازیگران، رخداد اصلی و پیامدها را جداگانه ثبت کن.", source: "منبع تاریخی را از نظر زمان تولید، نویسنده، هدف، مخاطب، فاصله از رویداد، سوگیری و تطبیق با منابع دیگر ارزیابی کن.", periods: "برای شناخت یک دوره، محدوده زمانی، ساختار سیاسی، اقتصاد، جامعه، فرهنگ و نقاط عطف آن را بررسی کن.", causeEffect: "در تحلیل علت و پیامد، علت‌های بلندمدت، عوامل نزدیک، محرک رویداد و پیامدهای کوتاه‌مدت و بلندمدت را از هم جدا کن." },
        humanGeography: { migration: "مهاجرت را از نظر مبدأ و مقصد، عوامل رانشی و کششی، نوع داوطلبانه یا اجباری و پیامدهای جمعیتی و اقتصادی بررسی کن.", urbanization: "شهرنشینی با رشد جمعیت شهری و گسترش نقش‌ها و سبک زندگی شهری همراه است؛ زیرساخت، مسکن، حمل‌ونقل و خدمات از مسائل کلیدی آن هستند.", development: "توسعه را فقط با درآمد نسنج؛ آموزش، سلامت، فرصت‌ها، زیرساخت، نابرابری و پایداری محیطی را نیز در نظر بگیر." },
        economics: { supplyDemand: "در حالت معمول، افزایش تقاضا با ثابت‌بودن سایر شرایط قیمت تعادلی را بالا می‌برد؛ افزایش عرضه معمولاً قیمت تعادلی را کاهش می‌دهد. تغییرات هم‌زمان نیازمند تحلیل جداگانه است.", market: "بازارها را می‌توان از نظر تعداد فروشندگان، تمایز محصول، موانع ورود و قدرت قیمت‌گذاری مقایسه کرد.", growth: "نرخ رشد درصدی برابر است با (مقدار جدید منهای مقدار قبلی) تقسیم بر مقدار قبلی، ضرب‌در ۱۰۰.", inflation: "نرخ تغییر قیمت برابر است با (قیمت جدید منهای قیمت قبلی) تقسیم بر قیمت قبلی، ضرب‌در ۱۰۰. این محاسبه تغییر یک قلم است، نه نرخ رسمی تورم." },
        politicalScience: { systems: "نظام سیاسی را با شیوه توزیع قدرت، سازوکار انتخاب یا انتصاب مقام‌ها، پاسخ‌گویی و حدود نهادها تحلیل کن.", power: "قدرت توان اثرگذاری بر تصمیم‌هاست؛ مشروعیت به پذیرفته‌شدن حق فرمانروایی از سوی جامعه مربوط می‌شود.", ideologies: "ایدئولوژی‌ها را با دیدگاهشان درباره آزادی، برابری، نقش دولت، مالکیت و تغییر اجتماعی مقایسه کن.", relations: "روابط بین‌الملل را از منظر منافع ملی، همکاری، تعارض، نهادهای بین‌المللی و عوامل اقتصادی و امنیتی بررسی کن." },
        law: { branches: "حقوق عمومی به ساختار و اختیارات حکومت و رابطه آن با شهروندان می‌پردازد؛ حقوق خصوصی روابط اشخاص را تنظیم می‌کند. تقسیم‌بندی‌ها در نظام‌های حقوقی متفاوت‌اند.", rights: "حقوق شهروندی را همراه با مبنای قانونی، دامنه حق، مسئولیت‌های مرتبط و محدودیت‌های قانونی بررسی کن.", constitution: "قانون اساسی معمولاً ساختار حکومت، تفکیک یا توزیع قدرت، حقوق بنیادین و شیوه اصلاح قوانین پایه را مشخص می‌کند.", legalTerms: "اصطلاح حقوقی را با تعریف دقیق، کاربرد در نظام حقوقی مربوط و یک مثال غیرشخصی یاد بگیر؛ معنی آن ممکن است میان کشورها متفاوت باشد." },
        management: { planning: "هدف را مشخص، قابل‌اندازه‌گیری، دست‌یافتنی، مرتبط و زمان‌مند تعریف کن؛ سپس منابع، گام‌ها، شاخص سنجش و ریسک‌ها را بنویس.", organization: "ساختار سازمانی مسئولیت‌ها و مسیر تصمیم‌گیری را روشن می‌کند؛ رهبری نیز بر جهت‌دهی، ارتباط، انگیزش و پاسخ‌گویی تمرکز دارد.", entrepreneurship: "ایده کسب‌وکار را با مسئله مشتری، ارزش پیشنهادی، گروه هدف، منابع، هزینه‌ها، درآمد و روش آزمون اولیه بررسی کن.", marketing: "بازاریابی با شناخت نیاز مشتری، بخش‌بندی بازار، انتخاب مخاطب، جایگاه‌یابی و آمیخته بازاریابی بررسی می‌شود." },
    };
    if (category === "logic" && (type === "proposition" || type === "truthTable")) {
        const op = v.operator || "and";
        const apply = (p, q) => op === "and" ? p && q : op === "or" ? p || q : op === "implies" ? (!p || q) : p === q;
        const symbol = ({and:"و (∧)",or:"یا (∨)",implies:"اگر... آنگاه (→)",iff:"اگر و تنها اگر (↔)"})[op];
        if (type === "proposition") {
            const p = v.p === "true", q = v.q === "true";
            return result(["گزاره p", p ? "درست" : "نادرست"], ["گزاره q", q ? "درست" : "نادرست"], ["عملگر", symbol], ["نتیجه", apply(p, q) ? "درست" : "نادرست"]);
        }
        const rows = [[true,true],[true,false],[false,true],[false,false]];
        return [
            { label: "عملگر", value: symbol, unit: "" },
            ...rows.map(([p,q],i) => ({ label: `حالت ${i+1}: p=${p?"درست":"نادرست"} ، q=${q?"درست":"نادرست"}`, value: apply(p,q)?"درست":"نادرست", unit: "" }))
        ];
    }
    if (category === "logic" && type === "argument") {
        const analysis = analyzeLogicArgument(v.text);
        const output = [
            ["تعداد مقدمه‌ها", analysis.premises.length],
            ["مقدمه‌ها", analysis.premises.map((x,i) => `${i+1}) ${x}`).join(" | ")],
            ["نتیجه", analysis.conclusion],
            ["متغیرهای گزاره‌ای", analysis.names.join(", ")],
            ["تعداد حالت‌های بررسی‌شده", analysis.rows.length],
            ["اعتبار صوری", analysis.valid ? "معتبر" : "نامعتبر"],
        ];
        if (analysis.valid) output.push(["توضیح", "هیچ حالتی پیدا نشد که همه مقدمه‌ها درست و نتیجه نادرست باشد؛ بنابراین ساختار استدلال در منطق گزاره‌ای معتبر است."]);
        else output.push(["مثال نقض", analysis.counterexamples.slice(0, 4).map(row => `${Object.entries(row.assignment).map(([k,val])=>`${k}=${val?"درست":"نادرست"}`).join("، ")}؛ نتیجه نادرست و همه مقدمات درست`).join(" | ")]);
        output.push(["محدودیت تحلیل", "این بررسی اعتبار صوری را برای نمادگذاری گزاره‌ای می‌سنجد؛ درستی واقعی مقدمات و اعتبار معنایی جمله‌های زبان طبیعی را تعیین نمی‌کند."]);
        return result(...output);
    }
    if (category === "humanGeography" && type === "population") {
        const pop = Number(v.population), area = Number(v.area);
        if (!(pop >= 0) || !(area > 0)) throw new Error("جمعیت باید نامنفی و مساحت باید بزرگ‌تر از صفر باشد.");
        return result(["تراکم جمعیت", pop / area, "نفر در کیلومتر مربع"]);
    }
    if (category === "economics" && (type === "inflation" || type === "growth")) {
        const old = Number(type === "inflation" ? v.oldPrice : v.oldValue), now = Number(type === "inflation" ? v.newPrice : v.newValue);
        if (!Number.isFinite(old) || !Number.isFinite(now) || old === 0) throw new Error("مقدار قبلی باید عددی و غیرصفر باشد.");
        return result([type === "inflation" ? "درصد تغییر قیمت" : "نرخ رشد", (now-old)/old*100, "%"], ["میزان تغییر", now-old]);
    }
    const guide = guides[category]?.[type] || "موضوع را با تعریف، ویژگی‌های اصلی، مثال و نقدها یا محدودیت‌های آن مطالعه کن.";
    const output = [["راهنمای درس", guide]];
    if (textValue) output.push(["موضوع واردشده", textValue]);
    return result(...output);
}

function calculateMath(category, type, v) {
    const n = (key) => number(v[key], key);

    switch (category) {
        case "scientific": {
            const answer = evalExpression(v.expression);

            return result(["نتیجه", answer]);
        }

        case "algebra": {
            if (type === "linear") {
                const a = n("a");
                const b = n("b");

                if (a === 0) {
                    if (b === 0) {
                        return result(["وضعیت", "بی‌نهایت جواب"]);
                    }

                    return result(["وضعیت", "بدون جواب"]);
                }

                return result(["جواب x", -b / a]);
            }

            if (type === "quadratic") {
                const a = n("a");
                const b = n("b");
                const c = n("c");

                if (a === 0) {
                    throw new Error("ضریب a نباید صفر باشد.");
                }

                const delta = b ** 2 - 4 * a * c;

                if (delta < 0) {
                    const real = -b / (2 * a);
                    const imaginary = Math.sqrt(-delta) / Math.abs(2 * a);

                    return result(
                        ["دلتا", delta],
                        ["ریشه حقیقی", real],
                        ["قسمت موهومی", imaginary]
                    );
                }

                return result(
                    ["دلتا", delta],
                    ["ریشه اول", (-b + Math.sqrt(delta)) / (2 * a)],
                    ["ریشه دوم", (-b - Math.sqrt(delta)) / (2 * a)],
                    ["مختصات رأس x", -b / (2 * a)],
                    ["مختصات رأس y", -delta / (4 * a)]
                );
            }

            if (type === "inequality") {
                const a = n("a");
                const b = n("b");
                const sign = v.sign;

                if (a === 0) {
                    const valid = {
                        "<": 0 < -b,
                        ">": 0 > -b,
                        "<=": 0 <= -b,
                        ">=": 0 >= -b,
                    }[sign];

                    return result(["نتیجه", valid ? "تمام اعداد حقیقی" : "مجموعه تهی"]);
                }

                const x = -b / a;

                const reverse = a < 0;
                let finalSign = sign;

                if (reverse) {
                    finalSign = {
                        "<": ">",
                        ">": "<",
                        "<=": ">=",
                        ">=": "<=",
                    }[sign];
                }

                return result(
                    ["مرز جواب", x],
                    ["نامعادله نهایی", `x ${finalSign} ${fmt(x)}`]
                );
            }

            if (type === "simplify") {
                return result(
                    ["عبارت ساده‌شده", math.simplify(v.expression).toString()]
                );
            }

            if (type === "factor") {
                return result(
                    ["عبارت", math.simplify(v.expression).toString()],
                    ["تجزیه نمادین", "برای تجزیه کامل چندجمله‌ای از حل ریشه‌ها استفاده کن."]
                );
            }

            break;
        }

        case "sequence": {
            const a1 = n("a1");
            const d = n("d");
            const count = n("n");

            if (!Number.isInteger(count) || count < 1) {
                throw new Error("شماره جمله باید عدد صحیح مثبت باشد.");
            }

            const geometric = type === "geometric" ||
                (type === "sequenceTerm" && v.type === "geometric") ||
                (type === "sequenceSum" && v.type === "geometric");

            if (type === "arithmetic" || type === "geometric") {
                const term = geometric
                    ? a1 * d ** (count - 1)
                    : a1 + (count - 1) * d;

                const sum = geometric
                    ? d === 1
                        ? a1 * count
                        : a1 * (1 - d ** count) / (1 - d)
                    : count * (2 * a1 + (count - 1) * d) / 2;

                return result(
                    ["جمله nام", term],
                    ["مجموع n جمله", sum]
                );
            }

            if (type === "sequenceTerm") {
                const term = geometric
                    ? a1 * d ** (count - 1)
                    : a1 + (count - 1) * d;

                return result(["جمله nام", term]);
            }

            if (type === "sequenceSum") {
                const sum = geometric
                    ? d === 1
                        ? a1 * count
                        : a1 * (1 - d ** count) / (1 - d)
                    : count * (2 * a1 + (count - 1) * d) / 2;

                return result(["مجموع", sum]);
            }

            break;
        }

        case "functions": {
            if (type === "functionValue") {
                return result([
                    "f(x)",
                    evalExpression(v.expression, { x: n("x") }),
                ]);
            }

            if (type === "functionDerivative") {
                const derivative = math.derivative(v.expression, "x");

                return result(
                    ["مشتق", derivative.toString()],
                    ["مقدار مشتق", derivative.evaluate({ x: n("x") })]
                );
            }

            if (type === "graph") {
                return result(
                    ["تابع", v.expression],
                    ["بازه نمودار", `${v.xmin} تا ${v.xmax}`]
                );
            }

            break;
        }

        case "geometry": {
            const a = n("a");
            const b = n("b");
            const c = n("c");
            const r = n("r");
            const h = n("h");

            if (type === "circle") {
                positive(r, "شعاع");

                return result(
                    ["محیط", 2 * Math.PI * r],
                    ["مساحت", Math.PI * r ** 2],
                    ["قطر", 2 * r]
                );
            }

            if (type === "rectangle") {
                positive(a, "طول");
                positive(b, "عرض");

                return result(
                    ["مساحت", a * b],
                    ["محیط", 2 * (a + b)],
                    ["قطر", Math.sqrt(a ** 2 + b ** 2)]
                );
            }

            if (type === "square") {
                positive(a, "ضلع");

                return result(
                    ["مساحت", a ** 2],
                    ["محیط", 4 * a],
                    ["قطر", a * Math.sqrt(2)]
                );
            }

            if (type === "triangle") {
                positive(a, "ضلع اول");
                positive(b, "ضلع دوم");
                positive(c, "ضلع سوم");

                if (a + b <= c || a + c <= b || b + c <= a) {
                    throw new Error("این سه ضلع نمی‌توانند یک مثلث بسازند.");
                }

                const s = (a + b + c) / 2;
                const area = Math.sqrt(s * (s - a) * (s - b) * (s - c));

                return result(
                    ["محیط", a + b + c],
                    ["مساحت با فرمول هرون", area],
                    ["نیم‌محیط", s]
                );
            }

            if (type === "sphere") {
                positive(r, "شعاع");

                return result(
                    ["مساحت سطح", 4 * Math.PI * r ** 2],
                    ["حجم", 4 / 3 * Math.PI * r ** 3]
                );
            }

            if (type === "cube") {
                positive(a, "ضلع");

                return result(
                    ["حجم", a ** 3],
                    ["مساحت کل", 6 * a ** 2],
                    ["قطر فضایی", a * Math.sqrt(3)]
                );
            }

            if (type === "cylinder") {
                positive(r, "شعاع");
                positive(h, "ارتفاع");

                return result(
                    ["حجم", Math.PI * r ** 2 * h],
                    ["مساحت جانبی", 2 * Math.PI * r * h],
                    ["مساحت کل", 2 * Math.PI * r * (r + h)]
                );
            }

            if (type === "cone") {
                positive(r, "شعاع");
                positive(h, "ارتفاع");

                const slant = Math.sqrt(r ** 2 + h ** 2);

                return result(
                    ["حجم", Math.PI * r ** 2 * h / 3],
                    ["ارتفاع مایل", slant],
                    ["مساحت جانبی", Math.PI * r * slant],
                    ["مساحت کل", Math.PI * r * (r + slant)]
                );
            }

            if (type === "pythagoras") {
                positive(a, "ضلع اول");
                positive(b, "ضلع دوم");

                return result(["وتر", Math.sqrt(a ** 2 + b ** 2)]);
            }

            if (type === "thales") {
                positive(a, "ضلع کوچک"); positive(b, "ضلع بزرگ"); positive(c, "ضلع متناظر");
                return result(["ضلع مجهول", b * c / a]);
            }
            if (type === "parallelogram") {
                positive(a, "قاعده"); positive(b, "ضلع کناری");
                const rad = number(v.angle, "زاویه") * Math.PI / 180;
                return result(["مساحت", a*b*Math.sin(rad)], ["محیط", 2*(a+b)], ["ارتفاع", b*Math.sin(rad)], ["قطر اول", Math.sqrt(a*a+b*b+2*a*b*Math.cos(rad))], ["قطر دوم", Math.sqrt(a*a+b*b-2*a*b*Math.cos(rad))]);
            }
            if (type === "trapezoid") {
                positive(a, "قاعده بزرگ"); positive(b, "قاعده کوچک"); positive(h, "ارتفاع");
                if (b > a) throw new Error("قاعده بزرگ باید از قاعده کوچک کمتر نباشد.");
                const perimeter = a+b+number(v.c,"ضلع کناری اول")+number(v.d,"ضلع کناری دوم");
                return result(["مساحت", (a+b)*h/2], ["محیط", perimeter], ["میانگین دو قاعده", (a+b)/2]);
            }
            if (type === "rhombus") {
                positive(a, "ضلع"); const rad=number(v.angle,"زاویه")*Math.PI/180;
                return result(["مساحت", a*a*Math.sin(rad)], ["محیط", 4*a], ["قطر بزرگ", Math.sqrt(2*a*a*(1+Math.cos(rad)))], ["قطر کوچک", Math.sqrt(2*a*a*(1-Math.cos(rad)))]);
            }
            if (type === "kite") { positive(a,"قطر اول"); positive(b,"قطر دوم"); return result(["مساحت",a*b/2]); }
            if (type === "ellipse") {
                positive(a,"نیم‌محور بزرگ"); positive(b,"نیم‌محور کوچک");
                const major=Math.max(a,b), minor=Math.min(a,b);
                const perimeter=Math.PI*(3*(major+minor)-Math.sqrt((3*major+minor)*(major+3*minor)));
                return result(["مساحت",Math.PI*a*b],["محیط تقریبی رامانوجان",perimeter],["خروج از مرکز",Math.sqrt(1-(minor*minor)/(major*major))],["فاصله کانون تا مرکز",Math.sqrt(major*major-minor*minor)]);
            }
            if (type === "regularPolygon") {
                const sides=Math.floor(number(v.n,"تعداد ضلع‌ها")); positive(a,"طول ضلع");
                if(sides<3 || sides>10000) throw new Error("تعداد ضلع‌ها باید بین ۳ و ۱۰۰۰۰ باشد.");
                const perimeter=sides*a, apothem=a/(2*Math.tan(Math.PI/sides));
                return result(["محیط",perimeter],["مساحت",sides*a*a/(4*Math.tan(Math.PI/sides))],["زاویه داخلی هر رأس",(sides-2)*180/sides],["مجموع زاویه‌های داخلی",(sides-2)*180],["زاویه خارجی",360/sides],["شعاع دایره محیطی",a/(2*Math.sin(Math.PI/sides))],["شعاع دایره محاطی",apothem]);
            }
            if (type === "sector" || type === "arc") {
                positive(r,"شعاع"); const deg=number(v.angle,"زاویه"); if(deg<0 || deg>360) throw new Error("زاویه باید بین صفر تا ۳۶۰ درجه باشد.");
                const arcLength=2*Math.PI*r*deg/360;
                return type === "arc" ? result(["طول کمان",arcLength],["زاویه به رادیان",deg*Math.PI/180]) : result(["مساحت قطاع",Math.PI*r*r*deg/360],["طول کمان",arcLength],["محیط قطاع",2*r+arcLength]);
            }
            if (type === "annulus") { positive(r,"شعاع بیرونی"); positive(number(v.innerR,"شعاع داخلی"),"شعاع داخلی"); if(number(v.innerR)>=r) throw new Error("شعاع داخلی باید از شعاع بیرونی کوچک‌تر باشد."); return result(["مساحت حلقه",Math.PI*(r*r-number(v.innerR)**2)],["محیط کل دو مرز",2*Math.PI*(r+number(v.innerR))]); }
            if (type === "rectangularPrism") { positive(a,"طول"); positive(b,"عرض"); positive(c,"ارتفاع"); return result(["حجم",a*b*c],["مساحت کل",2*(a*b+a*c+b*c)],["قطر فضایی",Math.sqrt(a*a+b*b+c*c)],["مجموع طول یال‌ها",4*(a+b+c)]); }
            if (type === "prism") { const ba=positive(number(v.baseArea),"مساحت قاعده"), bp=positive(number(v.basePerimeter),"محیط قاعده"); positive(h,"ارتفاع"); return result(["حجم",ba*h],["مساحت جانبی",bp*h],["مساحت کل",bp*h+2*ba]); }
            if (type === "pyramid") { const ba=positive(number(v.baseArea),"مساحت قاعده"); positive(h,"ارتفاع"); return result(["حجم",ba*h/3]); }
            if (type === "squarePyramid") { positive(a,"ضلع قاعده"); positive(h,"ارتفاع"); const slant=Math.sqrt(h*h+a*a/4); return result(["حجم",a*a*h/3],["ارتفاع مایل وجه",slant],["مساحت جانبی",2*a*slant],["مساحت کل",a*a+2*a*slant],["قطر فضایی",Math.sqrt(h*h+a*a/2)]); }
            if (type === "frustum") { positive(r,"شعاع بزرگ"); const small=positive(number(v.innerR),"شعاع کوچک"); positive(h,"ارتفاع"); if(small>=r) throw new Error("شعاع کوچک باید از شعاع بزرگ کمتر باشد."); const slant=Math.sqrt(h*h+(r-small)**2); return result(["حجم",Math.PI*h*(r*r+r*small+small*small)/3],["ارتفاع مایل",slant],["مساحت جانبی",Math.PI*(r+small)*slant],["مساحت کل",Math.PI*(r+small)*slant+Math.PI*(r*r+small*small)]); }
            if (["coordinateDistance","midpoint","slope","lineEquation"].includes(type)) {
                const x1=number(v.x1,"x1"), y1=number(v.y1,"y1"), x2=number(v.x2,"x2"), y2=number(v.y2,"y2");
                const dx=x2-x1, dy=y2-y1, dist=Math.hypot(dx,dy);
                if(type==="coordinateDistance") return result(["فاصله دو نقطه",dist],["اختلاف x",dx],["اختلاف y",dy]);
                if(type==="midpoint") return result(["مختصات نقطه میانی",`(${(x1+x2)/2}, ${(y1+y2)/2})`]);
                if(type==="slope") { if(dx===0) return result(["شیب","تعریف‌نشده؛ خط عمودی است"],["معادله خط",`x = ${x1}`]); return result(["شیب",dy/dx],["زاویه خط با محور x",Math.atan(dy/dx)*180/Math.PI]); }
                if(dx===0) return result(["معادله خط",`x = ${x1}`],["نوع خط","عمودی"]);
                const m=dy/dx, intercept=y1-m*x1;
                return result(["شیب",m],["عرض از مبدأ",intercept],["معادله خط",`y = ${fmt(m)}x ${intercept<0?"-":"+"} ${fmt(Math.abs(intercept))}`]);
            }
            if(type==="angle") { const deg=number(v.angle,"زاویه"); return result(["درجه",deg],["رادیان",deg*Math.PI/180],["گراد",deg*10/9],["دور",deg/360],["متمم (در صورت وجود)",deg<=90?90-deg:"ندارد"],["مکمل",180-deg]); }
            if(type==="polygonAngles") { const sides=Math.floor(number(v.n,"تعداد ضلع‌ها")); if(sides<3) throw new Error("چندضلعی حداقل سه ضلع دارد."); return result(["مجموع زاویه‌های داخلی",(sides-2)*180],["هر زاویه داخلی در چندضلعی منتظم",(sides-2)*180/sides],["هر زاویه خارجی در چندضلعی منتظم",360/sides],["تعداد قطرها",sides*(sides-3)/2]); }

            break;
        }

        case "statistics": {
            const data = parseList(v.data);
            const avg = mean(data);
            const varianceValue = variance(data);

            return result(
                ["تعداد داده‌ها", data.length],
                ["میانگین", avg],
                ["میانه", median(data)],
                ["نما", mode(data).join(", ")],
                ["واریانس جامعه", varianceValue],
                ["انحراف معیار جامعه", Math.sqrt(varianceValue)],
                ["کمترین مقدار", Math.min(...data)],
                ["بیشترین مقدار", Math.max(...data)],
                ["دامنه تغییرات", Math.max(...data) - Math.min(...data)]
            );
        }

        case "probability": {
            if (type === "basicProbability") {
                const favorable = n("favorable");
                const total = positive(n("total"), "کل حالات");

                if (favorable < 0 || favorable > total) {
                    throw new Error("حالات مطلوب باید بین صفر و کل حالات باشد.");
                }

                return result(
                    ["احتمال", favorable / total],
                    ["درصد احتمال", favorable / total * 100]
                );
            }

            if (type === "permutation") {
                return result(["جایگشت", permutation(n("n"), n("r"))]);
            }

            if (type === "combination") {
                return result(["ترکیب", combination(n("n"), n("r"))]);
            }

            if (type === "conditional") {
                const intersection = n("intersection");
                const event = positive(n("event"), "احتمال B");

                if (intersection < 0 || intersection > event || event > 1) {
                    throw new Error("احتمالات واردشده معتبر نیستند.");
                }

                return result(
                    ["P(A|B)", intersection / event],
                    ["درصد", intersection / event * 100]
                );
            }

            break;
        }

        case "discrete": {
            if (type === "gcd") {
                return result(["ب.م.م", gcd(n("a"), n("b"))]);
            }

            if (type === "lcm") {
                return result(["ک.م.م", lcm(n("a"), n("b"))]);
            }

            if (type === "factorial") {
                return result(["فاکتوریل", factorial(n("n"))]);
            }

            if (type === "sets") {
                const A = [...new Set(parseList(v.setA))];
                const B = [...new Set(parseList(v.setB))];

                return result(
                    ["اجتماع", [...new Set([...A, ...B])].join(", ")],
                    ["اشتراک", A.filter((x) => B.includes(x)).join(", ") || "∅"],
                    ["تفاضل A-B", A.filter((x) => !B.includes(x)).join(", ") || "∅"],
                    ["تفاضل B-A", B.filter((x) => !A.includes(x)).join(", ") || "∅"]
                );
            }

            if (type === "binary") {
                const value = n("value");
                const base = n("base");

                if (!Number.isInteger(value) || !Number.isInteger(base) ||
                    base < 2 || base > 36) {
                    throw new Error("عدد صحیح و مبنای بین ۲ تا ۳۶ وارد کن.");
                }

                return result(["عدد در مبنای مقصد", value.toString(base)]);
            }

            break;
        }

        case "matrix": {
            const A = parseMatrix(v.matrixA);

            if (type === "determinant") {
                return result(["دترمینان", math.det(A)]);
            }

            if (type === "inverse") {
                return result(["ماتریس معکوس", matrixToString(math.inv(A))]);
            }

            if (type === "transpose") {
                return result(["ماتریس ترانهاده", matrixToString(math.transpose(A))]);
            }

            if (type === "multiply") {
                const B = parseMatrix(v.matrixB);

                return result(["حاصل ضرب", matrixToString(math.multiply(A, B))]);
            }

            break;
        }

        case "calculus": {
            const expression = v.expression;

            if (type === "derivative") {
                const d = math.derivative(expression, "x");

                return result(
                    ["مشتق", d.toString()],
                    ["مقدار مشتق در نقطه", d.evaluate({ x: n("x") })]
                );
            }

            if (type === "integral") {
                return result(
                    ["انتگرال نمادین", math.integral(expression, "x").toString()]
                );
            }

            if (type === "definiteIntegral") {
                const a = n("a");
                const b = n("b");

                return result(
                    ["انتگرال معین تقریبی", math.evaluate(
                        `integrate(${expression}, x, ${a}, ${b})`,
                        { x: a }
                    )]
                );
            }

            if (type === "limit") {
                const x = n("x");
                const epsilon = 1e-6;

                const left = evalExpression(expression, { x: x - epsilon });
                const right = evalExpression(expression, { x: x + epsilon });

                return result(
                    ["حد از چپ", left],
                    ["حد از راست", right],
                    ["تقریب حد", (left + right) / 2]
                );
            }

            break;
        }
    }

    throw new Error("این محاسبه پشتیبانی نمی‌شود.");
}

/* =========================================================
   BASIC PHYSICS
========================================================= */


function calculateAstronomy(category, type, v) {
    const n = (key) => number(v[key], key);
    const G = CONSTANTS.G;
    const c = CONSTANTS.c;
    const AU = 149597870700;
    const LY = 9.460730472e15;
    const PC = 3.085677581e16;
    const M_SUN = 1.98847e30;
    const R_SUN = 6.957e8;
    const L_SUN = 3.828e26;
    const SIGMA = 5.670374419e-8;

    if (category === "astronomy") {
        switch (type) {
            case "lightTravel": {
                const d = positive(n("astroDistance"), "فاصله");
                const seconds = d / c;
                return result(["زمان نور (ثانیه)", seconds], ["زمان نور (دقیقه)", seconds / 60], ["زمان نور (ساعت)", seconds / 3600], ["زمان نور (سال)", seconds / (365.25 * 86400)]);
            }
            case "astronomicalUnits": {
                const value = positive(n("astroValue"), "مقدار");
                const meters = value * ({ km: 1000, AU, ly: LY, pc: PC }[v.astroUnit] || 1);
                return result(["متر", meters], ["کیلومتر", meters / 1000], ["واحد نجومی", meters / AU], ["سال نوری", meters / LY], ["پارسک", meters / PC]);
            }
            case "angularDiameter": {
                const d = positive(n("objectDiameter"), "قطر");
                const r = positive(n("objectDistance"), "فاصله");
                const rad = 2 * Math.atan(d / (2 * r));
                return result(["زاویه (رادیان)", rad], ["زاویه (درجه)", rad * 180 / Math.PI], ["زاویه (دقیقه قوسی)", rad * 180 / Math.PI * 60], ["زاویه (ثانیه قوسی)", rad * 180 / Math.PI * 3600]);
            }
            case "kepler": {
                const days = positive(n("orbitalPeriodDays"), "دوره مداری");
                const mass = positive(n("centralMassSolar"), "جرم مرکزی");
                const years = days / 365.256;
                const semiMajorAU = Math.cbrt(mass * years * years);
                return result(["نیم‌محور بزرگ تقریبی (AU)", semiMajorAU], ["نیم‌محور بزرگ (km)", semiMajorAU * AU / 1000], ["دوره (سال)", years]);
            }
            case "surfaceGravity": {
                const mass = positive(n("planetMass"), "جرم");
                const radius = positive(n("planetRadius"), "شعاع");
                return result(["گرانش سطحی (m/s²)", G * mass / radius ** 2], ["سرعت فرار (km/s)", Math.sqrt(2 * G * mass / radius) / 1000], ["چگالی میانگین (kg/m³)", mass / ((4 / 3) * Math.PI * radius ** 3)]);
            }
            case "apparentMagnitude": {
                const M = n("absoluteMagnitude");
                const d = positive(n("distanceParsec"), "فاصله");
                const m = M + 5 * Math.log10(d) - 5;
                return result(["قدر ظاهری", m], ["اختلاف قدر", m - M], ["نسبت شار به فاصله ۱۰ پارسک", 10 ** (-0.4 * (m - M))]);
            }
            case "parallax": {
                const p = positive(n("parallaxArcsec"), "اختلاف منظر");
                return result(["فاصله (پارسک)", 1 / p], ["فاصله (سال نوری)", 3.26156 / p], ["فاصله (AU)", PC / p / AU]);
            }
            case "moonPhase": {
                const age = n("moonAgeDays");
                if (age < 0 || age > 29.53059) throw new Error("سن ماه باید بین ۰ تا ۲۹٫۵۳ روز باشد.");
                const phase = (1 - Math.cos(2 * Math.PI * age / 29.53059)) / 2;
                const names = age < 1.85 ? "ماه نو" : age < 5.54 ? "هلال افزاینده" : age < 9.23 ? "تربیع اول" : age < 12.92 ? "کوژ افزاینده" : age < 16.61 ? "بدر" : age < 20.30 ? "کوژ کاهنده" : age < 23.99 ? "تربیع آخر" : age < 27.68 ? "هلال کاهنده" : "ماه نو";
                return result(["فاز روشن تقریبی (۰ تا ۱)", phase], ["درصد بخش روشن", phase * 100], ["مرحله تقریبی", names], ["روز تا ماه کامل (تقریبی)", (14.765 - age + 29.53059) % 29.53059]);
            }
            default: throw new Error("روش نجومی ناشناخته است.");
        }
    }

    switch (type) {
        case "blackbody": {
            const T = positive(n("blackbodyTemperature"), "دما");
            return result(["شار تابشی سطح (W/m²)", SIGMA * T ** 4], ["طول موج اوج (m)", 2.897771955e-3 / T], ["طول موج اوج (nm)", 2.897771955e6 / T]);
        }
        case "redshift": {
            const observed = positive(n("observedWavelength"), "طول موج مشاهده‌شده");
            const emitted = positive(n("emittedWavelength"), "طول موج گسیل‌شده");
            const z = observed / emitted - 1;
            return result(["انتقال به سرخ z", z], ["درصد تغییر طول موج", z * 100], ["تفسیر", z > 0 ? "انتقال به سرخ" : z < 0 ? "انتقال به آبی" : "بدون انتقال"]);
        }
        case "hubble": {
            const d = positive(n("hubbleDistanceMpc"), "فاصله");
            const H0 = positive(n("hubbleConstant"), "ثابت هابل");
            return result(["سرعت دورشدن (km/s)", H0 * d], ["سرعت دورشدن (m/s)", H0 * d * 1000]);
        }
        case "escapeVelocity": {
            const mass = positive(n("astroMass"), "جرم");
            const radius = positive(n("astroRadius"), "فاصله از مرکز");
            return result(["سرعت فرار (m/s)", Math.sqrt(2 * G * mass / radius)], ["سرعت فرار (km/s)", Math.sqrt(2 * G * mass / radius) / 1000]);
        }
        case "orbitalSpeed": {
            const mass = positive(n("orbitMass"), "جرم مرکزی");
            const radius = positive(n("orbitRadius"), "شعاع مدار");
            return result(["سرعت مداری دایره‌ای (m/s)", Math.sqrt(G * mass / radius)], ["سرعت مداری (km/s)", Math.sqrt(G * mass / radius) / 1000]);
        }
        case "orbitalPeriod": {
            const mass = positive(n("periodMass"), "جرم مرکزی");
            const radius = positive(n("periodRadius"), "شعاع مدار");
            const period = 2 * Math.PI * Math.sqrt(radius ** 3 / (G * mass));
            return result(["دوره تناوب (s)", period], ["دوره تناوب (دقیقه)", period / 60], ["دوره تناوب (ساعت)", period / 3600], ["دوره تناوب (روز)", period / 86400]);
        }
        case "stellarLuminosity": {
            const radius = positive(n("starRadiusSolar"), "شعاع ستاره") * R_SUN;
            const T = positive(n("starTemperature"), "دمای سطح");
            const L = 4 * Math.PI * radius ** 2 * SIGMA * T ** 4;
            return result(["درخشندگی (W)", L], ["درخشندگی بر حسب خورشید", L / L_SUN], ["درخشندگی (erg/s)", L * 1e7]);
        }
        case "telescopeResolution": {
            const D = positive(n("telescopeDiameter"), "قطر دهانه");
            const wavelength = positive(n("telescopeWavelength"), "طول موج");
            const arcsec = 1.22 * wavelength / D * 206265;
            return result(["حد تفکیک (رادیان)", 1.22 * wavelength / D], ["حد تفکیک (ثانیه قوسی)", arcsec], ["حد تفکیک (میلی‌ثانیه قوسی)", arcsec * 1000]);
        }
        case "schwarzschild": {
            const mass = positive(n("blackHoleMass"), "جرم");
            const radius = 2 * G * mass / c ** 2;
            return result(["شعاع شوارتزشیلد (m)", radius], ["شعاع شوارتزشیلد (km)", radius / 1000]);
        }
        case "stellarFlux": {
            const L = positive(n("starLuminosity"), "درخشندگی");
            const d = positive(n("starDistance"), "فاصله");
            return result(["شار دریافتی (W/m²)", L / (4 * Math.PI * d ** 2)]);
        }
        default: throw new Error("روش نجوم پیشرفته ناشناخته است.");
    }
}

function calculatePhysics(type, v) {
    const n = (key) => number(v[key], key);
    const g = n("gravity");

    switch (type) {
        case "motion": {
            const distance = n("distance");
            const time = positive(n("time"), "زمان");
            const u = n("initialVelocity");
            const finalV = n("finalVelocity");
            const a = n("acceleration");

            return result(
                ["سرعت متوسط", distance / time, "m/s"],
                ["شتاب متوسط", (finalV - u) / time, "m/s²"],
                ["سرعت نهایی با شتاب ثابت", u + a * time, "m/s"],
                ["جابجایی با شتاب ثابت", u * time + 0.5 * a * time ** 2, "m"],
                ["سرعت نهایی از معادله مستقل از زمان", Math.sqrt(Math.max(0, u ** 2 + 2 * a * distance)), "m/s"]
            );
        }

        case "projectile": {
            const velocity = n("velocity");
            const angle = n("angle") * Math.PI / 180;
            positive(g, "شتاب گرانش");

            const vx = velocity * Math.cos(angle);
            const vy = velocity * Math.sin(angle);
            const flight = 2 * vy / g;

            return result(
                ["مولفه افقی سرعت", vx, "m/s"],
                ["مولفه عمودی سرعت", vy, "m/s"],
                ["زمان پرواز", flight, "s"],
                ["برد افقی", vx * flight, "m"],
                ["بیشترین ارتفاع", vy ** 2 / (2 * g), "m"]
            );
        }

        case "freefall": {
            const height = positive(n("height"), "ارتفاع");
            const u = n("initialVelocity");

            const finalVelocity = Math.sqrt(u ** 2 + 2 * g * height);
            const time = (-u + finalVelocity) / g;

            return result(
                ["سرعت نهایی", finalVelocity, "m/s"],
                ["زمان سقوط", time, "s"],
                ["انرژی جنبشی به ازای هر کیلوگرم", finalVelocity ** 2 / 2, "J/kg"]
            );
        }

        case "dynamics": {
            const mass = positive(n("mass"), "جرم");
            const force = n("force");
            const friction = n("friction");

            return result(
                ["وزن", mass * g, "N"],
                ["نیروی خالص افقی", force - friction, "N"],
                ["شتاب", (force - friction) / mass, "m/s²"],
                ["نیروی عمودی سطح در سطح افقی", mass * g, "N"]
            );
        }

        case "energy": {
            const mass = positive(n("mass"), "جرم");
            const velocity = n("velocity");
            const height = n("height");
            const work = n("work");
            const time = positive(n("time"), "زمان");

            return result(
                ["انرژی جنبشی", 0.5 * mass * velocity ** 2, "J"],
                ["انرژی پتانسیل گرانشی", mass * g * height, "J"],
                ["کار", work, "J"],
                ["توان متوسط", work / time, "W"],
                ["انرژی مکانیکی", 0.5 * mass * velocity ** 2 + mass * g * height, "J"]
            );
        }

        case "fluids": {
            const density = positive(n("density"), "چگالی");
            const depth = n("depth");
            const area = positive(n("area"), "مساحت");
            const volume = n("volume");
            const mass = n("mass");

            return result(
                ["فشار هیدروستاتیک", density * g * depth, "Pa"],
                ["نیروی ناشی از فشار هیدروستاتیک", density * g * depth * area, "N"],
                ["نیروی شناوری", density * g * volume, "N"],
                ["چگالی از جرم و حجم", volume > 0 ? mass / volume : "حجم باید مثبت باشد", "kg/m³"],
                ["جرم از چگالی و حجم", density * volume, "kg"]
            );
        }

        case "heat": {
            const mass = positive(n("mass"), "جرم");
            const specificHeat = positive(n("specificHeat"), "گرمای ویژه");
            const change = n("temperatureChange");
            const temperature = n("temperature");

            return result(
                ["گرمای مبادله‌شده", mass * specificHeat * change, "J"],
                ["دمای کلوین", temperature + 273.15, "K"],
                ["دمای فارنهایت", temperature * 9 / 5 + 32, "°F"]
            );
        }

        case "electricity": {
            const voltage = n("voltage");
            const current = n("current");
            const resistance = n("resistance");
            const time = n("time");

            return result(
                ["ولتاژ از قانون اهم", current * resistance, "V"],
                ["جریان از قانون اهم", resistance !== 0 ? voltage / resistance : "مقاومت صفر است", "A"],
                ["مقاومت", current !== 0 ? voltage / current : "جریان صفر است", "Ω"],
                ["توان الکتریکی", voltage * current, "W"],
                ["انرژی الکتریکی", voltage * current * time, "J"],
                ["بار الکتریکی", current * time, "C"]
            );
        }

        case "circuits": {
            const R1 = positive(n("resistance"), "مقاومت اول");
            const R2 = positive(n("resistance2"), "مقاومت دوم");
            const voltage = n("voltage");

            const series = R1 + R2;
            const parallel = R1 * R2 / (R1 + R2);

            return result(
                ["مقاومت معادل سری", series, "Ω"],
                ["مقاومت معادل موازی", parallel, "Ω"],
                ["جریان مدار سری", voltage / series, "A"],
                ["جریان مدار موازی", voltage / parallel, "A"]
            );
        }

        case "waves": {
            const frequency = n("frequency");
            const wavelength = n("wavelength");
            const speed = n("waveSpeed");

            return result(
                ["سرعت موج", frequency * wavelength, "m/s"],
                ["بسامد از سرعت و طول موج", wavelength !== 0 ? speed / wavelength : "طول موج صفر است", "Hz"],
                ["طول موج", frequency !== 0 ? speed / frequency : "بسامد صفر است", "m"],
                ["دوره تناوب", frequency !== 0 ? 1 / frequency : "بسامد صفر است", "s"],
                ["بسامد زاویه‌ای", 2 * Math.PI * frequency, "rad/s"]
            );
        }

        case "optics": {
            const f = n("focalLength");
            const u = n("objectDistance");
            const index = positive(n("refractiveIndex"), "ضریب شکست");
            const angle = n("incidenceAngle") * Math.PI / 180;

            if (f === 0 || u === 0) {
                throw new Error("فاصله‌ها نباید صفر باشند.");
            }

            const imageDistance = 1 / (1 / f - 1 / u);

            return result(
                ["فاصله تصویر", imageDistance, "cm"],
                ["بزرگنمایی", -imageDistance / u],
                ["سرعت نور در محیط", CONSTANTS.c / index, "m/s"],
                ["زاویه شکست از قانون اسنل", Math.asin(Math.sin(angle) / index) * 180 / Math.PI, "deg"]
            );
        }

        case "gravity": {
            const m1 = positive(n("mass"), "جرم اول");
            const m2 = positive(n("mass2"), "جرم دوم");
            const distance = positive(n("distance"), "فاصله");

            const force = CONSTANTS.G * m1 * m2 / distance ** 2;

            return result(
                ["نیروی گرانشی", force, "N"],
                ["میدان گرانشی جرم اول", CONSTANTS.G * m1 / distance ** 2, "N/kg"],
                ["انرژی پتانسیل گرانشی", -CONSTANTS.G * m1 * m2 / distance, "J"]
            );
        }

        default:
            throw new Error("موضوع فیزیک انتخاب نشده است.");
    }
}

/* =========================================================
   ADVANCED PHYSICS
========================================================= */

function calculateAdvancedPhysics(type, v) {
    const n = (key) => number(v[key], key);
    const rad = (degree) => degree * Math.PI / 180;

    switch (type) {
        case "rotation": {
            const w = n("angularVelocity");
            const alpha = n("angularAcceleration");
            const t = n("angularTime");
            const I = positive(n("momentOfInertia"), "لختی دورانی");
            const torque = n("torque");

            const finalW = w + alpha * t;
            const theta = w * t + 0.5 * alpha * t ** 2;

            return result(
                ["سرعت زاویه‌ای نهایی", finalW, "rad/s"],
                ["جابجایی زاویه‌ای", theta, "rad"],
                ["گشتاور حاصل از شتاب زاویه‌ای", I * alpha, "N.m"],
                ["انرژی جنبشی دورانی", 0.5 * I * w ** 2, "J"],
                ["تکانه زاویه‌ای", I * w, "kg.m²/s"],
                ["توان دورانی", torque * w, "W"]
            );
        }

        case "circular": {
            const r = positive(n("circleRadius"), "شعاع");
            const speed = n("centripetalSpeed");
            const mass = positive(n("mass"), "جرم");

            return result(
                ["شتاب مرکزگرا", speed ** 2 / r, "m/s²"],
                ["نیروی مرکزگرا", mass * speed ** 2 / r, "N"],
                ["سرعت زاویه‌ای", speed / r, "rad/s"],
                ["دوره تناوب", 2 * Math.PI * r / Math.abs(speed), "s"],
                ["بسامد", Math.abs(speed) / (2 * Math.PI * r), "Hz"]
            );
        }

        case "momentum": {
            const mass = positive(n("mass"), "جرم");
            const speed = n("velocity");
            const force = n("force");
            const time = n("time");

            return result(
                ["تکانه خطی", mass * speed, "kg.m/s"],
                ["ضربه", force * time, "N.s"],
                ["تغییر تکانه", force * time, "kg.m/s"],
                ["انرژی جنبشی", 0.5 * mass * speed ** 2, "J"]
            );
        }

        case "oscillation": {
            const k = positive(n("springConstant"), "ثابت فنر");
            const mass = positive(n("springMass"), "جرم");
            const x = n("springDisplacement");
            const amplitude = Math.abs(n("amplitude"));

            const omega = Math.sqrt(k / mass);
            const period = 2 * Math.PI / omega;

            return result(
                ["نیروی فنر", -k * x, "N"],
                ["انرژی پتانسیل فنر", 0.5 * k * x ** 2, "J"],
                ["بسامد زاویه‌ای", omega, "rad/s"],
                ["دوره نوسان", period, "s"],
                ["بسامد", 1 / period, "Hz"],
                ["سرعت بیشینه", omega * amplitude, "m/s"],
                ["شتاب بیشینه", omega ** 2 * amplitude, "m/s²"]
            );
        }

        case "pendulum": {
            const length = positive(n("pendulumLength"), "طول آونگ");
            const g = positive(n("gravity"), "شتاب گرانش");
            const period = 2 * Math.PI * Math.sqrt(length / g);

            return result(
                ["دوره تناوب", period, "s"],
                ["بسامد", 1 / period, "Hz"],
                ["بسامد زاویه‌ای", 2 * Math.PI / period, "rad/s"]
            );
        }

        case "thermodynamics": {
            const P = n("gasPressure");
            const V = positive(n("gasVolume"), "حجم");
            const moles = positive(n("gasMoles"), "تعداد مول");
            const T = positive(n("gasTemperature"), "دمای مطلق");
            const gamma = n("gasGamma");
            const Q = n("heatInput");
            const W = n("workOutput");

            if (gamma <= 1) {
                throw new Error("نسبت گرمای ویژه باید بزرگ‌تر از یک باشد.");
            }

            const idealPressure = moles * CONSTANTS.R * T / V;
            const internalEnergy = 1.5 * moles * CONSTANTS.R * T;
            const cv = CONSTANTS.R / (gamma - 1);
            const cp = gamma * cv;

            return result(
                ["فشار از قانون گاز ایده‌آل", idealPressure, "Pa"],
                ["انرژی درونی گاز تک‌اتمی", internalEnergy, "J"],
                ["ظرفیت گرمایی مولی حجم ثابت", cv, "J/(mol.K)"],
                ["ظرفیت گرمایی مولی فشار ثابت", cp, "J/(mol.K)"],
                ["تغییر انرژی درونی از قانون اول", Q - W, "J"],
                ["فشار واردشده", P, "Pa"]
            );
        }

        case "entropy": {
            const Q = n("heatInput");
            const T = positive(n("entropyTemperature"), "دمای مطلق");

            return result(
                ["تغییر آنتروپی در فرایند برگشت‌پذیر هم‌دما", Q / T, "J/K"]
            );
        }

        case "coulomb": {
            const q1 = n("electricCharge");
            const q2 = n("charge");
            const r = positive(n("electricDistance"), "فاصله");

            const force = q1 * q2 /
                (4 * Math.PI * CONSTANTS.epsilon0 * r ** 2);

            return result(
                ["نیروی کولنی با علامت", force, "N"],
                ["اندازه نیرو", Math.abs(force), "N"],
                ["پتانسیل ناشی از بار اول", q1 / (4 * Math.PI * CONSTANTS.epsilon0 * r), "V"]
            );
        }

        case "electricField": {
            const q = n("electricCharge");
            const r = positive(n("electricDistance"), "فاصله");

            const E = q / (4 * Math.PI * CONSTANTS.epsilon0 * r ** 2);

            return result(
                ["میدان الکتریکی", E, "N/C"],
                ["پتانسیل الکتریکی", E * r, "V"],
                ["نیروی وارد بر بار آزمایشی یک کولنی", E, "N"]
            );
        }

        case "magnetism": {
            const B = n("magneticField");
            const speed = n("magneticVelocity");
            const angle = rad(n("magneticAngle"));
            const q = n("electricCharge");
            const I = n("wireCurrent");
            const L = n("wireLength");

            return result(
                ["نیروی مغناطیسی بر بار متحرک", Math.abs(q * speed * B * Math.sin(angle)), "N"],
                ["نیروی وارد بر سیم حامل جریان", Math.abs(I * L * B * Math.sin(angle)), "N"],
                ["شار مغناطیسی برای سطح یک مترمربع", B * Math.cos(angle), "Wb"]
            );
        }

        case "capacitor": {
            const C = positive(n("capacitance"), "ظرفیت");
            const V = n("voltage");

            return result(
                ["بار خازن", C * V, "C"],
                ["انرژی ذخیره‌شده", 0.5 * C * V ** 2, "J"],
                ["ظرفیت", C, "F"]
            );
        }

        case "inductor": {
            const L = positive(n("inductance"), "اندوکتانس");
            const I = n("current");

            return result(
                ["انرژی ذخیره‌شده در القاگر", 0.5 * L * I ** 2, "J"],
                ["اندوکتانس", L, "H"]
            );
        }

        case "relativity": {
            const velocity = n("relativisticVelocity");
            const mass = positive(n("restMass"), "جرم سکون");
            const time = n("properTime");
            const c = CONSTANTS.c;

            if (velocity < 0 || velocity >= c) {
                throw new Error("سرعت باید بین صفر و سرعت نور باشد.");
            }

            const beta = velocity / c;
            const gamma = 1 / Math.sqrt(1 - beta ** 2);
            const restEnergy = mass * c ** 2;

            return result(
                ["نسبت سرعت به نور", beta],
                ["ضریب لورنتس", gamma],
                ["انرژی سکون", restEnergy, "J"],
                ["انرژی کل نسبیتی", gamma * restEnergy, "J"],
                ["انرژی جنبشی نسبیتی", (gamma - 1) * restEnergy, "J"],
                ["اتساع زمان", gamma * time, "s"]
            );
        }

        case "photon": {
            const wavelength = positive(n("wavelengthQuantum"), "طول موج");
            const frequency = positive(n("photonFrequency"), "بسامد");

            return result(
                ["انرژی از بسامد", CONSTANTS.h * frequency, "J"],
                ["انرژی از بسامد", CONSTANTS.h * frequency / CONSTANTS.e, "eV"],
                ["انرژی از طول موج", CONSTANTS.h * CONSTANTS.c / wavelength, "J"],
                ["تکانه فوتون", CONSTANTS.h / wavelength, "kg.m/s"],
                ["سرعت نور", CONSTANTS.c, "m/s"]
            );
        }

        case "bohr": {
            const quantumN = n("quantumN");

            if (!Number.isInteger(quantumN) || quantumN < 1) {
                throw new Error("عدد کوانتومی اصلی باید عدد صحیح مثبت باشد.");
            }

            const energy = -13.6 / quantumN ** 2;
            const radius = 5.29177210903e-11 * quantumN ** 2;

            return result(
                ["انرژی تراز", energy, "eV"],
                ["انرژی تراز", energy * CONSTANTS.e, "J"],
                ["شعاع مدار بوهر", radius, "m"]
            );
        }

        case "nuclear": {
            const N0 = n("initialNuclei");
            const lambda = n("decayConstant");
            const t = n("elapsedTime");
            const halfLife = positive(n("halfLife"), "نیمه‌عمر");

            if (N0 < 0 || lambda < 0 || t < 0) {
                throw new Error("مقادیر واپاشی نمی‌توانند منفی باشند.");
            }

            return result(
                ["هسته باقی‌مانده با قانون نمایی", N0 * Math.exp(-lambda * t)],
                ["هسته باقی‌مانده با نیمه‌عمر", N0 * Math.pow(0.5, t / halfLife)],
                ["ثابت واپاشی از نیمه‌عمر", Math.LN2 / halfLife, "1/s"],
                ["فعالیت", lambda * N0 * Math.exp(-lambda * t), "Bq"]
            );
        }

        case "interference": {
            const d = positive(n("slitDistance"), "فاصله شکاف‌ها");
            const L = positive(n("screenDistance"), "فاصله پرده");
            const wavelength = positive(n("lightWavelength"), "طول موج");

            return result(
                ["فاصله نوارهای روشن مجاور", wavelength * L / d, "m"],
                ["فاصله نوارهای تاریک مجاور", wavelength * L / d, "m"]
            );
        }

        case "doppler": {
            const f = positive(n("sourceFrequency"), "بسامد منبع");
            const vo = n("observerVelocity");
            const vs = n("sourceVelocity");
            const sound = positive(n("soundSpeed"), "سرعت صوت");

            if (Math.abs(vs) >= sound || Math.abs(vo) >= sound) {
                throw new Error("سرعت منبع و ناظر باید از سرعت صوت کمتر باشد.");
            }

            return result(
                ["بسامد دریافتی با قرارداد نزدیک‌شدن مثبت", f * (sound + vo) / (sound - vs), "Hz"]
            );
        }

        case "orbital": {
            const M = positive(n("orbitalMass"), "جرم مرکزی");
            const r = positive(n("orbitalRadius"), "شعاع مدار");

            const speed = Math.sqrt(CONSTANTS.G * M / r);
            const period = 2 * Math.PI * Math.sqrt(r ** 3 / (CONSTANTS.G * M));

            return result(
                ["سرعت مداری دایره‌ای", speed, "m/s"],
                ["دوره تناوب مداری", period, "s"],
                ["شتاب گرانشی مداری", CONSTANTS.G * M / r ** 2, "m/s²"],
                ["انرژی ویژه مداری", -CONSTANTS.G * M / (2 * r), "J/kg"]
            );
        }

        case "unitConversion": {
            const value = n("advancedValue");

            return result(
                ["متر به کیلومتر", value / 1000, "km"],
                ["کیلومتر بر ساعت به متر بر ثانیه", value / 3.6, "m/s"],
                ["گرم به کیلوگرم", value / 1000, "kg"],
                ["ژول به کیلوژول", value / 1000, "kJ"],
                ["پاسکال به کیلوپاسکال", value / 1000, "kPa"],
                ["لیتر به متر مکعب", value / 1000, "m³"],
                ["سلسیوس به کلوین", value + 273.15, "K"]
            );
        }

        default:
            throw new Error("موضوع فیزیک پیشرفته انتخاب نشده است.");
    }
}

/* =========================================================
   GRAPH COMPONENT
========================================================= */

function Graph({ expression, xmin, xmax }) {
    const width = 620;
    const height = 300;
    const padding = 30;

    const graph = useMemo(() => {
        try {
            const minX = Number(xmin);
            const maxX = Number(xmax);

            if (
                !Number.isFinite(minX) ||
                !Number.isFinite(maxX) ||
                minX >= maxX
            ) {
                return null;
            }

            const points = [];
            const count = 500;

            for (let i = 0; i <= count; i++) {
                const x = minX + (maxX - minX) * i / count;

                try {
                    const y = Number(math.evaluate(expression, { x }));

                    if (Number.isFinite(y) && Math.abs(y) < 1e8) {
                        points.push({ x, y });
                    }
                } catch {
                    points.push(null);
                }
            }

            const valid = points.filter(Boolean);

            if (!valid.length) return null;

            let minY = Math.min(...valid.map((p) => p.y));
            let maxY = Math.max(...valid.map((p) => p.y));

            if (minY === maxY) {
                minY -= 1;
                maxY += 1;
            }

            const yPadding = (maxY - minY) * 0.1;
            minY -= yPadding;
            maxY += yPadding;

            const px = (x) =>
                padding + (x - minX) / (maxX - minX) * (width - 2 * padding);

            const py = (y) =>
                height - padding -
                (y - minY) / (maxY - minY) * (height - 2 * padding);

            let path = "";
            let drawing = false;

            points.forEach((point) => {
                if (!point) {
                    drawing = false;
                    return;
                }

                const x = px(point.x);
                const y = py(point.y);

                path += `${drawing ? "L" : "M"} ${x} ${y} `;
                drawing = true;
            });

            return {
                path,
                minX,
                maxX,
                minY,
                maxY,
                zeroX: minX <= 0 && maxX >= 0 ? px(0) : null,
                zeroY: minY <= 0 && maxY >= 0 ? py(0) : null,
            };
        } catch {
            return null;
        }
    }, [expression, xmin, xmax]);

    if (!graph) {
        return <div className="calc-error">نمودار قابل رسم نیست.</div>;
    }

    return (
        <div className="calc-graph">
            <svg viewBox={`0 0 ${width} ${height}`} role="img">
                <defs>
                    <pattern
                        id="calc-grid"
                        width="25"
                        height="25"
                        patternUnits="userSpaceOnUse"
                    >
                        <path
                            d="M 25 0 L 0 0 0 25"
                            fill="none"
                            stroke="currentColor"
                            strokeOpacity="0.12"
                        />
                    </pattern>
                </defs>

                <rect
                    width={width}
                    height={height}
                    fill="url(#calc-grid)"
                />

                {graph.zeroX !== null && (
                    <line
                        x1={graph.zeroX}
                        y1="0"
                        x2={graph.zeroX}
                        y2={height}
                        stroke="currentColor"
                        strokeOpacity="0.5"
                    />
                )}

                {graph.zeroY !== null && (
                    <line
                        x1="0"
                        y1={graph.zeroY}
                        x2={width}
                        y2={graph.zeroY}
                        stroke="currentColor"
                        strokeOpacity="0.5"
                    />
                )}

                <path
                    d={graph.path}
                    fill="none"
                    stroke="#6d5dfc"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                />
            </svg>

            <div className="calc-graph-info">
                <span>x: {fmt(graph.minX)} تا {fmt(graph.maxX)}</span>
                <span>y: {fmt(graph.minY)} تا {fmt(graph.maxY)}</span>
            </div>
        </div>
    );
}

function getElementValence(symbol) {
    const e = ELEMENT_BY_SYMBOL[symbol];
    if (!e) return 0;
    const common = {H:1,He:2,Li:1,Be:2,B:3,C:4,N:5,O:6,F:7,Ne:8,Na:1,Mg:2,Al:3,Si:4,P:5,S:6,Cl:7,Ar:8,K:1,Ca:2,Ga:3,Ge:4,As:5,Se:6,Br:7,Kr:8,Rb:1,Sr:2,In:3,Sn:4,Sb:5,Te:6,I:7,Xe:8,Cs:1,Ba:2,Tl:3,Pb:4,Bi:5,Po:6,At:7,Rn:8};
    if (common[symbol] !== undefined) return common[symbol];
    if (e.group >= 13) return e.group - 10;
    if (e.group === 1) return 1;
    if (e.group === 2) return 2;
    return 2; // ظرفیت رایج ساده‌شده برای فلزهای واسطه و عناصر داخلی
}

function expandFormulaAtoms(formula, maxAtoms = 28) {
    const counts = parseChemicalFormula(formula);
    const atoms = [];
    Object.entries(counts).forEach(([symbol, count]) => {
        for (let i = 0; i < count; i++) atoms.push(symbol);
    });
    if (atoms.length > maxAtoms) throw new Error(`برای نمایش تصویری، تعداد اتم‌ها باید حداکثر ${maxAtoms} باشد.`);
    return atoms;
}

function inferFormulaSkeleton(formula) {
    const counts = parseChemicalFormula(formula);
    const atoms = expandFormulaAtoms(formula);
    const heavy = atoms.map((s, i) => ({s, i})).filter(x => x.s !== 'H' && x.s !== 'He');
    const bonds = [];
    const degree = atoms.map(() => 0);
    // فرمول مولکولی اتصال یکتا را مشخص نمی‌کند؛ این اسکلت فقط یک حدس آموزشی است.
    if (heavy.length > 1) {
        for (let i = 1; i < heavy.length; i++) {
            bonds.push([heavy[i-1].i, heavy[i].i]);
            degree[heavy[i-1].i]++; degree[heavy[i].i]++;
        }
    }
    const hydrogenIndices = atoms.map((s,i)=>s==='H'?i:-1).filter(i=>i>=0);
    const capacities = atoms.map((s)=>Math.max(0, ({H:1,C:4,N:3,O:2,F:1,Cl:1,Br:1,I:1,B:3,Si:4,P:3,S:2}[s] ?? (ELEMENT_BY_SYMBOL[s]?.group===1?1:ELEMENT_BY_SYMBOL[s]?.group===2?2:2))));
    hydrogenIndices.forEach((h, k) => {
        const candidates = heavy.length ? heavy.map(x=>x.i) : atoms.map((_,i)=>i).filter(i=>i!==h);
        const target = candidates.filter(i=>degree[i] < capacities[i]).sort((a,b)=>degree[a]-degree[b])[0];
        if (target !== undefined) { bonds.push([target,h]); degree[target]++; degree[h]++; }
    });
    // در مولکول‌های دواتمی هم‌عنصر، پیوند چندگانه رایج را به‌صورت تخمینی نمایش می‌دهیم.
    let bondOrders = bonds.map(()=>1);
    if (atoms.length===2 && atoms[0]===atoms[1]) {
        const order = ({O:2,N:3,H:1,F:1,Cl:1,Br:1,I:1}[atoms[0]] || 1);
        bondOrders = bonds.map(()=>order);
    }
    return {atoms, bonds, bondOrders, counts};
}

function layoutMoleculeAtoms(atomSymbols) {
    const n = atomSymbols.length;
    const cx=180, cy=125, rx=Math.min(135, 35+n*5), ry=Math.min(88, 25+n*3.2);
    return atomSymbols.map((s,i)=>{
        const angle = -Math.PI/2 + (2*Math.PI*i/Math.max(1,n));
        return {s, x:cx+Math.cos(angle)*rx, y:cy+Math.sin(angle)*ry};
    });
}

function getElementColor(symbol) {
    const family = ELEMENT_BY_SYMBOL[symbol]?.family;
    const palette = {alkali:'#dc8b35',alkaline:'#d6ad45',transition:'#e87979',post:'#8b9cf6',metalloid:'#14a3a3',nonmetal:'#4b9b70',halogen:'#60a5fa',noble:'#9b83d5',lanthanoid:'#d17ab4',actinoid:'#b87955'};
    return palette[family] || '#8b5cf6';
}

function LewisStructure({ formula }) {
    let model;
    try { model = inferFormulaSkeleton(formula); }
    catch (e) { return <p className="calc-error">{e.message}</p>; }
    const atoms = layoutMoleculeAtoms(model.atoms);
    const colors = {H:'#f8fafc',C:'#374151',N:'#2563eb',O:'#dc2626',F:'#16a34a',Cl:'#16a34a',Br:'#a16207',I:'#7e22ce',S:'#eab308',P:'#ea580c'};
    const lonePairs = model.atoms.map((s,i)=>{
        const val=getElementValence(s);
        const used=model.bonds.reduce((sum,b,j)=>sum+(b.includes(i)?model.bondOrders[j]:0),0);
        return Math.max(0, Math.min(4, Math.floor((val-used)/2)));
    });
    return <div className="molecule-stage">
        <svg viewBox="0 0 360 250" role="img" aria-label={`ساختار لوویس تخمینی ${formula}`}>
            {model.bonds.map(([a,b],i)=>{const A=atoms[a],B=atoms[b],order=model.bondOrders[i]||1;return Array.from({length:order},(_,j)=>{const off=(j-(order-1)/2)*5;const dx=B.x-A.x,dy=B.y-A.y,len=Math.hypot(dx,dy)||1;return <line key={`${i}-${j}`} x1={A.x+(-dy/len)*off} y1={A.y+(dx/len)*off} x2={B.x+(-dy/len)*off} y2={B.y+(dx/len)*off} stroke="currentColor" strokeWidth="2.5"/>;});})}
            {atoms.map((a,i)=><g key={i}>
                <circle cx={a.x} cy={a.y} r="16" fill={colors[a.s]||getElementColor(a.s)} stroke="#64748b" strokeWidth="1.5"/>
                <text x={a.x} y={a.y+5} textAnchor="middle" fontSize="13" fill={a.s==='H'?'#111827':'white'} fontWeight="700">{a.s}</text>
                {Array.from({length:lonePairs[i]},(_,j)=>{const angle=(-Math.PI/2)+(j*2*Math.PI/Math.max(1,lonePairs[i]));const x=a.x+Math.cos(angle)*23,y=a.y+Math.sin(angle)*23;return <g key={j}><circle cx={x-2.5} cy={y} r="2" fill="currentColor"/><circle cx={x+2.5} cy={y} r="2" fill="currentColor"/></g>;})}
            </g>)}
        </svg>
        <p><b>{formula}</b> · {model.atoms.length} اتم · {model.bonds.length} اتصال تخمینی</p>
        <p className="calc-subtitle">این تصویر برای هر فرمول معتبر ساخته می‌شود، اما اتصال اتم‌ها از روی فرمول مولکولی قابل تعیین قطعی نیست. برای ساختار لوویس دقیق، ساختار اتصال یا SMILES لازم است؛ جفت‌الکترون‌ها نیز بر پایه ظرفیت ساده‌شده‌اند.</p>
    </div>;
}

function MoleculeModel({ formula }) {
    const [display,setDisplay]=useState('ball');
    let model;
    try { model=inferFormulaSkeleton(formula); }
    catch(e) { return <p className="calc-error">{e.message}</p>; }
    const atoms=layoutMoleculeAtoms(model.atoms);
    const colors={H:'#f8fafc',C:'#374151',N:'#2563eb',O:'#dc2626',F:'#16a34a',Cl:'#16a34a',Br:'#a16207',I:'#7e22ce',S:'#eab308',P:'#ea580c'};
    return <div className="molecule-stage">
        <div className="calc-actions">
            <button className={`calc-button ${display==='ball'?'primary':'secondary'}`} onClick={()=>setDisplay('ball')}>توپ و میله</button>
            <button className={`calc-button ${display==='space'?'primary':'secondary'}`} onClick={()=>setDisplay('space')}>فضای پرشده</button>
        </div>
        <svg className={display==='space'?'molecule-space':'molecule-ball'} viewBox="0 0 360 250" role="img" aria-label={`مدل مولکولی شماتیک ${formula}`}>
            {display==='ball'&&model.bonds.map(([a,b],i)=>{const A=atoms[a],B=atoms[b];return <g key={i}>{Array.from({length:model.bondOrders[i]||1},(_,j)=><line key={j} x1={A.x} y1={A.y+(j-(model.bondOrders[i]-1)/2)*5} x2={B.x} y2={B.y+(j-(model.bondOrders[i]-1)/2)*5} stroke="currentColor" strokeWidth="8" strokeLinecap="round"/>)}</g>;})}
            {atoms.map((a,i)=><g key={i}><circle cx={a.x} cy={a.y} r={display==='space'?(a.s==='H'?25:34):(a.s==='H'?15:21)} fill={colors[a.s]||getElementColor(a.s)} stroke="#64748b" strokeWidth="2" opacity=".95"/>{display==='ball'&&<text x={a.x} y={a.y+4} textAnchor="middle" fontSize="12" fill={a.s==='H'?'#111827':'white'} fontWeight="700">{a.s}</text>}</g>)}
        </svg>
        <p><b>{formula}</b> · نمایش {display==='space'?'فضای پرشده':'توپ‌ومیله'}</p>
        <p className="calc-subtitle">این مدل برای همه فرمول‌های قابل‌تجزیه ساخته می‌شود؛ هندسه و اتصال‌ها تخمینی‌اند و جایگزین ساختار سه‌بعدی تجربی یا محاسبات کوانتومی نیستند.</p>
    </div>;
}

/* =========================================================
   ONLINE TRANSLATION (MyMemory)
   Public endpoint: no API key is embedded in the frontend.
========================================================= */
const TRANSLATION_LANGUAGES = [
    ["fa", "فارسی"],
    ["en", "English"],
    ["ar", "العربية"],
];

function detectTranslationLanguage(text) {
    if (/[پچژگکی]/.test(text)) return "fa";
    if (/[\u0600-\u06FF]/.test(text)) return "ar";
    if (/[A-Za-z]/.test(text)) return "en";
    throw new Error("زبان متن تشخیص داده نشد. متن فارسی، انگلیسی یا عربی وارد کن.");
}

function splitTextByUtf8Bytes(text, maxBytes = 430) {
    const encoder = new TextEncoder();
    const chunks = [];
    let chunk = "";
    let size = 0;
    for (const char of text) {
        const charSize = encoder.encode(char).length;
        if (size + charSize > maxBytes && chunk) {
            chunks.push(chunk);
            chunk = "";
            size = 0;
        }
        chunk += char;
        size += charSize;
    }
    if (chunk) chunks.push(chunk);
    return chunks;
}

async function translateOnline(text, sourceLanguage, targetLanguage) {
    const cleanText = String(text || "").trim();
    if (!cleanText) throw new Error("متنی برای ترجمه وارد کن.");
    if (new TextEncoder().encode(cleanText).length > 12000) {
        throw new Error("متن خیلی طولانی است. فعلاً هر بار حداکثر ۱۲ کیلوبایت متن وارد کن.");
    }

    const detectedSource = sourceLanguage === "auto"
        ? detectTranslationLanguage(cleanText)
        : sourceLanguage;
    let target = targetLanguage;
    if (detectedSource === target) {
        target = detectedSource === "fa" ? "en" : "fa";
    }

    const chunks = splitTextByUtf8Bytes(cleanText);
    const translated = [];
    for (const chunk of chunks) {
        const params = new URLSearchParams({
            q: chunk,
            langpair: `${detectedSource}|${target}`,
            mt: "1",
        });
        const response = await fetch(`https://api.mymemory.translated.net/get?${params.toString()}`, {
            method: "GET",
            headers: { Accept: "application/json" },
        });
        if (!response.ok) {
            throw new Error(`سرویس ترجمه پاسخ نداد (HTTP ${response.status}). کمی بعد دوباره تلاش کن.`);
        }
        const data = await response.json();
        if (Number(data.responseStatus) !== 200 || !data.responseData?.translatedText) {
            throw new Error(data.responseDetails || "ترجمه انجام نشد؛ ممکن است سهمیه روزانه سرویس تمام شده باشد.");
        }
        translated.push(data.responseData.translatedText);
    }

    return {
        text: translated.join(""),
        source: detectedSource,
        target,
        chunks: chunks.length,
    };
}


const ASTRONOMY_BODIES = [
    { name:"خورشید", en:"Sun", radius:1.05, distance:0, color:0xffb52e, info:"ستاره مرکز منظومه شمسی؛ منبع اصلی نور و انرژی زمین." },
    { name:"عطارد", en:"Mercury", radius:.13, distance:2.1, color:0x9b9388, info:"نزدیک‌ترین سیاره به خورشید؛ سطح سنگی و دهانه‌های برخوردی فراوان." },
    { name:"زهره", en:"Venus", radius:.22, distance:2.9, color:0xd9a66c, info:"سیاره‌ای سنگی با جو بسیار چگال و اثر گلخانه‌ای شدید." },
    { name:"زمین", en:"Earth", radius:.24, distance:3.9, color:0x318bd8, info:"سیاره دارای آب مایع پایدار و تنها جهان شناخته‌شده دارای حیات." },
    { name:"مریخ", en:"Mars", radius:.18, distance:5.0, color:0xc65b3b, info:"سیاره سرخ؛ دارای آتشفشان‌های عظیم و نشانه‌هایی از آب گذشته." },
    { name:"مشتری", en:"Jupiter", radius:.62, distance:7.1, color:0xd5ad83, info:"بزرگ‌ترین سیاره منظومه شمسی؛ غول گازی با طوفان بزرگ سرخ." },
    { name:"زحل", en:"Saturn", radius:.52, distance:9.1, color:0xd7c18d, info:"غول گازی مشهور به سامانه حلقه‌های گسترده." },
    { name:"اورانوس", en:"Uranus", radius:.36, distance:11.0, color:0x83d5dc, info:"غول یخی با محور چرخش بسیار مایل." },
    { name:"نپتون", en:"Neptune", radius:.35, distance:12.8, color:0x426ce0, info:"دورترین سیاره شناخته‌شده منظومه شمسی؛ دارای بادهای بسیار سریع." },
];

function Astronomy3DLab() {
    const mountRef = useRef(null);
    const [sceneMode, setSceneMode] = useState("solar");
    const [selected, setSelected] = useState("زمین");
    const [isPaused, setIsPaused] = useState(false);
    const [speed, setSpeed] = useState(1);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        let renderer, frame, observer, cleanup = () => {};
        let alive = true;
        import("three").then((THREE) => {
            if (!alive || !mountRef.current) return;
            const host = mountRef.current;
            const width = Math.max(320, host.clientWidth);
            const height = Math.max(360, host.clientHeight || 470);
            const scene = new THREE.Scene();
            scene.background = new THREE.Color(0x030817);
            const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 500);
            camera.position.set(0, 12, 21);
            camera.lookAt(0, 0, 0);
            renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
            renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
            renderer.setSize(width, height);
            renderer.outputColorSpace = THREE.SRGBColorSpace;
            host.appendChild(renderer.domElement);
            scene.add(new THREE.AmbientLight(0xffffff, 1.1));
            const keyLight = new THREE.PointLight(0xffffff, 3.2, 100);
            keyLight.position.set(0, 0, 0);
            scene.add(keyLight);
            const objects = [];
            const starGeometry = new THREE.BufferGeometry();
            const starPositions = [];
            for (let i=0;i<650;i++) {
                const radius = 35 + Math.random()*100;
                const theta = Math.random()*Math.PI*2;
                const phi = Math.acos(2*Math.random()-1);
                starPositions.push(radius*Math.sin(phi)*Math.cos(theta), radius*Math.cos(phi), radius*Math.sin(phi)*Math.sin(theta));
            }
            starGeometry.setAttribute("position", new THREE.Float32BufferAttribute(starPositions,3));
            const stars = new THREE.Points(starGeometry,new THREE.PointsMaterial({color:0xffffff,size:.12}));
            scene.add(stars);

            const makeSphere = (radius,color,emissive=0x000000) => new THREE.Mesh(
                new THREE.SphereGeometry(radius, sceneMode==="solar"?28:48, sceneMode==="solar"?20:32),
                new THREE.MeshStandardMaterial({color, roughness:.82, metalness:.02, emissive, emissiveIntensity:.3})
            );
            if (sceneMode === "solar") {
                const sun = makeSphere(1.05,0xffa51e,0xff6a00);
                scene.add(sun); objects.push({name:"خورشید",mesh:sun});
                const glow = new THREE.Mesh(new THREE.SphereGeometry(1.22,32,24),new THREE.MeshBasicMaterial({color:0xffa52c,transparent:true,opacity:.12,side:THREE.BackSide}));
                scene.add(glow);
                ASTRONOMY_BODIES.slice(1).forEach((body,index) => {
                    const orbit = new THREE.Mesh(new THREE.RingGeometry(body.distance-.008,body.distance+.008,120),new THREE.MeshBasicMaterial({color:0x72809b,transparent:true,opacity:.48,side:THREE.DoubleSide}));
                    orbit.rotation.x=Math.PI/2; scene.add(orbit);
                    const mesh=makeSphere(body.radius,body.color);
                    mesh.position.set(body.distance,0,0); scene.add(mesh);
                    if(body.name==="زحل"){
                        const ring=new THREE.Mesh(new THREE.RingGeometry(.68,.95,64),new THREE.MeshBasicMaterial({color:0xcab98e,side:THREE.DoubleSide,transparent:true,opacity:.8}));
                        ring.rotation.x=Math.PI/2.5; mesh.add(ring);
                    }
                    objects.push({name:body.name,mesh,orbit:body.distance,phase:index*.8});
                });
                camera.position.set(0,16,23); camera.lookAt(0,0,0);
            } else if (sceneMode === "earth") {
                const earth=makeSphere(3,0x2176c7);
                scene.add(earth);
                const cloud= new THREE.Mesh(new THREE.SphereGeometry(3.045,48,32),new THREE.MeshBasicMaterial({color:0xd9f4ff,transparent:true,opacity:.10,wireframe:true}));
                scene.add(cloud);
                const moon=makeSphere(.82,0xb7b9bf); moon.position.set(6,0,0); scene.add(moon);
                const orbit=new THREE.Mesh(new THREE.RingGeometry(5.98,6.02,120),new THREE.MeshBasicMaterial({color:0x9aa9c3,transparent:true,opacity:.5,side:THREE.DoubleSide}));
                orbit.rotation.x=Math.PI/2; scene.add(orbit);
                objects.push({name:"زمین",mesh:earth},{name:"ماه",mesh:moon});
                camera.position.set(0,7,12); camera.lookAt(0,0,0);
            } else if (sceneMode === "blackhole") {
                const hole=makeSphere(1.8,0x020205);
                scene.add(hole);
                const disk=new THREE.Mesh(new THREE.RingGeometry(2.2,5.5,128),new THREE.MeshBasicMaterial({color:0xff6b23,side:THREE.DoubleSide,transparent:true,opacity:.78}));
                disk.rotation.x=.18; scene.add(disk);
                const inner=new THREE.Mesh(new THREE.RingGeometry(1.95,2.4,128),new THREE.MeshBasicMaterial({color:0xffd18a,side:THREE.DoubleSide,transparent:true,opacity:.9}));
                inner.rotation.x=.18; scene.add(inner);
                objects.push({name:"سیاه‌چاله",mesh:hole});
                camera.position.set(0,8,12); camera.lookAt(0,0,0);
            } else {
                const star=makeSphere(2.5,0xffc15a,0xff8a00); scene.add(star);
                const corona=new THREE.Mesh(new THREE.SphereGeometry(2.85,48,32),new THREE.MeshBasicMaterial({color:0xff9a32,transparent:true,opacity:.12,side:THREE.BackSide}));
                scene.add(corona); objects.push({name:"ستاره",mesh:star});
                camera.position.set(0,5,10); camera.lookAt(0,0,0);
            }

            const raycaster=new THREE.Raycaster();
            const pointer=new THREE.Vector2();
            let dragging=false, moved=false, previousX=0, previousY=0;
            const spherical=new THREE.Spherical().setFromVector3(camera.position);
            const onPointerDown=(event)=>{dragging=true;moved=false;previousX=event.clientX;previousY=event.clientY;};
            const onPointerMove=(event)=>{
                if(!dragging)return;
                const dx=event.clientX-previousX,dy=event.clientY-previousY;
                if(Math.abs(dx)+Math.abs(dy)>2)moved=true;
                previousX=event.clientX;previousY=event.clientY;
                spherical.theta-=dx*.006;
                spherical.phi=Math.max(.18,Math.min(Math.PI-.18,spherical.phi+dy*.006));
                camera.position.setFromSpherical(spherical);camera.lookAt(0,0,0);
            };
            const onPointerUp=()=>{dragging=false;};
            const onWheel=(event)=>{event.preventDefault();spherical.radius=Math.max(5,Math.min(45,spherical.radius+event.deltaY*.018));camera.position.setFromSpherical(spherical);camera.lookAt(0,0,0);};
            const onClick=(event)=>{ 
                if(moved){moved=false;return;}
                const rect=renderer.domElement.getBoundingClientRect();
                pointer.x=((event.clientX-rect.left)/rect.width)*2-1;
                pointer.y=-((event.clientY-rect.top)/rect.height)*2+1;
                raycaster.setFromCamera(pointer,camera);
                const hit=raycaster.intersectObjects(objects.map(x=>x.mesh),true)[0];
                if(hit){
                    let root=hit.object;
                    while(root.parent && !objects.some(x=>x.mesh===root)) root=root.parent;
                    const found=objects.find(x=>x.mesh===root);
                    if(found) setSelected(found.name);
                }
            };
            renderer.domElement.addEventListener("click",onClick);
            renderer.domElement.addEventListener("pointerdown",onPointerDown);
            renderer.domElement.addEventListener("pointermove",onPointerMove);
            window.addEventListener("pointerup",onPointerUp);
            renderer.domElement.addEventListener("wheel",onWheel,{passive:false});
            let last=0, angle=0;
            const animate=(time)=>{
                frame=requestAnimationFrame(animate);
                const delta=Math.min((time-last)/1000,.05); last=time;
                if(!isPaused){
                    angle+=delta*speed*.22;
                    objects.forEach((item,index)=>{
                        if(item.orbit) {
                            item.mesh.position.x=Math.cos(angle/(.55+index*.17)+item.phase)*item.orbit;
                            item.mesh.position.z=Math.sin(angle/(.55+index*.17)+item.phase)*item.orbit;
                            item.mesh.rotation.y+=delta*.5;
                        } else item.mesh.rotation.y+=delta*.12;
                    });
                    stars.rotation.y+=delta*.003;
                }
                renderer.render(scene,camera);
            };
            animate(0);
            const resize=()=>{
                if(!host.isConnected) return;
                const w=Math.max(320,host.clientWidth),h=Math.max(360,host.clientHeight||470);
                camera.aspect=w/h; camera.updateProjectionMatrix(); renderer.setSize(w,h);
            };
            observer=new ResizeObserver(resize); observer.observe(host);
            setReady(true);
            cleanup=()=>{
                cancelAnimationFrame(frame); observer?.disconnect();
                renderer.domElement.removeEventListener("click",onClick);
                renderer.domElement.removeEventListener("pointerdown",onPointerDown);
                renderer.domElement.removeEventListener("pointermove",onPointerMove);
                window.removeEventListener("pointerup",onPointerUp);
                renderer.domElement.removeEventListener("wheel",onWheel);
                scene.traverse(obj=>{obj.geometry?.dispose(); if(obj.material){(Array.isArray(obj.material)?obj.material:[obj.material]).forEach(m=>m.dispose());}});
                renderer.dispose(); if(renderer.domElement.parentNode===host) host.removeChild(renderer.domElement);
            };
        }).catch(()=>setReady(false));
        return ()=>{alive=false;cleanup(); if(frame) cancelAnimationFrame(frame); observer?.disconnect();};
    },[sceneMode,isPaused,speed]);

    const body=ASTRONOMY_BODIES.find(x=>x.name===selected);
    const description=sceneMode==="solar"?(body?.info || "جرم انتخاب‌شده در مدل منظومه شمسی."):sceneMode==="earth"?(selected==="ماه"?"ماه تنها قمر طبیعی زمین است و با گرانش زمین در مدار می‌ماند.":"زمین سیاره‌ای سنگی است و ماه در اطراف آن گردش می‌کند."):sceneMode==="blackhole"?"مدل آموزشی سیاه‌چاله: ناحیه مرکزی تاریک و قرص برافزایشی داغ.":"مدل شماتیک یک ستاره و لایه‌های بیرونی آن.";
    return <section className="calc-card astro-lab" dir="rtl">
        <h2 className="calc-section-title">آزمایشگاه سه‌بعدی نجوم</h2>
        <p className="calc-subtitle">مدل تعاملی آموزشی؛ برای چرخاندن دیدگاه، روی صحنه بکش و برای انتخاب جرم روی آن کلیک کن. اندازه‌ها و فاصله‌ها در این نمایش شماتیک هستند.</p>
        <div className="astro-controls">
            <select value={sceneMode} onChange={e=>{setSceneMode(e.target.value);setSelected(e.target.value==="earth"?"زمین":e.target.value==="blackhole"?"سیاه‌چاله":e.target.value==="star"?"ستاره":"زمین");}}>
                <option value="solar">منظومه شمسی سه‌بعدی</option><option value="earth">زمین و ماه</option><option value="star">ساختار ستاره</option><option value="blackhole">سیاه‌چاله و قرص برافزایشی</option>
            </select>
            <button type="button" className="calc-button secondary" onClick={()=>setIsPaused(x=>!x)}>{isPaused?"ادامه حرکت":"توقف حرکت"}</button>
            <label>سرعت <input aria-label="سرعت انیمیشن" type="range" min=".2" max="4" step=".2" value={speed} onChange={e=>setSpeed(Number(e.target.value))}/></label>
        </div>
        <div ref={mountRef} className="astro-canvas" aria-label="مدل سه‌بعدی نجومی">
            {!ready && <span>در حال آماده‌سازی مدل سه‌بعدی...</span>}
        </div>
        <div className="astro-detail">
            <strong>{selected}</strong><p>{description}</p>
            {sceneMode==="solar" && <div className="astro-planet-list">{ASTRONOMY_BODIES.map(b=><button type="button" key={b.name} className={selected===b.name?"active":""} onClick={()=>setSelected(b.name)}>{b.name}</button>)}</div>}
        </div>
    </section>;
}

const PLANET_ELEMENTS = {
  عطارد:{a:.38709927,e:.20563593,I:7.00497902,L:252.2503235,peri:77.4577963,node:48.3307659},
  زهره:{a:.72333566,e:.00677672,I:3.39467605,L:181.9790995,peri:131.6024672,node:76.6798434},
  زمین:{a:1.00000261,e:.01671123,I:-.00001531,L:100.4645717,peri:102.9376819,node:0},
  مریخ:{a:1.52371034,e:.09339410,I:1.84969142,L:-4.55343205,peri:-23.9436296,node:49.5595389},
  مشتری:{a:5.20288700,e:.04838624,I:1.30439695,L:34.3964405,peri:14.7284798,node:100.4739091},
  زحل:{a:9.53667594,e:.05386179,I:2.48599187,L:49.9542442,peri:92.5988783,node:113.6624245},
  اورانوس:{a:19.18916464,e:.04725744,I:.77263783,L:313.2381045,peri:170.9542763,node:74.0169250},
  نپتون:{a:30.06992276,e:.00859048,I:1.77004347,L:-55.1200297,peri:44.9647623,node:131.7842257}
};
const BRIGHT_STARS = [
 {name:"شباهنگ",en:"Sirius",ra:101.287155,dec:-16.716116,mag:-1.46,dist:8.6,constellation:"کلب اکبر"},
 {name:"سهیل",en:"Canopus",ra:95.987878,dec:-52.695661,mag:-.74,dist:310,constellation:"شاه‌تخته"},
 {name:"آلفا قنطورس",en:"Rigil Kentaurus",ra:219.902058,dec:-60.833993,mag:-.27,dist:4.37,constellation:"قنطورس"},
 {name:"نگهبان شمال",en:"Arcturus",ra:213.9153,dec:19.18241,mag:-.05,dist:36.7,constellation:"عَوّا"},
 {name:"وگا",en:"Vega",ra:279.234735,dec:38.783689,mag:.03,dist:25.0,constellation:"شلیاق"},
 {name:"رجل‌الجبار",en:"Rigel",ra:78.634467,dec:-8.201639,mag:.13,dist:860,constellation:"جبار"},
 {name:"ابط‌الجوزا",en:"Betelgeuse",ra:88.792939,dec:7.407064,mag:.42,dist:550,constellation:"جبار"},
 {name:"دَبَران",en:"Aldebaran",ra:68.980163,dec:16.509302,mag:.85,dist:65,constellation:"ثور"},
 {name:"سروش",en:"Altair",ra:297.695827,dec:8.868322,mag:.77,dist:16.7,constellation:"عقاب"},
 {name:"قلب‌العقرب",en:"Antares",ra:247.351915,dec:-26.432002,mag:1.06,dist:550,constellation:"کژدم"},
 {name:"قائد",en:"Polaris",ra:37.954561,dec:89.264109,mag:1.98,dist:445,constellation:"خرس کوچک"},
 {name:"رِدف",en:"Deneb",ra:310.357979,dec:45.280338,mag:1.25,dist:2600,constellation:"دجاجه"}
];
const rad = d => d*Math.PI/180;
const deg = r => r*180/Math.PI;
const norm360 = x => ((x%360)+360)%360;
function julianDate(date){ return date.getTime()/86400000+2440587.5; }
function heliocentricPlanet(name,jd){
 const el=PLANET_ELEMENTS[name], T=(jd-2451545)/36525;
 const a=el.a, e=el.e, inc=rad(el.I), L=norm360(el.L), peri=rad(el.peri), node=rad(el.node);
 const meanMotion=0.9856076686/Math.pow(a,1.5);
 const M=rad(norm360(L+meanMotion*(jd-2451545)-el.peri)); let E=M;
 for(let i=0;i<8;i++) E-= (E-e*Math.sin(E)-M)/(1-e*Math.cos(E));
 const xv=a*(Math.cos(E)-e), yv=a*Math.sqrt(1-e*e)*Math.sin(E);
 const w=peri-node, v=Math.atan2(yv,xv), r=Math.hypot(xv,yv), u=v+w;
 return {x:r*(Math.cos(node)*Math.cos(u)-Math.sin(node)*Math.sin(u)*Math.cos(inc)),y:r*(Math.sin(node)*Math.cos(u)+Math.cos(node)*Math.sin(u)*Math.cos(inc)),z:r*Math.sin(u)*Math.sin(inc)};
}
function equatorialFromVector(v){ const eps=rad(23.4392911), y=v.y*Math.cos(eps)-v.z*Math.sin(eps), z=v.y*Math.sin(eps)+v.z*Math.cos(eps), r=Math.hypot(v.x,y,z); return {ra:norm360(deg(Math.atan2(y,v.x))),dec:deg(Math.asin(z/r)),distance:r}; }
function siderealDegrees(jd,longitude){const T=(jd-2451545)/36525;return norm360(280.46061837+360.98564736629*(jd-2451545)+.000387933*T*T-T*T*T/38710000+longitude);}
function horizontal(ra,dec,jd,lat,lon){const H=rad(norm360(siderealDegrees(jd,lon)-ra)>180?norm360(siderealDegrees(jd,lon)-ra)-360:norm360(siderealDegrees(jd,lon)-ra));const p=rad(lat),d=rad(dec);const alt= Math.asin(Math.sin(p)*Math.sin(d)+Math.cos(p)*Math.cos(d)*Math.cos(H));const az= Math.atan2(-Math.sin(H)*Math.cos(d),Math.sin(d)*Math.cos(p)-Math.cos(d)*Math.sin(p)*Math.cos(H));return {alt:deg(alt),az:norm360(deg(az))};}
function AstronomyPositionLab(){
 const [when,setWhen]=useState(()=>{const d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16)});
 const [lat,setLat]=useState("53.5511"),[lon,setLon]=useState("9.9937"),[selected,setSelected]=useState("زمین"),[tab,setTab]=useState("planets");
 const date=new Date(when), jd=julianDate(date), earth=heliocentricPlanet("زمین",jd);
 const planets=Object.keys(PLANET_ELEMENTS).map(name=>{const p=heliocentricPlanet(name,jd),g={x:p.x-earth.x,y:p.y-earth.y,z:p.z-earth.z};const eq=equatorialFromVector(g);return {name,...p,...eq,helio:Math.hypot(p.x,p.y,p.z),sky:horizontal(eq.ra,eq.dec,jd,Number(lat)||0,Number(lon)||0)};});
 const stars=BRIGHT_STARS.map(s=>({...s,sky:horizontal(s.ra,s.dec,jd,Number(lat)||0,Number(lon)||0)}));
 const current=planets.find(p=>p.name===selected)||stars.find(s=>s.name===selected);
 const fmt=n=>Number(n).toFixed(3);
 return <section className="calc-card astro-position" dir="rtl">
  <h2 className="calc-section-title">موقعیت نجومی بر پایه تاریخ و مکان</h2>
  <p className="calc-subtitle">مختصات مداری سیاره‌ها با عناصر مداری مرجع J2000 و حل معادله کپلر محاسبه می‌شوند. ستاره‌ها از مختصات کاتالوگی استفاده می‌کنند. این ابزار برای آموزش و رصد آماتوری است، نه ناوبری دقیق رصدخانه‌ای.</p>
  <div className="astro-controls"><label>تاریخ و ساعت <input type="datetime-local" value={when} onChange={e=>setWhen(e.target.value)}/></label><label>عرض جغرافیایی ° <input type="number" step=".0001" value={lat} onChange={e=>setLat(e.target.value)}/></label><label>طول جغرافیایی ° <input type="number" step=".0001" value={lon} onChange={e=>setLon(e.target.value)}/></label><button type="button" className="calc-button secondary" onClick={()=>{setLat("53.5511");setLon("9.9937");}}>هامبورگ</button></div>
  <div className="astro-controls"><button type="button" className={tab==="planets"?"calc-button":"calc-button secondary"} onClick={()=>{setTab("planets");setSelected("زمین");}}>سیاره‌ها</button><button type="button" className={tab==="stars"?"calc-button":"calc-button secondary"} onClick={()=>{setTab("stars");setSelected("شباهنگ");}}>ستاره‌ها</button><button type="button" className="calc-button secondary" onClick={()=>setWhen(new Date(Date.now()+86400000).toISOString().slice(0,16))}>۲۴ ساعت بعد</button><button type="button" className="calc-button secondary" onClick={()=>setWhen(new Date(Date.now()-86400000).toISOString().slice(0,16))}>۲۴ ساعت قبل</button></div>
  <div className="astro-position-grid"><div className="astro-position-list">{(tab==="planets"?planets:stars).map(o=><button type="button" key={o.name} className={selected===o.name?"active":""} onClick={()=>setSelected(o.name)}><strong>{o.name}</strong><small>{tab==="planets"?`${fmt(o.helio)} AU از خورشید`: `قدر ${o.mag} · ${o.dist} سال نوری`}</small></button>)}</div>
  <div className="astro-position-data"><h3>{current?.name||"جرم را انتخاب کن"}</h3>{current&&<><p>مختصات سماوی: بُعد راست {fmt(current.ra)}° ، میل {fmt(current.dec)}°</p><p>موقعیت ظاهری در آسمان محل ناظر: ارتفاع {fmt(current.sky.alt)}° ، سمت {fmt(current.sky.az)}°</p>{tab==="planets"?<><p>مختصات خورشیدمرکزی (AU): X={fmt(current.x)} ، Y={fmt(current.y)} ، Z={fmt(current.z)}</p><p>فاصله از خورشید: {fmt(current.helio)} واحد نجومی · فاصله از زمین: {fmt(current.distance)} واحد نجومی</p></>:<><p>فاصله تقریبی: {current.dist} سال نوری · قدر ظاهری: {current.mag}</p><p>صورت فلکی: {current.constellation} · مختصات کاتالوگی J2000</p></>}</>}</div></div>
  <h3 className="calc-section-title">نقشه آسمان از محل ناظر</h3><p className="calc-subtitle">مرکز نقشه سمت‌الرأس و دایره بیرونی افق است. شمال در بالای نقشه و شرق در سمت راست نمایش داده می‌شود.</p>
  <svg className="astro-sky-map" viewBox="0 0 360 360" role="img" aria-label="نقشه موقعیت اجرام در آسمان"><circle cx="180" cy="180" r="158" fill="#071326" stroke="#71839f" strokeWidth="1.5"/><circle cx="180" cy="180" r="105" fill="none" stroke="#344761" strokeDasharray="4 5"/><circle cx="180" cy="180" r="52" fill="none" stroke="#344761" strokeDasharray="4 5"/><path d="M180 22V338 M22 180H338" stroke="#344761" strokeWidth="1"/><text x="180" y="15" textAnchor="middle" fill="#dce7ff" fontSize="10">شمال</text><text x="180" y="354" textAnchor="middle" fill="#dce7ff" fontSize="10">جنوب</text><text x="345" y="183" textAnchor="end" fill="#dce7ff" fontSize="10">شرق</text><text x="15" y="183" textAnchor="start" fill="#dce7ff" fontSize="10">غرب</text>{[...planets,...stars].filter(o=>o.sky.alt>0).map(o=>{const rr=158*(90-o.sky.alt)/90, x=180+rr*Math.sin(rad(o.sky.az)), y=180-rr*Math.cos(rad(o.sky.az));return <g key={o.name}><circle cx={x} cy={y} r={selected===o.name?5:3} fill={PLANET_ELEMENTS[o.name]?"#65c7ff":"#ffe39a"} stroke={selected===o.name?"#ffffff":"none"} strokeWidth="1.5"/><text x={x+7} y={y-6} fill="#f2f6ff" fontSize="9">{o.name}</text></g>;})}</svg>
  <p className="astro-footnote">ارتفاع مثبت یعنی جرم بالای افق است؛ ارتفاع منفی یعنی زیر افق قرار دارد. برای سیاره‌ها، مختصات با مدل مداری کم‌دقت محاسبه می‌شود و اثر اغتشاش‌های گرانشی، حرکت نوری و تصحیحات دقیق رصدی کامل نیست.</p>
 </section>;
}


/* =========================================================
   MAIN CALCULATOR
========================================================= */

export default function Calculator() {
    const [category, setCategory] = useState("scientific");
    const [type, setType] = useState("expression");
    const [values, setValues] = useState(DEFAULTS);
    const [answers, setAnswers] = useState([]);
    const [error, setError] = useState("");
    const [history, setHistory] = useState([]);
    const [showHistory, setShowHistory] = useState(false);
    const [selectedElement, setSelectedElement] = useState(8);
    const [translationSource, setTranslationSource] = useState("auto");
    const [translationTarget, setTranslationTarget] = useState("fa");
    const [translationLoading, setTranslationLoading] = useState(false);

    const isOnlineTranslation = ["arabic", "advancedArabic", "persian", "advancedPersian", "english", "advancedEnglish"].includes(category)
        && ["meaning", "translation"].includes(type);

    const currentInputs = INPUTS[category]?.[type] || [];

    const changeCategory = (id) => {
        setCategory(id);
        setType(MODES[id][0][0]);
        setAnswers([]);
        setError("");
    };

    const changeType = (id) => {
        setType(id);
        setAnswers([]);
        setError("");
    };

    const updateValue = (key, value) => {
        setValues((previous) => ({
            ...previous,
            [key]: value,
        }));
    };

    const calculate = async () => {
        try {
            setError("");

            let output;

            if (isOnlineTranslation) {
                const inputText = String(values.word || values.sentenceText || values.context || "").trim();
                setTranslationLoading(true);
                const translated = await translateOnline(inputText, translationSource, translationTarget);
                setTranslationTarget(translated.target);
                const languageName = (code) => TRANSLATION_LANGUAGES.find(([id]) => id === code)?.[1] || code;
                output = result(
                    ["زبان مبدأ", languageName(translated.source)],
                    ["زبان مقصد", languageName(translated.target)],
                    ["متن اصلی", inputText],
                    ["ترجمه", translated.text],
                    ["روش ترجمه", "ترجمه آنلاین ماشینی؛ برای متن تخصصی بازبینی شود"]
                );
            } else if (category === "physics") output = calculatePhysics(type, values);
            else if (category === "advancedPhysics") output = calculateAdvancedPhysics(type, values);
            else if (category === "astronomy" || category === "advancedAstronomy") output = calculateAstronomy(category, type, values);
            else if (category === "chemistry") output = calculateChemistry(type, values);
            else if (["arabic", "advancedArabic", "persian", "advancedPersian", "english", "advancedEnglish", "advancedGeography"].includes(category)) output = calculateLanguage(category, type, values);
            else output = calculateMath(category, type, values);

            setAnswers(output);

            setHistory((previous) => [
                {
                    id: Date.now(),
                    category: CATEGORIES.find((x) => x.id === category)?.label,
                    mode: MODES[category].find((x) => x[0] === type)?.[1],
                    output,
                    date: new Date().toLocaleTimeString("fa-IR"),
                },
                ...previous,
            ].slice(0, 30));
        } catch (err) {
            setAnswers([]);
            setError(err.message || "خطایی در محاسبه رخ داد.");
        } finally {
            setTranslationLoading(false);
        }
    };

    const clear = () => {
        setValues(DEFAULTS);
        setAnswers([]);
        setError("");
    };

    const copyResult = async () => {
        const text = answers
            .map((item) => `${item.label}: ${item.value} ${item.unit || ""}`)
            .join("\n");

        try {
            await navigator.clipboard.writeText(text);
        } catch {
            setError("کپی کردن نتیجه ممکن نشد.");
        }
    };

    const isGraph = category === "functions" && type === "graph";
    const isPeriodicTable = category === "chemistry" && type === "periodicTable";
    const isAstronomy = category === "astronomy" || category === "advancedAstronomy";
    const selectedElementData = ELEMENTS[selectedElement - 1];

    return (
        <div className="calculator-page" dir="rtl">
            <style>{`
                .calculator-page {
                    --calc-bg: #f5f6fb;
                    --calc-card: #ffffff;
                    --calc-text: #202338;
                    --calc-muted: #777d91;
                    --calc-border: #e6e8f0;
                    --calc-primary: #6d5dfc;
                    --calc-primary-soft: #efedff;
                    min-height: 100vh;
                    padding: 28px 16px;
                    background: var(--calc-bg);
                    color: var(--calc-text);
                    font-family: inherit;
                    box-sizing: border-box;
                }

                .calculator-page *,
                .calculator-page *::before,
                .calculator-page *::after {
                    box-sizing: border-box;
                }

                .calc-container {
                    width: 100%;
                    max-width: 1100px;
                    margin: 0 auto;
                }

                .calc-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 15px;
                    margin-bottom: 24px;
                    flex-wrap: wrap;
                }

                .calc-title {
                    font-size: 27px;
                    font-weight: 850;
                    margin: 0 0 7px;
                }

                .calc-subtitle {
                    color: var(--calc-muted);
                    font-size: 13px;
                    margin: 0;
                }

                .calc-card {
                    background: var(--calc-card);
                    border: 1px solid var(--calc-border);
                    border-radius: 20px;
                    padding: 22px;
                    margin-bottom: 18px;
                    box-shadow: 0 5px 25px rgba(30, 30, 60, 0.035);
                }

                .globe-explorer {
                    width: 100%;
                    background: var(--calc-card);
                    border: 1px solid var(--calc-border);
                    border-radius: 20px;
                    padding: 20px;
                    margin: 18px 0;
                    box-shadow: 0 5px 25px rgba(30, 30, 60, 0.035);
                }

                .globe-explorer-expanded {
                    position: fixed;
                    inset: 0;
                    z-index: 99999;
                    overflow-y: auto;
                    border: 0;
                    border-radius: 0;
                    margin: 0;
                    padding: 18px clamp(12px, 3vw, 40px);
                    background: var(--calc-bg, #f5f6fb);
                }

                .globe-explorer-heading,
                .globe-toolbar,
                .globe-search,
                .globe-coordinate-strip {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 12px;
                    flex-wrap: wrap;
                }

                .globe-explorer-heading { margin-bottom: 16px; }
                .globe-explorer-heading .calc-section-title { margin-bottom: 5px; }
                .globe-search { margin-bottom: 14px; }
                .globe-search input {
                    flex: 1;
                    min-width: 180px;
                    padding: 12px 14px;
                    border: 1px solid var(--calc-border);
                    border-radius: 11px;
                    background: var(--calc-card);
                    color: var(--calc-text);
                    font: inherit;
                }
                .globe-toolbar { margin-bottom: 12px; }
                .globe-view-switch { display: flex; gap: 8px; flex-wrap: wrap; }
                .globe-visual-area {
                    width: 100%;
                    min-height: 360px;
                    overflow: hidden;
                    border-radius: 16px;
                    background: #071426;
                    border: 1px solid rgba(100, 116, 139, .25);
                }
                .globe-renderer {
                    width: 100%;
                    min-height: 360px;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    overflow: hidden;
                }
                .globe-renderer canvas { display: block; max-width: 100%; }
                .globe-leaflet-wrap { width: 100%; height: min(68vh, 650px); min-height: 390px; direction: ltr; }
                .globe-leaflet { width: 100%; height: 100%; z-index: 1; background: #dbeafe; }
                .globe-coordinate-strip {
                    justify-content: flex-start;
                    padding: 13px 0;
                    border-bottom: 1px solid var(--calc-border);
                }
                .globe-coordinate-strip > div {
                    display: flex;
                    flex-direction: column;
                    gap: 3px;
                    min-width: 130px;
                }
                .globe-coordinate-strip span { color: var(--calc-muted); font-size: 11px; }
                .globe-coordinate-strip strong { font-size: 14px; direction: ltr; text-align: right; }
                .globe-details-grid {
                    display: grid;
                    grid-template-columns: repeat(2, minmax(0, 1fr));
                    gap: 12px;
                    margin-top: 14px;
                }
                .globe-info-card {
                    min-width: 0;
                    padding: 15px;
                    border: 1px solid var(--calc-border);
                    border-radius: 13px;
                    background: var(--calc-bg);
                    overflow-wrap: anywhere;
                }
                .globe-info-card h3 { margin: 0 0 11px; font-size: 14px; }
                .globe-info-card p { margin: 7px 0; font-size: 12px; line-height: 1.9; }
                .globe-country-name { font-size: 17px !important; font-weight: 800; }
                .globe-status { padding: 10px; color: var(--calc-muted); font-size: 13px; }
                .globe-data-note { margin: 12px 0 0; color: var(--calc-muted); font-size: 11px; line-height: 1.8; }
                .globe-explorer-expanded .globe-leaflet-wrap { height: 68vh; max-height: 760px; }
                .globe-explorer-expanded .globe-visual-area { min-height: 420px; }


                .astro-lab { overflow:hidden; }
                .astro-position { margin-top:16px; }
                .astro-position .astro-controls label { flex-wrap:wrap; }
                .astro-position input { max-width:190px; min-width:125px; padding:9px; border:1px solid var(--calc-border); border-radius:9px; background:var(--calc-card); color:var(--calc-text); font:inherit; }
                .astro-position-grid { display:grid; grid-template-columns:minmax(180px,.8fr) minmax(0,1.5fr); gap:12px; }
                .astro-position-list { display:flex; flex-direction:column; gap:6px; max-height:330px; overflow:auto; }
                .astro-position-list button { display:flex; flex-direction:column; align-items:flex-start; gap:4px; padding:10px; border:1px solid var(--calc-border); border-radius:9px; color:var(--calc-text); background:var(--calc-card); cursor:pointer; font:inherit; text-align:right; }
                .astro-position-list button.active { border-color:var(--calc-primary); background:var(--calc-primary-soft); }
                .astro-position-list small { color:var(--calc-muted); font-size:11px; }
                .astro-sky-map { display:block; width:min(100%,420px); margin:12px auto; border-radius:12px; background:#071326; }
                .astro-position-data { min-height:180px; padding:14px; border:1px solid var(--calc-border); border-radius:11px; background:var(--calc-bg); }
                .astro-position-data p,.astro-footnote { color:var(--calc-muted); font-size:12px; line-height:1.9; overflow-wrap:anywhere; }
                .astro-footnote { margin-top:12px; }
                @media(max-width:650px){ .astro-position-grid { grid-template-columns:1fr; } .astro-position-list { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); max-height:240px; } }

                .astro-controls { display:flex; gap:10px; align-items:center; flex-wrap:wrap; margin:14px 0; }
                .astro-controls select { min-width:220px; padding:10px 12px; border:1px solid var(--calc-border); border-radius:10px; background:var(--calc-card); color:var(--calc-text); font:inherit; }
                .astro-controls label { display:flex; align-items:center; gap:9px; color:var(--calc-muted); font-size:12px; }
                .astro-canvas { width:100%; height:470px; min-height:360px; position:relative; overflow:hidden; border-radius:15px; background:#030817; display:flex; align-items:center; justify-content:center; color:#dce7ff; }
                .astro-canvas canvas { display:block; width:100%; height:100%; cursor:grab; }
                .astro-detail { margin-top:13px; padding:14px; border:1px solid var(--calc-border); border-radius:12px; background:var(--calc-bg); }
                .astro-detail strong { font-size:16px; }
                .astro-detail p { margin:7px 0 0; font-size:12px; line-height:1.9; color:var(--calc-muted); }
                .astro-planet-list { display:flex; gap:7px; flex-wrap:wrap; margin-top:12px; }
                .astro-planet-list button { border:1px solid var(--calc-border); background:var(--calc-card); color:var(--calc-text); border-radius:9px; padding:7px 11px; font:inherit; font-size:11px; cursor:pointer; }
                .astro-planet-list button.active { border-color:var(--calc-primary); color:var(--calc-primary); background:var(--calc-primary-soft); }

                .calc-section-title {
                    font-size: 16px;
                    font-weight: 800;
                    margin: 0 0 17px;
                }

                .calc-categories {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
                    gap: 9px;
                }

                .calc-category {
                    border: 1px solid var(--calc-border);
                    background: var(--calc-card);
                    color: var(--calc-text);
                    border-radius: 12px;
                    padding: 13px 8px;
                    cursor: pointer;
                    font: inherit;
                    font-size: 12px;
                    font-weight: 700;
                    transition: 0.2s;
                }

                .calc-category:hover {
                    border-color: var(--calc-primary);
                    transform: translateY(-2px);
                }

                .calc-category.active {
                    background: var(--calc-primary-soft);
                    border-color: var(--calc-primary);
                    color: var(--calc-primary);
                }

                .calc-category-icon {
                    display: block;
                    font-size: 21px;
                    margin-bottom: 7px;
                    font-weight: 900;
                }

                .calc-select {
                    width: 100%;
                    padding: 12px;
                    border: 1px solid var(--calc-border);
                    border-radius: 11px;
                    background: var(--calc-card);
                    color: var(--calc-text);
                    font: inherit;
                    outline: none;
                }

                .calc-fields {
                    display: grid;
                    grid-template-columns: repeat(2, minmax(0, 1fr));
                    gap: 15px;
                }

                .calc-field {
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                }

                .calc-field label {
                    font-size: 13px;
                    font-weight: 700;
                }

                .calc-field input,
                .calc-field select,
                .calc-field textarea {
                    width: 100%;
                    min-width: 0;
                    border: 1px solid var(--calc-border);
                    border-radius: 11px;
                    padding: 12px;
                    background: var(--calc-card);
                    color: var(--calc-text);
                    font: inherit;
                    outline: none;
                    transition: 0.2s;
                }

                .calc-field input:focus,
                .calc-field select:focus,
                .calc-field textarea:focus,
                .calc-select:focus {
                    border-color: var(--calc-primary);
                    box-shadow: 0 0 0 3px rgba(109, 93, 252, 0.1);
                }

                .calc-actions {
                    display: flex;
                    gap: 10px;
                    flex-wrap: wrap;
                    margin-top: 20px;
                }

                .calc-button {
                    border: 0;
                    border-radius: 11px;
                    padding: 12px 20px;
                    font: inherit;
                    font-weight: 800;
                    cursor: pointer;
                    transition: 0.2s;
                }

                .calc-button.primary {
                    background: var(--calc-primary);
                    color: white;
                    flex: 1;
                }

                .calc-button.secondary {
                    background: var(--calc-primary-soft);
                    color: var(--calc-primary);
                }

                .calc-button:hover {
                    filter: brightness(0.96);
                    transform: translateY(-1px);
                }

                .calc-results {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
                    gap: 12px;
                }

                .calc-result {
                    padding: 16px;
                    border: 1px solid var(--calc-border);
                    border-radius: 13px;
                    background: var(--calc-card);
                    min-width: 0;
                }

                .calc-result-label {
                    display: block;
                    color: var(--calc-muted);
                    font-size: 12px;
                    margin-bottom: 9px;
                }

                .calc-result-value {
                    display: block;
                    font-size: 19px;
                    font-weight: 850;
                    overflow-wrap: anywhere;
                    color: var(--calc-primary);
                    direction: ltr;
                    text-align: right;
                }

                .calc-result-unit {
                    color: var(--calc-muted);
                    font-size: 11px;
                    margin-right: 5px;
                }

                .calc-error {
                    background: #fff0f0;
                    color: #c62828;
                    border: 1px solid #ffd1d1;
                    padding: 13px;
                    border-radius: 11px;
                    margin-top: 15px;
                    font-size: 13px;
                }

                .calc-graph {
                    margin-top: 20px;
                    border: 1px solid var(--calc-border);
                    border-radius: 14px;
                    overflow: hidden;
                    padding: 12px;
                    background: var(--calc-card);
                }

                .calc-graph svg {
                    width: 100%;
                    display: block;
                    color: var(--calc-muted);
                }

                .calc-graph-info {
                    display: flex;
                    justify-content: space-between;
                    gap: 10px;
                    flex-wrap: wrap;
                    color: var(--calc-muted);
                    font-size: 11px;
                    margin-top: 8px;
                    direction: ltr;
                }

                .calc-history-item {
                    padding: 13px 0;
                    border-bottom: 1px solid var(--calc-border);
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 12px;
                    font-size: 13px;
                }

                .calc-history-item:last-child {
                    border-bottom: 0;
                }

                .calc-history-muted {
                    color: var(--calc-muted);
                    font-size: 11px;
                    margin-top: 5px;
                }

                .calc-empty {
                    color: var(--calc-muted);
                    text-align: center;
                    padding: 25px 10px;
                    font-size: 13px;
                }

                @media (max-width: 600px) {
                    .calculator-page {
                        padding: 18px 10px;
                    }

                    .calc-card {
                        padding: 15px;
                        border-radius: 15px;
                    }

                    .calc-title {
                        font-size: 22px;
                    }

                    .calc-fields {
                        grid-template-columns: 1fr;
                    }

                    .calc-categories {
                        grid-template-columns: repeat(3, minmax(0, 1fr));
                    }

                    .calc-category {
                        padding: 10px 5px;
                        font-size: 10px;
                    }

                    .calc-result-value {
                        font-size: 16px;
                    }
                }

                .periodic-table-scroll { width:100%; overflow-x:auto; } .periodic-grid { display:grid; grid-template-columns:repeat(18,minmax(38px,1fr)); grid-template-rows:repeat(9,58px); gap:4px; min-width:760px; padding:8px 0; }
                .element-cell { border:1px solid var(--calc-border); border-radius:7px; padding:3px 1px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:1px; background:#eef2ff; color:#202338; cursor:pointer; min-width:0; }
                .element-cell b { font-size:14px; } .element-cell small { font-size:8px; line-height:1.2; }
                .element-cell.selected { outline:3px solid var(--calc-primary); outline-offset:1px; }
                .element-cell.alkali,.element-cell.alkaline { background:#ffe5d9; } .element-cell.transition { background:#ffe9b8; }
                .element-cell.metalloid { background:#d8f3dc; } .element-cell.nonmetal,.element-cell.halogen { background:#dbeafe; }
                .element-cell.noble { background:#eadcff; } .element-cell.lanthanoid,.element-cell.actinoid { background:#fce7f3; }
                .element-cell.post { background:#e5e7eb; }
                .element-detail { margin-top:16px; padding:16px; border:1px solid var(--calc-border); border-radius:12px; display:flex; gap:18px; align-items:center; flex-wrap:wrap; }
                .element-symbol-large { width:82px; height:82px; display:grid; place-items:center; border-radius:14px; background:var(--calc-primary-soft); color:var(--calc-primary); font-size:34px; font-weight:900; }
                .element-detail h3 { margin:0 0 8px; } .element-detail p { margin:5px 0; overflow-wrap:anywhere; }
                .atom-model-wrap { position:relative; width:440px; height:440px; max-width:100%; margin:0 auto; display:grid; place-items:center; }
                .atom-nucleus { position:absolute; z-index:2; width:48px; height:48px; border-radius:50%; display:grid; place-items:center; background:#f97316; color:white; font-weight:900; }
                .atom-shell { position:absolute; border:1px solid #8b91a8; border-radius:50%; }
                .shell-electron { position:absolute; top:50%; left:50%; width:9px; height:9px; margin:-4px; border-radius:50%; background:#2563eb; }
                .shell-label { position:absolute; top:3px; left:50%; font-size:10px; color:var(--calc-muted); }
                .schrodinger-layout { display:grid; grid-template-columns:minmax(0,1.3fr) minmax(220px,.7fr); gap:18px; align-items:center; }
                .schrodinger-visual { background:var(--calc-primary-soft); border:1px solid var(--calc-border); border-radius:16px; padding:10px; min-width:0; }
                .schrodinger-visual svg { width:100%; height:auto; display:block; }
                .schrodinger-info { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; }
                .schrodinger-info div { padding:12px; border:1px solid var(--calc-border); border-radius:12px; display:flex; flex-direction:column; gap:6px; }
                .schrodinger-info b { color:var(--calc-muted); font-size:12px; }
                .schrodinger-info strong { font-size:18px; }
                @media(max-width:650px){ .schrodinger-layout{grid-template-columns:1fr;} }
                .molecule-stage { text-align:center; } .molecule-stage svg { width:min(100%,360px); height:auto; } .molecule-stage p { color:var(--calc-muted); } .molecule-ball { transform:perspective(600px) rotateX(12deg) rotateY(-8deg); } .molecule-space { transform:perspective(600px) rotateX(12deg) rotateY(-8deg); } .phase-diagram { width:min(100%,560px); height:auto; display:block; margin:0 auto; }

                @media (max-width: 650px) {
                    .globe-explorer { padding: 13px; }
                    .globe-explorer-heading { align-items: flex-start; }
                    .globe-explorer-heading > button { width: 100%; }
                    .globe-toolbar { align-items: stretch; }
                    .globe-view-switch { width: 100%; }
                    .globe-view-switch .calc-button { flex: 1; }
                    .globe-search { align-items: stretch; }
                    .globe-search input { width: 100%; }
                    .globe-search .calc-button { width: 100%; }
                    .globe-details-grid { grid-template-columns: 1fr; }
                    .globe-leaflet-wrap { min-height: 420px; height: 58vh; }
                    .globe-coordinate-strip { align-items: flex-start; }
                    .globe-coordinate-strip > div { min-width: calc(50% - 8px); }
                    .globe-explorer-expanded { padding: 10px; }
                    .globe-explorer-expanded .globe-leaflet-wrap { height: 60vh; }
                }

                .globe-card { overflow: hidden; }
                .globe-stage { min-height: 340px; display:flex; align-items:center; justify-content:center; perspective:900px; overflow:hidden; }
                .globe { width:260px; height:260px; border-radius:50%; position:relative; overflow:hidden; background:radial-gradient(circle at 32% 28%,#8bd5ff 0,#2477bd 45%,#082d59 78%,#03172f 100%); box-shadow:inset -22px -15px 35px #00152c, inset 12px 8px 24px #d8f4ff99,0 20px 45px #0004; transition:transform .25s ease; }
                .globe::before { content:""; position:absolute; inset:0; border-radius:50%; background:repeating-linear-gradient(90deg,transparent 0 42px,#d8f4ff44 43px 44px,transparent 45px 85px); }
                .globe-map { position:absolute; inset:0; transition:transform .25s ease; }
                .continent { position:absolute; display:block; background:linear-gradient(135deg,#83b66c,#367b4b); border:1px solid #d5e9a855; filter:drop-shadow(1px 2px 2px #092b26aa); }
                .continent-one { width:86px;height:112px;left:48px;top:36px;border-radius:48% 35% 45% 28%;transform:rotate(-25deg);clip-path:polygon(15% 0,85% 8%,100% 38%,68% 55%,74% 100%,42% 84%,28% 58%,0 35%); }
                .continent-two { width:53px;height:108px;left:103px;top:139px;border-radius:50%;transform:rotate(15deg);clip-path:polygon(25% 0,85% 10%,100% 42%,58% 100%,32% 76%,0 38%); }
                .continent-three { width:105px;height:85px;right:24px;top:49px;border-radius:42%;clip-path:polygon(0 20%,40% 0,100% 12%,83% 56%,58% 68%,42% 100%,20% 72%); }
                .continent-four { width:55px;height:46px;right:48px;bottom:34px;border-radius:50%;clip-path:polygon(10% 0,95% 30%,72% 100%,25% 78%); }
                .globe-equator { position:absolute;left:-4%;right:-4%;top:48%;height:2px;background:#d9f4ff99;transform:rotate(-8deg); }
                .globe-meridian { position:absolute;left:25%;right:25%;top:0;bottom:0;border:1px solid #d9f4ff88;border-radius:50%; }
                .globe-axis { position:absolute;left:50%;top:-12px;height:284px;border-left:1px dashed #fff8; }
                .globe-controls { display:flex;gap:8px;flex-wrap:wrap;justify-content:center; }
                .globe-coordinate { max-width:520px;margin:18px auto 0;display:grid;grid-template-columns:90px 1fr;gap:10px;align-items:center; }
                .globe-coordinate input { width:100%; }
                .globe-coordinate p { grid-column:1/-1;text-align:center;font-weight:700; }
            `}</style>

            <div className="calc-container">
                <header className="calc-header">
                    <div>
                        <h1 className="calc-title">ماشین‌حساب هوشمند</h1>
                        <p className="calc-subtitle">
                            محاسبات ریاضی، مهندسی و فیزیک
                        </p>
                    </div>

                    <button
                        className="calc-button secondary"
                        onClick={() => setShowHistory((x) => !x)}
                    >
                        {showHistory ? "بستن تاریخچه" : "تاریخچه محاسبات"}
                    </button>
                </header>

                <section className="calc-card">
                    <h2 className="calc-section-title">انتخاب موضوع</h2>

                    <div className="calc-categories">
                        {CATEGORIES.map((item) => (
                            <button
                                key={item.id}
                                className={`calc-category ${category === item.id ? "active" : ""}`}
                                onClick={() => changeCategory(item.id)}
                            >
                                <span className="calc-category-icon">
                                    {item.icon}
                                </span>
                                {item.label}
                            </button>
                        ))}
                    </div>
                </section>

                <section className="calc-card">
                    <h2 className="calc-section-title">نوع محاسبه</h2>

                    <select
                        className="calc-select"
                        value={type}
                        onChange={(e) => changeType(e.target.value)}
                    >
                        {MODES[category].map(([id, label]) => (
                            <option key={id} value={id}>
                                {label}
                            </option>
                        ))}
                    </select>
                </section>

                {category === "advancedGeography" && type === "globe" && <Globe3D />}
                {isAstronomy && <><Astronomy3DLab /><AstronomyPositionLab /></>}

                {isPeriodicTable && (
                    <section className="calc-card">
                        <h2 className="calc-section-title">جدول تناوبی عناصر</h2>
                        <p className="calc-subtitle">روی هر عنصر بزن تا مشخصات، گروه، دوره، بلوک و آرایش الکترونی آن را ببینی.</p>
                        <div className="periodic-table-scroll"><div className="periodic-grid">
                            {ELEMENTS.map((el) => {
                                const col = el.family === "lanthanoid" ? el.z - 54 : el.family === "actinoid" ? el.z - 86 : el.group;
                                const row = el.family === "lanthanoid" ? 8 : el.family === "actinoid" ? 9 : el.period;
                                return <button key={el.z} className={`element-cell ${el.family} ${selectedElement===el.z?"selected":""}`} style={{gridColumn:col,gridRow:row}} onClick={()=>setSelectedElement(el.z)} title={`${el.name} (${el.symbol})`}><small>{el.z}</small><b>{el.symbol}</b><small>{el.mass}</small></button>;
                            })}
                        </div></div>
                        <div className="element-detail">
                            <div className="element-symbol-large">{selectedElementData.symbol}</div>
                            <div><h3>{selectedElementData.name}</h3><p>عدد اتمی: {selectedElementData.z} | جرم اتمی: {selectedElementData.mass} u</p><p>گروه: {selectedElementData.group} | دوره: {selectedElementData.period} | بلوک: {selectedElementData.block}</p><p>دسته: {({alkali:"فلز قلیایی",alkaline:"فلز قلیایی خاکی",transition:"فلز واسطه",post:"فلز پس‌واسطه",metalloid:"شبه‌فلز",nonmetal:"نافلز",halogen:"هالوژن",noble:"گاز نجیب",lanthanoid:"لانتانید",actinoid:"اکتینید"})[selectedElementData.family]}</p><p>آرایش الکترونی: {configText(electronConfiguration(selectedElementData.z))}</p></div>
                        </div>
                    </section>
                )}

                {isOnlineTranslation && <section className="calc-card">
                    <h2 className="calc-section-title">تنظیمات مترجم آنلاین</h2>
                    <p className="calc-subtitle">ترجمه فارسی، انگلیسی و عربی با تشخیص خودکار زبان مبدأ. متن برای ترجمه به سرویس MyMemory فرستاده می‌شود؛ متن خصوصی یا حساس وارد نکن.</p>
                    <div className="calc-fields">
                        <div className="calc-field">
                            <label htmlFor="translation-source">زبان مبدأ</label>
                            <select id="translation-source" value={translationSource} onChange={(e) => setTranslationSource(e.target.value)}>
                                <option value="auto">تشخیص خودکار</option>
                                {TRANSLATION_LANGUAGES.map(([code, label]) => <option key={code} value={code}>{label}</option>)}
                            </select>
                        </div>
                        <div className="calc-field">
                            <label htmlFor="translation-target">زبان مقصد</label>
                            <select id="translation-target" value={translationTarget} onChange={(e) => setTranslationTarget(e.target.value)}>
                                {TRANSLATION_LANGUAGES.map(([code, label]) => <option key={code} value={code}>{label}</option>)}
                            </select>
                        </div>
                    </div>
                </section>}

                {currentInputs.length > 0 && <section className="calc-card">
                    <h2 className="calc-section-title">{isOnlineTranslation ? "متن برای ترجمه" : "ورودی‌ها"}</h2>

                    <div className="calc-fields">
                        {currentInputs.map(([key, label, inputType, options, placeholder]) => (
                            <div className="calc-field" key={key}>
                                <label htmlFor={`calc-${key}`}>
                                    {label}
                                </label>

                                {inputType === "select" ? (
                                    <select
                                        id={`calc-${key}`}
                                        value={values[key] ?? options[0]}
                                        onChange={(e) =>
                                            updateValue(key, e.target.value)
                                        }
                                    >
                                        {options.map((option) => (
                                            <option key={option} value={option}>
                                                {option}
                                            </option>
                                        ))}
                                    </select>
                                ) : category === "logic" && type === "argument" ? (
                                    <textarea
                                        id={`calc-${key}`}
                                        rows={7}
                                        value={values[key] ?? ""}
                                        placeholder={placeholder || "مقدمه: p → q\nمقدمه: p\nنتیجه: q"}
                                        onChange={(e) => updateValue(key, e.target.value)}
                                        style={{ width: "100%", minWidth: 0, resize: "vertical", border: "1px solid var(--calc-border)", borderRadius: 11, padding: 12, background: "var(--calc-card)", color: "var(--calc-text)", font: "inherit", outline: "none" }}
                                    />
                                ) : (
                                    <input
                                        id={`calc-${key}`}
                                        type={inputType === "text" ? "text" : "number"}
                                        step="any"
                                        value={values[key] ?? ""}
                                        placeholder={placeholder || label}
                                        onChange={(e) => updateValue(key, e.target.value)}
                                    />
                                )}
                            </div>
                        ))}
                    </div>

                    <div className="calc-actions">
                        <button
                            className="calc-button primary"
                            onClick={calculate}
                            disabled={translationLoading}
                        >
                            {translationLoading ? "در حال ترجمه..." : isOnlineTranslation ? "ترجمه کن" : "محاسبه کن"}
                        </button>

                        <button
                            className="calc-button secondary"
                            onClick={clear}
                        >
                            پاک کردن
                        </button>
                    </div>

                    {error && (
                        <div className="calc-error">
                            {error}
                        </div>
                    )}
                </section>}

                {category === "chemistry" && ["electronConfig", "orbitalModel"].includes(type) && (
                    <section className="calc-card">
                        <h2 className="calc-section-title">مدل لایه‌ای اتم</h2>
                        <div className="atom-model-wrap">
                            <div className="atom-nucleus">{ELEMENTS[Math.max(0, Math.min(117, Number(values.atomicNumber || 1)-1))].symbol}</div>
                            {Array.from({length:7},(_,index)=>{const z=Math.max(1,Math.min(118,Number(values.atomicNumber||1)));const shellCounts=electronShellCounts(z,Number(values.ionCharge||0));const count=shellCounts[index+1]||0;return <div key={index} className="atom-shell" style={{width:100+index*48,height:100+index*48}}><span className="shell-label">n={index+1}</span>{Array.from({length:count},(_,j)=><i key={j} className="shell-electron" style={{transform:`rotate(${j*360/Math.max(1,count)}deg) translateY(-${50+index*24}px)`}} />)}</div>;})}
                        </div>
                        <p className="calc-subtitle">مدل بور ساده‌شده است؛ مدل کوانتومی الکترون‌ها را با اوربیتال و احتمال توصیف می‌کند.</p>
                    </section>
                )}

                {category === "chemistry" && type === "schrodingerModel" && (() => {
                    const nn=Math.max(1,Math.min(7,Math.round(Number(values.quantumN)||1)));
                    const l=Math.max(0,Math.min(3,Math.round(Number(values.quantumL)||0)));
                    const m=Math.max(-l,Math.min(l,Math.round(Number(values.quantumM)||0)));
                    const label=["s","p","d","f"][l];
                    const angle=m===0?0:m>0?45:-45;
                    return <section className="calc-card schrodinger-card">
                        <h2 className="calc-section-title">مدل کوانتومی شرودینگر</h2>
                        <p className="calc-subtitle">در این مدل، الکترون مسیر مشخصی دور هسته ندارد؛ تابع موج، احتمال یافتن الکترون را در فضا توصیف می‌کند.</p>
                        <div className="schrodinger-layout">
                            <div className="schrodinger-visual">
                                <svg viewBox="0 0 360 280" role="img" aria-label={`نمای شماتیک ابر احتمال اوربیتال ${nn}${label}`}>
                                    <defs>
                                        <radialGradient id="sCloud"><stop offset="0%" stopColor="#60a5fa" stopOpacity=".9"/><stop offset="55%" stopColor="#3b82f6" stopOpacity=".45"/><stop offset="100%" stopColor="#3b82f6" stopOpacity="0"/></radialGradient>
                                        <radialGradient id="pCloud"><stop offset="0%" stopColor="#a78bfa" stopOpacity=".9"/><stop offset="100%" stopColor="#8b5cf6" stopOpacity=".12"/></radialGradient>
                                    </defs>
                                    <g transform={`translate(180 135) rotate(${angle})`}>
                                        {l===0 ? <><circle r={nn===1?52:78} fill="url(#sCloud)"/><circle r="4" fill="#f59e0b"/><circle r="30" fill="none" stroke="#60a5fa" strokeDasharray="3 5" opacity=".8"/></> : l===1 ? <><ellipse cx="0" cy="-48" rx="34" ry="78" fill="url(#pCloud)"/><ellipse cx="0" cy="48" rx="34" ry="78" fill="url(#pCloud)"/><circle r="5" fill="#f59e0b"/></> : l===2 ? <><ellipse cx="-40" cy="-40" rx="27" ry="55" transform="rotate(-45 -40 -40)" fill="url(#pCloud)"/><ellipse cx="40" cy="40" rx="27" ry="55" transform="rotate(-45 40 40)" fill="url(#pCloud)"/><ellipse cx="40" cy="-40" rx="27" ry="55" transform="rotate(45 40 -40)" fill="url(#pCloud)"/><ellipse cx="-40" cy="40" rx="27" ry="55" transform="rotate(45 -40 40)" fill="url(#pCloud)"/><circle r="5" fill="#f59e0b"/></> : <><ellipse cx="0" cy="-62" rx="22" ry="58" fill="url(#pCloud)"/><ellipse cx="0" cy="62" rx="22" ry="58" fill="url(#pCloud)"/><ellipse cx="-58" cy="0" rx="22" ry="42" transform="rotate(90 -58 0)" fill="url(#pCloud)"/><ellipse cx="58" cy="0" rx="22" ry="42" transform="rotate(90 58 0)" fill="url(#pCloud)"/><circle r="5" fill="#f59e0b"/></>}
                                    </g>
                                    <text x="180" y="260" textAnchor="middle" fill="currentColor" fontSize="12">هسته در مرکز؛ ناحیه‌های رنگی احتمال بیشتر را نشان می‌دهند</text>
                                </svg>
                            </div>
                            <div className="schrodinger-info">
                                <div><b>اوربیتال انتخابی</b><strong>{nn}{label}</strong></div>
                                <div><b>n اصلی</b><strong>{nn}</strong></div>
                                <div><b>l فرعی</b><strong>{l} ({label})</strong></div>
                                <div><b>m مغناطیسی</b><strong>{m}</strong></div>
                                <div><b>گره شعاعی</b><strong>{Math.max(0,nn-l-1)}</strong></div>
                                <div><b>گره زاویه‌ای</b><strong>{l}</strong></div>
                            </div>
                        </div>
                        <p className="calc-subtitle">شکل‌ها برای آموزش نوع کلی اوربیتال هستند و تابع موج عددی یا چگالی احتمال دقیق را رسم نمی‌کنند. اسپین نیز ویژگی کوانتومی ذاتی است و به معنای چرخش کلاسیکی الکترون نیست.</p>
                    </section>;
                })()}

                {category === "chemistry" && type === "lewis" && (
                    <section className="calc-card">
                        <h2 className="calc-section-title">نمایش ساختار لوویس</h2>
                        <LewisStructure formula={values.moleculeFormula} />
                    </section>
                )}

                {category === "chemistry" && type === "moleculeModel" && (
                    <section className="calc-card">
                        <h2 className="calc-section-title">مدل مولکولی ساده</h2>
                        <MoleculeModel formula={values.moleculeFormula} />
                    </section>
                )}
                {category === "chemistry" && type === "phase" && (
                    <section className="calc-card">
                        <h2 className="calc-section-title">نمودار فازی شماتیک</h2>
                        <svg viewBox="0 0 520 300" className="phase-diagram" role="img" aria-label="نمودار فازی شماتیک">
                            <path d="M65 20 V250 H495" fill="none" stroke="currentColor" strokeWidth="2" />
                            <path d="M85 235 C125 200 155 150 190 120 C255 75 330 55 440 48" fill="none" stroke="#2563eb" strokeWidth="3" />
                            <path d="M190 120 C220 170 235 210 250 245" fill="none" stroke="#16a34a" strokeWidth="3" />
                            <path d="M190 120 C260 120 330 105 440 48" fill="none" stroke="#dc2626" strokeWidth="3" />
                            <circle cx="190" cy="120" r="5" fill="#d97706" /><circle cx="440" cy="48" r="5" fill="#d97706" />
                            <text x="198" y="112" fill="currentColor" fontSize="12">نقطه سه‌گانه</text><text x="360" y="35" fill="currentColor" fontSize="12">نقطه بحرانی</text>
                            <text x="105" y="80" fill="currentColor" fontSize="15">جامد</text><text x="285" y="195" fill="currentColor" fontSize="15">مایع</text><text x="405" y="180" fill="currentColor" fontSize="15">گاز</text>
                            <text x="18" y="22" fill="currentColor" fontSize="12">فشار</text><text x="470" y="275" fill="currentColor" fontSize="12">دما</text>
                        </svg>
                        <p className="calc-subtitle">این نمودار شماتیک است و به ماده مشخصی تعلق ندارد؛ برای نمودار دقیق باید داده‌های تجربی ماده وارد شوند.</p>
                    </section>
                )}

                {answers.length > 0 && (
                    <section className="calc-card">
                        <div className="calc-header">
                            <h2 className="calc-section-title">
                                نتیجه محاسبات
                            </h2>

                            <button
                                className="calc-button secondary"
                                onClick={copyResult}
                            >
                                کپی نتایج
                            </button>
                        </div>

                        <div className="calc-results">
                            {answers.map((item, index) => (
                                <div className="calc-result" key={index}>
                                    <span className="calc-result-label">
                                        {item.label}
                                    </span>

                                    <span className="calc-result-value">
                                        {item.value}
                                        {item.unit && (
                                            <span className="calc-result-unit">
                                                {item.unit}
                                            </span>
                                        )}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {isGraph && (
                    <section className="calc-card">
                        <h2 className="calc-section-title">نمودار تابع</h2>

                        <Graph
                            expression={values.expression}
                            xmin={values.xmin}
                            xmax={values.xmax}
                        />
                    </section>
                )}

                {showHistory && (
                    <section className="calc-card">
                        <h2 className="calc-section-title">
                            تاریخچه محاسبات
                        </h2>

                        {history.length === 0 ? (
                            <div className="calc-empty">
                                هنوز محاسبه‌ای انجام نشده است.
                            </div>
                        ) : (
                            history.map((item) => (
                                <div
                                    className="calc-history-item"
                                    key={item.id}
                                >
                                    <div>
                                        <strong>
                                            {item.category} / {item.mode}
                                        </strong>

                                        <div className="calc-history-muted">
                                            {item.date}
                                        </div>
                                    </div>

                                    <button
                                        className="calc-button secondary"
                                        onClick={() => setAnswers(item.output)}
                                    >
                                        مشاهده
                                    </button>
                                </div>
                            ))
                        )}

                        {history.length > 0 && (
                            <button
                                className="calc-button secondary"
                                onClick={() => setHistory([])}
                            >
                                پاک کردن تاریخچه
                            </button>
                        )}
                    </section>
                )}
            </div>
        </div>
    );
}
