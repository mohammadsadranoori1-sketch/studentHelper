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
    gasTemperature: "300",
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

                <section className="calc-card">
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
                </section>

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
