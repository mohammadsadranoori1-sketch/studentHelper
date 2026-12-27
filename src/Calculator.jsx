import React, { useMemo, useState } from "react";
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
    { id: "physics", label: "فیزیک", icon: "⚛" },
    { id: "advancedPhysics", label: "فیزیک پیشرفته", icon: "Ψ" },
    { id: "chemistry", label: "شیمی و شیمی پیشرفته", icon: "⚗" },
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
            ["a", "ضلع کوچک"],
            ["b", "ضلع بزرگ"],
            ["c", "ضلع متناظر"],
        ],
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
        orbitalModel: [["atomicNumber", "عدد اتمی (۱ تا ۱۱۸)"], ["bohrN", "تراز n برای مدل بور"]],
        schrodingerModel: [["schrodingerZ", "بار هسته‌ای مؤثر Z (برای اتم هیدروژن ۱)"], ["quantumN", "عدد کوانتومی اصلی n (۱ تا ۷)"], ["quantumL", "عدد کوانتومی فرعی l (۰ تا ۳)", "select", ["0", "1", "2", "3"]], ["quantumM", "عدد کوانتومی مغناطیسی m (از -l تا +l)"], ["quantumSpin", "عدد کوانتومی اسپین ms", "select", ["+1/2", "-1/2"]]],
        moleculeModel: [["moleculeFormula", "فرمول مولکولی", "text", "H2O"]],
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
            const charge=type==="electronConfig"?number(v.ionCharge||0):0; const element=ELEMENTS[z-1]; const electronCount=z-charge;
            if(electronCount<0||electronCount>118) throw new Error("بار یون واردشده معتبر نیست.");
            let conf=ionConfiguration(z,charge); const noble=[86,54,36,18,10,2].find(x=>x<=electronCount); const core=noble?electronConfiguration(noble):[]; const residual=conf.map(([nn,sub,count])=>[nn,sub,count-(core.find(x=>x[0]===nn&&x[1]===sub)?.[2]||0)]).filter(x=>x[2]>0); const short=noble?`[${ELEMENTS[noble-1].symbol}] ${configText(residual)}`:configText(conf);
            const highestShell=conf.length?Math.max(...conf.map(x=>x[0])):0;
            const valence=element.block==="d"?conf.filter(([nn,sub])=>sub==="d"||(sub==="s"&&nn===element.period)).reduce((a,x)=>a+x[2],0):element.block==="f"?conf.filter(([nn,sub])=>sub==="f"||(sub==="s"&&nn===element.period)).reduce((a,x)=>a+x[2],0):conf.filter(([nn])=>nn===highestShell).reduce((a,x)=>a+x[2],0);
            if(type==="orbitalModel"){const level=Math.max(1,Math.min(7,Math.round(n("bohrN"))));return result(["عنصر",`${element.name} (${element.symbol})`],["تراز اصلی n",level],["انرژی تقریبی تراز",-13.6*z*z/(level*level),"eV (مدل هیدروژن‌مانند)"],["شعاع تقریبی بور",0.529*level*level/z,"Å (مدل هیدروژن‌مانند)"],["تذکر", "برای اتم‌های چندالکترونی، این انرژی‌ها فقط تقریب مدل ساده بور هستند."]);}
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
   MATHEMATICS CALCULATIONS
========================================================= */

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
                positive(a, "ضلع کوچک");
                positive(b, "ضلع بزرگ");
                positive(c, "ضلع متناظر");

                return result(["ضلع مجهول", b * c / a]);
            }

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

function LewisStructure({ formula }) {
    const models={H2O:{atoms:[{x:150,y:110,s:"O"},{x:75,y:160,s:"H"},{x:225,y:160,s:"H"}],bonds:[[0,1],[0,2]],dots:[[150,65],[150,80]]},NH3:{atoms:[{x:150,y:110,s:"N"},{x:70,y:175,s:"H"},{x:230,y:175,s:"H"},{x:150,y:35,s:"H"}],bonds:[[0,1],[0,2],[0,3]],dots:[[135,75],[165,75]]},CH4:{atoms:[{x:150,y:110,s:"C"},{x:70,y:45,s:"H"},{x:230,y:45,s:"H"},{x:70,y:180,s:"H"},{x:230,y:180,s:"H"}],bonds:[[0,1],[0,2],[0,3],[0,4]],dots:[]},CO2:{atoms:[{x:70,y:110,s:"O"},{x:150,y:110,s:"C"},{x:230,y:110,s:"O"}],bonds:[[0,1],[1,2]],dots:[[55,75],[85,75],[215,75],[245,75]]}};
    const key=String(formula||"").replace(/\s/g,"");const model=models[key];if(!model)return <p className="calc-subtitle">نمایش لوویس تصویری در این نسخه برای H₂O، NH₃، CH₄ و CO₂ آماده است؛ برای فرمول‌های دیگر تعداد الکترون‌های ظرفیت در نتیجه محاسبه می‌شود.</p>;
    return <div className="molecule-stage"><svg viewBox="0 0 300 220" role="img" aria-label={`ساختار لوویس ${key}`}>{model.bonds.map(([a,b],i)=><line key={i} x1={model.atoms[a].x} y1={model.atoms[a].y} x2={model.atoms[b].x} y2={model.atoms[b].y} stroke="currentColor" strokeWidth="3"/>)}{model.dots.map(([x,y],i)=><g key={i}><circle cx={x-4} cy={y} r="3" fill="currentColor"/><circle cx={x+4} cy={y} r="3" fill="currentColor"/></g>)}{model.atoms.map((a,i)=><text key={i} x={a.x} y={a.y+6} textAnchor="middle" fontSize="22" fill="currentColor" fontWeight="700">{a.s}</text>)}</svg></div>;
}

function MoleculeModel({ formula }) {
    const [display,setDisplay]=useState("ball");
    const models = {
        H2O:{atoms:[{x:150,y:95,s:"O"},{x:85,y:155,s:"H"},{x:215,y:155,s:"H"}],bonds:[[0,1],[0,2]]},
        CO2:{atoms:[{x:70,y:120,s:"O"},{x:150,y:120,s:"C"},{x:230,y:120,s:"O"}],bonds:[[0,1],[1,2]]},
        CH4:{atoms:[{x:150,y:120,s:"C"},{x:80,y:65,s:"H"},{x:220,y:65,s:"H"},{x:80,y:180,s:"H"},{x:220,y:180,s:"H"}],bonds:[[0,1],[0,2],[0,3],[0,4]]},
        NH3:{atoms:[{x:150,y:110,s:"N"},{x:80,y:175,s:"H"},{x:220,y:175,s:"H"},{x:150,y:35,s:"H"}],bonds:[[0,1],[0,2],[0,3]]},
        O2:{atoms:[{x:105,y:120,s:"O"},{x:195,y:120,s:"O"}],bonds:[[0,1]]},
        N2:{atoms:[{x:105,y:120,s:"N"},{x:195,y:120,s:"N"}],bonds:[[0,1]]},
        HCl:{atoms:[{x:105,y:120,s:"H"},{x:195,y:120,s:"Cl"}],bonds:[[0,1]]},
    };
    const key=String(formula||"").replace(/\s/g,""); const model=models[key];
    if(!model) return <p className="calc-subtitle">برای نمایش توپ‌ومیله، فعلاً فرمول‌های H₂O، CO₂، CH₄، NH₃، O₂، N₂ و HCl پشتیبانی می‌شوند.</p>;
    const colors={H:"#f8fafc",C:"#374151",N:"#2563eb",O:"#dc2626",Cl:"#16a34a"};
    return <div className="molecule-stage"><div className="calc-actions"><button className={`calc-button ${display==="ball"?"primary":"secondary"}`} onClick={()=>setDisplay("ball")}>توپ و میله</button><button className={`calc-button ${display==="space"?"primary":"secondary"}`} onClick={()=>setDisplay("space")}>فضای پرشده</button></div><svg className={display==="space"?"molecule-space":"molecule-ball"} viewBox="0 0 300 230" role="img" aria-label={`مدل مولکولی ${key}`}>{display==="ball"&&model.bonds.map(([a,b],i)=><line key={i} x1={model.atoms[a].x} y1={model.atoms[a].y} x2={model.atoms[b].x} y2={model.atoms[b].y} stroke="currentColor" strokeWidth="9" strokeLinecap="round"/>)}{model.atoms.map((a,i)=><g key={i}><circle cx={a.x} cy={a.y} r={display==="space"?(a.s==="H"?43:53):(a.s==="H"?19:25)} fill={colors[a.s]||"#a78bfa"} stroke="#64748b" strokeWidth="2" opacity={display==="space"?0.9:1}/>{display==="ball"&&<text x={a.x} y={a.y+5} textAnchor="middle" fontSize="14" fill={a.s==="H"?"#111827":"white"} fontWeight="700">{a.s}</text>}</g>)}</svg><p>{key} | {display==="space"?"مدل فضای پرشده شماتیک":"مدل توپ‌ومیله شماتیک"}</p></div>;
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

    const calculate = () => {
        try {
            setError("");

            let output;

            if (category === "physics") {
                output = calculatePhysics(type, values);
            } else if (category === "advancedPhysics") {
                output = calculateAdvancedPhysics(type, values);
            } else if (category === "chemistry") {
                output = calculateChemistry(type, values);
            } else {
                output = calculateMath(category, type, values);
            }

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
                .calc-field select {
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

                {currentInputs.length > 0 && <section className="calc-card">
                    <h2 className="calc-section-title">ورودی‌ها</h2>

                    <div className="calc-fields">
                        {currentInputs.map(([key, label, inputType, options]) => (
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
                                ) : (
                                    <input
                                        id={`calc-${key}`}
                                        type={inputType === "text" ? "text" : "number"}
                                        step="any"
                                        value={values[key] ?? ""}
                                        placeholder={label}
                                        onChange={(e) =>
                                            updateValue(key, e.target.value)
                                        }
                                    />
                                )}
                            </div>
                        ))}
                    </div>

                    <div className="calc-actions">
                        <button
                            className="calc-button primary"
                            onClick={calculate}
                        >
                            محاسبه کن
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

                <footer className="calc-empty">
                    ثابت‌های فیزیکی از مقادیر استاندارد استفاده می‌کنند.
                    نتایج به واحدها و فرض‌های هر مدل وابسته‌اند.
                </footer>
            </div>
        </div>
    );
}
